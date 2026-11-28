'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Search,
  Plus,
  MoreHorizontal,
  Pencil,
  Copy,
  Trash2,
  RotateCcw,
  Presentation,
  Instagram,
  Printer,
  BadgeCheck,
  Video,
  Square,
  FileImage,
  LayoutGrid,
  List as ListIcon,
  LayoutTemplate,
  FolderOpen,
  Share2,
  Star,
  CircleHelp,
  Info,
  AlertTriangle,
  LogIn,
  LogOut,
  FolderInput,
  Folder,
  FolderPlus,
  FolderMinus,
  Check,
  UserRound,
  Maximize,
  Smartphone,
  Monitor,
  FileSpreadsheet,
  Loader2,
  Sparkles,
  Gamepad2,
  GraduationCap,
  Briefcase,
  FileText,
  Clock,
  CreditCard,
  ArrowUpDown,
} from 'lucide-react'
import { useAppStore, type DashboardSection } from '@/store/app-store'
import { useEditorStore } from '@/store/editor-store'
import { Logo, LogoMark } from '@/components/logo'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DesignPreview } from '@/components/design-preview'
import { AuthDialog } from '@/components/auth/AuthDialog'
import { ProfilePanel } from '@/components/dashboard/ProfilePanel'
import { useAuth, adoptAllDesigns } from '@/lib/auth/client'
import { TEMPLATES } from '@/lib/templates'
import { createPage, TEMPLATE_CATEGORIES, type TemplateRecord } from '@/lib/types'
import { PRESET_GROUPS, type SizePreset } from '@/lib/editor-utils'
import { parseCsv, csvToFieldRows, fillTemplateFields } from '@/lib/templates/fields'
import { cn } from '@/lib/utils'
import {
  ApiError,
  createDesign,
  createFolder,
  deleteDesign,
  deleteDesignForever,
  deleteFolder,
  duplicateDesign,
  fetchDesign,
  listTrash,
  moveDesignToFolder,
  renameDesign,
  renameFolder,
  restoreDesign,
  timeAgo,
  toggleFavoriteDesign,
  useDesigns,
  useFolders,
  useSharedDesigns,
  type DesignMeta,
} from './hooks'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { toast } from '@/hooks/use-toast'

const CATEGORY_ICONS: Record<string, typeof Presentation> = {
  festival: Sparkles,
  social: Instagram,
  gaming: Gamepad2,
  education: GraduationCap,
  business: Briefcase,
  presentation: Presentation,
  print: Printer,
  document: FileText,
  logo: BadgeCheck,
  thumbnail: Video,
}

const CREATE_PRESETS: { name: string; width: number; height: number; hint: string; icon: typeof Instagram }[] = [
  { name: 'Instagram Post', width: 1080, height: 1080, hint: '1080 × 1080 px', icon: Instagram },
  { name: 'Instagram Story', width: 1080, height: 1920, hint: '1080 × 1920 px', icon: Smartphone },
  { name: 'Facebook Post', width: 1200, height: 630, hint: '1200 × 630 px', icon: FileImage },
  { name: 'YouTube Thumbnail', width: 1280, height: 720, hint: '1280 × 720 px', icon: Video },
  { name: 'YouTube Banner', width: 2560, height: 1440, hint: '2560 × 1440 px', icon: Monitor },
  { name: 'A4 Document', width: 1240, height: 1754, hint: '1240 × 1754 px (A4)', icon: FileText },
  { name: 'A3 Poster', width: 1754, height: 2480, hint: '1754 × 2480 px (A3)', icon: Printer },
  { name: 'Business Card', width: 1050, height: 600, hint: '1050 × 600 px', icon: CreditCard },
]

const GROUP_ICONS: Record<string, typeof Instagram> = {
  social: Smartphone,
  video: Video,
  docs: Presentation,
  print: Printer,
  web: Monitor,
}

function LazyCard({ children, minHeight = 160 }: { children: React.ReactNode; minHeight?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === 'undefined')
  useEffect(() => {
    if (visible) return
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true)
          io.disconnect()
        }
      },
      { rootMargin: '600px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [visible])
  return (
    <div ref={ref} style={!visible ? { minHeight } : undefined}>
      {visible ? children : null}
    </div>
  )
}

function newBlankPages() {
  return [createPage()]
}

function apiErrorToast(error: unknown, fallbackTitle: string) {
  if (error instanceof ApiError) {
    toast({ title: `${error.message}${error.fix ? ` — ${error.fix}` : ''}`, variant: 'destructive' })
  } else if (error instanceof Error && error.message) {
    toast({ title: error.message, variant: 'destructive' })
  } else {
    toast({ title: fallbackTitle, variant: 'destructive' })
  }
}

export function Dashboard() {
  const goLanding = useAppStore((s) => s.goLanding)
  const openEditor = useAppStore((s) => s.openEditor)
  const initialSection = useAppStore((s) => s.dashboardSection)
  const initialCategory = useAppStore((s) => s.dashboardCategory)
  const initialQuery = useAppStore((s) => s.dashboardQuery)
  const dashboardOpenCreate = useAppStore((s) => s.dashboardOpenCreate)
  const consumeDashboardCreateModal = useAppStore((s) => s.consumeDashboardCreateModal)
  const loadEditorDesign = useEditorStore((s) => s.loadDesign)

  const [section, setSection] = useState<DashboardSection>(initialSection)
  const [activeFolder, setActiveFolder] = useState<string | null>(null)
  const { designs, loading, refresh, dbIssue } = useDesigns(activeFolder, {
    favoritesOnly: section === 'favorites',
  })
  const { designs: sharedDesigns, loading: sharedLoading, refresh: refreshShared } = useSharedDesigns()
  const { folders, refresh: refreshFolders } = useFolders()

  const { user, refresh: refreshAuth } = useAuth()
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')
  const [profileOpen, setProfileOpen] = useState(false)
  const [adopting, setAdopting] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)

  const [query, setQuery] = useState(initialQuery)
  const [category, setCategory] = useState<string>(initialCategory)
  const [sort, setSort] = useState<'recent' | 'name'>('recent')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  const [createOpen, setCreateOpen] = useState(false)
  const [customOpen, setCustomOpen] = useState(false)
  const [customW, setCustomW] = useState('1080')
  const [customH, setCustomH] = useState('1080')
  const [creating, setCreating] = useState(false)
  const [sizesOpen, setSizesOpen] = useState(false)
  const [sizeQuery, setSizeQuery] = useState('')

  const [csvTarget, setCsvTarget] = useState<TemplateRecord | null>(null)
  const [csvText, setCsvText] = useState('')
  const [csvBusy, setCsvBusy] = useState(false)

  const [renameTarget, setRenameTarget] = useState<{ id: string; name: string } | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
  const [trash, setTrash] = useState<DesignMeta[] | null>(null)

  const [folderDialog, setFolderDialog] = useState<
    { mode: 'create' } | { mode: 'rename'; id: string; name: string } | null
  >(null)
  const [folderValue, setFolderValue] = useState('')
  const [deleteFolderTarget, setDeleteFolderTarget] = useState<{ id: string; name: string } | null>(null)

  useEffect(() => {
    setSection(initialSection)
  }, [initialSection])

  useEffect(() => {
    setCategory(initialCategory)
  }, [initialCategory])

  useEffect(() => {
    setQuery(initialQuery)
  }, [initialQuery])

  useEffect(() => {
    if (dashboardOpenCreate) {
      setCreateOpen(true)
      consumeDashboardCreateModal()
    }
  }, [dashboardOpenCreate, consumeDashboardCreateModal])

  const mineCount = (designs ?? []).filter((d) => d.mine === true).length

  const refreshTrash = useCallback(async () => {
    try {
      setTrash(await listTrash())
    } catch {
      setTrash([])
    }
  }, [])

  useEffect(() => {
    if (section === 'trash') {
      void refreshTrash()
    }
  }, [section, refreshTrash])

  const csvParsed = useMemo(() => {
    if (!csvTarget?.fields?.length || !csvText.trim()) return null
    try {
      return csvToFieldRows(parseCsv(csvText), csvTarget.fields.map((f) => f.key))
    } catch (err) {
      return { rows: [], missing: [], error: err instanceof Error ? err.message : 'CSV parse failed' }
    }
  }, [csvTarget, csvText])

  const generateCsvDesigns = async () => {
    if (!csvTarget || !csvParsed?.rows.length) return
    setCsvBusy(true)
    try {
      const rows = csvParsed.rows.slice(0, 100)
      let createdCount = 0
      for (const row of rows) {
        const pages = fillTemplateFields(csvTarget.pages, row)
        const label = Object.values(row)[0]?.trim()
        await createDesign({
          name: label ? `${csvTarget.name} — ${label}`.slice(0, 80) : csvTarget.name,
          width: csvTarget.width,
          height: csvTarget.height,
          pages,
          source: `template:${csvTarget.slug}`,
          folderId: activeFolder,
        })
        createdCount += 1
      }
      toast({
        title: `Created ${createdCount} design${createdCount === 1 ? '' : 's'} from “${csvTarget.name}”`,
      })
      setCsvTarget(null)
      setCsvText('')
      await refresh()
    } catch {
      toast({ title: 'Bulk fill failed — try fewer rows', variant: 'destructive' })
    } finally {
      setCsvBusy(false)
    }
  }

  const filteredTemplates = useMemo<TemplateRecord[]>(() => {
    const q = query.trim().toLowerCase()
    return TEMPLATES.map((t) => ({
      id: t.slug,
      slug: t.slug,
      name: t.name,
      category: t.category,
      width: t.width,
      height: t.height,
      accent: t.accent,
      pages: t.pages,
      ...(t.fields ? { fields: t.fields } : {}),
    })).filter((t) => {
      const catOk = category === 'all' || t.category === category
      const qOk = !q || t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)
      return catOk && qOk
    })
  }, [category, query])

  const activeList = useMemo(() => {
    const base = section === 'shared' ? sharedDesigns : (designs ?? [])
    const q = query.trim().toLowerCase()
    return base
      .filter((d) => !q || d.name.toLowerCase().includes(q))
      .slice()
      .sort((a, b) =>
        sort === 'name'
          ? a.name.localeCompare(b.name)
          : new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      )
  }, [section, sharedDesigns, designs, query, sort])

  const startBlank = async (w: number, h: number, name?: string) => {
    setCreating(true)
    try {
      const record = await createDesign({
        name: name ?? 'Untitled design',
        width: w,
        height: h,
        pages: newBlankPages(),
        folderId: activeFolder,
      })
      openEditor(record)
      loadEditorDesign(record)
    } catch (error) {
      apiErrorToast(error, 'Could not create design')
    } finally {
      setCreating(false)
    }
  }

  const startFromTemplate = async (t: TemplateRecord) => {
    setCreating(true)
    try {
      const exampleValues = Object.fromEntries((t.fields ?? []).map((f) => [f.key, f.example]))
      const pages = t.fields?.length ? fillTemplateFields(t.pages, exampleValues) : t.pages
      const record = await createDesign({
        name: t.name,
        width: t.width,
        height: t.height,
        pages,
        source: `template:${t.slug}`,
        folderId: activeFolder,
      })
      openEditor(record)
      loadEditorDesign(record)
    } catch (error) {
      apiErrorToast(error, 'Could not open template')
    } finally {
      setCreating(false)
    }
  }

  const openDesign = async (id: string) => {
    try {
      const record = await fetchDesign(id)
      openEditor(record)
      loadEditorDesign(record)
    } catch {
      toast({ title: 'Could not open design', variant: 'destructive' })
    }
  }

  const doDuplicate = async (d: DesignMeta) => {
    try {
      const mineFolder = d.folderId && (folders ?? []).some((f) => f.id === d.folderId) ? d.folderId : null
      await duplicateDesign(d.id, mineFolder)
      await Promise.all([refresh(), refreshFolders()])
      toast({ title: 'Design duplicated' })
    } catch {
      toast({ title: 'Could not duplicate', variant: 'destructive' })
    }
  }

  const doToggleFavorite = async (d: DesignMeta) => {
    try {
      const next = !d.isFavorite
      await toggleFavoriteDesign(d.id, next)
      await refresh()
      toast({ title: next ? `Added “${d.name}” to Favorites` : `Removed from Favorites` })
    } catch {
      toast({ title: 'Could not update favorite', variant: 'destructive' })
    }
  }

  const doDelete = async (id: string) => {
    setDeleteTarget(null)
    try {
      await deleteDesign(id)
      await Promise.all([refresh(), refreshTrash()])
      toast({ title: 'Moved to Trash' })
    } catch {
      toast({ title: 'Could not delete', variant: 'destructive' })
    }
  }

  const doRestore = async (id: string, name: string) => {
    try {
      await restoreDesign(id)
      await Promise.all([refresh(), refreshTrash()])
      toast({ title: `“${name}” restored` })
    } catch {
      toast({ title: 'Could not restore', variant: 'destructive' })
    }
  }

  const doDeleteForever = async (id: string, name: string) => {
    try {
      await deleteDesignForever(id)
      await refreshTrash()
      toast({ title: `“${name}” deleted forever` })
    } catch {
      toast({ title: 'Could not delete', variant: 'destructive' })
    }
  }

  const doRename = async () => {
    if (!renameTarget) return
    const target = renameTarget
    setRenameTarget(null)
    if (!renameValue.trim()) return
    try {
      await renameDesign(target.id, renameValue.trim())
      await refresh()
    } catch {
      toast({ title: 'Could not rename', variant: 'destructive' })
    }
  }

  const openCreateFolder = () => {
    setFolderValue('')
    setFolderDialog({ mode: 'create' })
  }

  const openRenameFolder = (id: string, name: string) => {
    setFolderValue(name)
    setFolderDialog({ mode: 'rename', id, name })
  }

  const doFolderSubmit = async () => {
    if (!folderDialog) return
    const dialog = folderDialog
    const name = folderValue.trim()
    setFolderDialog(null)
    if (!name) return
    try {
      if (dialog.mode === 'create') {
        const folder = await createFolder(name)
        await refreshFolders()
        toast({ title: `Folder “${folder.name}” created` })
      } else {
        await renameFolder(dialog.id, name)
        await refreshFolders()
        toast({ title: 'Folder renamed' })
      }
    } catch (error) {
      apiErrorToast(error, 'Could not save the folder')
    }
  }

  const confirmDeleteFolder = async () => {
    if (!deleteFolderTarget) return
    const { id, name } = deleteFolderTarget
    setDeleteFolderTarget(null)
    try {
      await deleteFolder(id)
      if (activeFolder === id) setActiveFolder(null)
      await Promise.all([refreshFolders(), refresh()])
      toast({ title: `Folder “${name}” deleted — its designs remain in My projects` })
    } catch {
      toast({ title: 'Could not delete the folder', variant: 'destructive' })
    }
  }

  const doMoveDesign = async (id: string, folderId: string | null, name: string) => {
    try {
      await moveDesignToFolder(id, folderId)
      await Promise.all([refresh(), refreshFolders()])
      toast({
        title: folderId
          ? `“${name}” moved to “${(folders ?? []).find((f) => f.id === folderId)?.name ?? 'folder'}”`
          : `“${name}” moved to All projects`,
      })
    } catch (error) {
      apiErrorToast(error, 'Could not move the design')
    }
  }

  const NAV_ITEMS: { id: DashboardSection; label: string; icon: typeof LayoutGrid }[] = [
    { id: 'home', label: 'Recent designs', icon: Clock },
    { id: 'projects', label: 'My projects', icon: FolderOpen },
    { id: 'templates', label: 'Templates', icon: LayoutTemplate },
    { id: 'shared', label: 'Shared designs', icon: Share2 },
    { id: 'favorites', label: 'Favorites', icon: Star },
    { id: 'trash', label: 'Trash', icon: Trash2 },
  ]

  const renderDesignCard = (d: DesignMeta, readonlyActions = false) => (
    <div key={d.id} className="group rounded-2xl border border-[#17152B]/10 bg-white p-2.5 hover:border-[#7047C6]/45 hover:shadow-md transition-all">
      <div className="relative">
        <button
          onClick={() => openDesign(d.id)}
          className="relative block w-full rounded-xl overflow-hidden border border-[#17152B]/8 bg-[#ECE9F7]"
          style={{ aspectRatio: `${d.width} / ${d.height}` }}
          aria-label={`Open ${d.name}`}
        >
          {d.thumbnail ? (
            <img src={d.thumbnail} alt={d.name} className="w-full h-full object-cover" />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center text-[#5C5975] text-xs font-medium tabular-nums">
              {d.width} × {d.height}
            </span>
          )}
        </button>
        {!readonlyActions && (
          <button
            onClick={() => void doToggleFavorite(d)}
            className={cn(
              'absolute top-2 right-2 h-7 w-7 rounded-full flex items-center justify-center transition-all shadow-xs',
              d.isFavorite
                ? 'bg-[#7047C6] text-white opacity-100'
                : 'bg-white/90 text-[#5C5975] opacity-0 group-hover:opacity-100 hover:text-[#7047C6]',
            )}
            aria-label={d.isFavorite ? `Remove ${d.name} from favorites` : `Favorite ${d.name}`}
            title={d.isFavorite ? 'Remove favorite' : 'Add to favorites'}
          >
            <Star size={13} className={d.isFavorite ? 'fill-white' : ''} />
          </button>
        )}
      </div>

      <div className="mt-2.5 px-0.5 flex items-start justify-between gap-1">
        <div className="min-w-0">
          <div className="text-sm font-semibold truncate text-[#17152B]">{d.name}</div>
          <div className="text-xs text-[#5C5975] tabular-nums">
            {d.width}×{d.height} · {timeAgo(d.updatedAt)}
          </div>
        </div>
        {!readonlyActions && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 rounded-lg shrink-0 text-[#5C5975] hover:bg-[#F7F6FB] hover:text-[#17152B]"
                aria-label={`More actions for ${d.name}`}
              >
                <MoreHorizontal size={15} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 bg-white border-[#17152B]/12 text-[#17152B]">
              <DropdownMenuItem onClick={() => { setRenameTarget({ id: d.id, name: d.name }); setRenameValue(d.name) }}>
                <Pencil size={14} className="mr-2" /> Rename
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => void doToggleFavorite(d)}>
                <Star size={14} className="mr-2" /> {d.isFavorite ? 'Remove favorite' : 'Add to favorites'}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => void doDuplicate(d)}>
                <Copy size={14} className="mr-2" /> Duplicate
              </DropdownMenuItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <FolderInput size={14} className="mr-2" /> Move to folder
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="w-44 bg-white border-[#17152B]/12 text-[#17152B]">
                  {(folders ?? []).length === 0 ? (
                    <DropdownMenuItem disabled className="text-[#5C5975] text-xs">
                      Create a folder first
                    </DropdownMenuItem>
                  ) : (
                    (folders ?? []).map((f) => (
                      <DropdownMenuItem key={f.id} onClick={() => void doMoveDesign(d.id, f.id, d.name)} className="gap-2">
                        {d.folderId === f.id ? <Check size={14} className="text-[#7047C6]" /> : <span className="w-[14px]" />}
                        <span className="truncate">{f.name}</span>
                      </DropdownMenuItem>
                    ))
                  )}
                  {d.folderId && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => void doMoveDesign(d.id, null, d.name)}>
                        <FolderMinus size={14} className="mr-2" /> Remove from folder
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-red-600 focus:text-red-600" onClick={() => setDeleteTarget(d.id)}>
                <Trash2 size={14} className="mr-2" /> Move to Trash
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </div>
  )

  const renderDesignListRow = (d: DesignMeta, readonlyActions = false) => (
    <div
      key={d.id}
      className="flex items-center gap-3 rounded-xl border border-[#17152B]/10 bg-white px-3.5 py-2.5 hover:border-[#7047C6]/45 transition-colors"
    >
      <button
        onClick={() => openDesign(d.id)}
        className="h-11 w-14 rounded-lg overflow-hidden border border-[#17152B]/10 bg-[#ECE9F7] shrink-0 flex items-center justify-center"
        aria-label={`Open ${d.name}`}
      >
        {d.thumbnail ? (
          <img src={d.thumbnail} alt={d.name} className="w-full h-full object-cover" />
        ) : (
          <FileImage size={16} className="text-[#5C5975]" />
        )}
      </button>
      <button onClick={() => openDesign(d.id)} className="flex-1 min-w-0 text-left">
        <div className="text-sm font-semibold text-[#17152B] truncate">{d.name}</div>
        <div className="text-xs text-[#5C5975] tabular-nums">
          {d.width} × {d.height} px · Edited {timeAgo(d.updatedAt)}
        </div>
      </button>
      {!readonlyActions && (
        <div className="flex items-center gap-1 shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-lg text-[#5C5975] hover:text-[#7047C6]"
            onClick={() => void doToggleFavorite(d)}
            aria-label="Toggle favorite"
          >
            <Star size={15} className={d.isFavorite ? 'fill-[#7047C6] text-[#7047C6]' : ''} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-lg text-[#5C5975] hover:text-[#17152B]"
            onClick={() => { setRenameTarget({ id: d.id, name: d.name }); setRenameValue(d.name) }}
            aria-label="Rename"
          >
            <Pencil size={15} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-lg text-[#5C5975] hover:text-red-600"
            onClick={() => setDeleteTarget(d.id)}
            aria-label="Delete"
          >
            <Trash2 size={15} />
          </Button>
        </div>
      )}
    </div>
  )

  return (
    <div className="min-h-screen flex bg-[#F7F6FB] text-[#17152B]">
      {/* ── Left Studio Sidebar (Desktop) ── */}
      <aside className="hidden md:flex w-[240px] shrink-0 flex-col bg-[#17152B] text-white sticky top-0 h-screen p-4 border-r border-white/10">
        <button onClick={goLanding} className="text-left focus-visible:outline-none px-1 py-1" aria-label="Hamro Design Studio home">
          <Logo size={30} />
        </button>

        <Button
          onClick={() => setCreateOpen(true)}
          className="mt-5 w-full h-11 rounded-xl bg-[#7047C6] hover:bg-[#835CE0] text-white font-semibold text-sm gap-2 shadow-lg shadow-[#7047C6]/30 whitespace-nowrap"
        >
          <Plus size={18} /> Create a design
        </Button>

        <nav className="mt-6 space-y-1 flex-1" aria-label="Dashboard navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = section === item.id
            return (
              <button
                key={item.id}
                onClick={() => {
                  setSection(item.id)
                  if (item.id !== 'projects') setActiveFolder(null)
                }}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors text-left',
                  active ? 'bg-[#7047C6] text-white' : 'text-white/70 hover:text-white hover:bg-white/[0.07]',
                )}
              >
                <Icon size={17} className="shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="pt-4 border-t border-white/10 space-y-2">
          <button
            onClick={() => setHelpOpen(true)}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-white/70 hover:text-white hover:bg-white/[0.07] transition-colors"
          >
            <CircleHelp size={15} /> Shortcuts &amp; help
          </button>
          <button
            onClick={goLanding}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-white/70 hover:text-white hover:bg-white/[0.07] transition-colors"
          >
            <Info size={15} /> About HDS
          </button>
        </div>
      </aside>

      {/* ── Main Content Column ── */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-40 border-b border-[#17152B]/10 bg-white/95 backdrop-blur-md">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center gap-3">
            <button onClick={goLanding} className="md:hidden shrink-0" aria-label="Hamro Design Studio home">
              <LogoMark size={30} />
            </button>

            <div className="relative flex-1 max-w-md">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5C5975]" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search designs, templates, or folders…"
                className="pl-10 h-10 rounded-xl bg-[#F7F6FB] border-[#17152B]/12 text-[#17152B] placeholder:text-[#5C5975] focus-visible:ring-[#7047C6]/35 focus-visible:border-[#7047C6]"
                aria-label="Search designs and templates"
              />
            </div>

            <div className="ml-auto flex items-center gap-2.5 shrink-0">
              <Button
                onClick={() => setCreateOpen(true)}
                className="h-10 px-4 rounded-xl bg-[#7047C6] hover:bg-[#5B35AC] text-white font-semibold text-sm gap-1.5 whitespace-nowrap shrink-0"
              >
                <Plus size={16} />
                <span className="hidden sm:inline">Create a design</span>
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    className="h-10 w-10 rounded-full bg-[#17152B] text-white text-xs font-bold flex items-center justify-center shrink-0 overflow-hidden border border-[#7047C6]/30 hover:ring-2 hover:ring-[#7047C6]/40 transition-all"
                    aria-label="Account menu"
                    title={user ? user.displayName : 'Sign in'}
                  >
                    {user?.photoURL ? (
                      <img src={user.photoURL} alt={user.displayName} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                    ) : user ? (
                      user.displayName.slice(0, 2).toUpperCase()
                    ) : (
                      'HDS'
                    )}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 bg-white border-[#17152B]/12 text-[#17152B]">
                  <div className="px-3 py-2.5 border-b border-[#17152B]/10">
                    {user ? (
                      <>
                        <div className="text-sm font-bold text-[#17152B] truncate">{user.displayName}</div>
                        <div className="text-xs text-[#5C5975] truncate">{user.email ?? 'Signed in'}</div>
                      </>
                    ) : (
                      <>
                        <div className="text-sm font-bold text-[#17152B]">Guest workspace</div>
                        <div className="text-xs text-[#5C5975]">Sign in with Google to sync designs</div>
                      </>
                    )}
                  </div>
                  {user ? (
                    <>
                      {mineCount > 0 && (
                        <DropdownMenuItem
                          className="gap-2"
                          disabled={adopting}
                          onClick={async () => {
                            setAdopting(true)
                            try {
                              const adopted = await adoptAllDesigns()
                              await Promise.all([refresh(), refreshShared()])
                              toast({ title: `${adopted} local design${adopted === 1 ? '' : 's'} synced to your account` })
                            } catch {
                              toast({ title: 'Could not sync local designs', variant: 'destructive' })
                            } finally {
                              setAdopting(false)
                            }
                          }}
                        >
                          <FolderInput size={14} /> {adopting ? 'Syncing…' : `Sync local designs (${mineCount})`}
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem className="gap-2" onClick={() => setProfileOpen(true)}>
                        <UserRound size={14} /> Profile &amp; preferences
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <>
                      <DropdownMenuItem className="gap-2" onClick={() => { setAuthMode('login'); setAuthOpen(true) }}>
                        <LogIn size={14} /> Sign in with Google
                      </DropdownMenuItem>
                      <DropdownMenuItem className="gap-2" onClick={() => { setAuthMode('register'); setAuthOpen(true) }}>
                        <LogIn size={14} /> Create free account
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="gap-2" onClick={() => setHelpOpen(true)}>
                    <CircleHelp size={14} /> Shortcuts &amp; help
                  </DropdownMenuItem>
                  <DropdownMenuItem className="gap-2" onClick={goLanding}>
                    <Info size={14} /> Back to Landing page
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Mobile section strip */}
          <div className="md:hidden border-t border-[#17152B]/8 px-4 py-2 flex items-center gap-1.5 overflow-x-auto cv-tabscroll bg-white">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const active = section === item.id
              return (
                <button
                  key={item.id}
                  onClick={() => setSection(item.id)}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors',
                    active ? 'bg-[#7047C6] text-white' : 'bg-[#F7F6FB] text-[#5C5975]',
                  )}
                >
                  <Icon size={13} /> {item.label}
                </button>
              )
            })}
          </div>
        </header>

        <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 py-7 space-y-8">
          {dbIssue && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 flex items-start gap-3 text-sm text-amber-900">
              <AlertTriangle size={18} className="shrink-0 mt-0.5 text-amber-600" />
              <div>
                <div className="font-semibold">Using offline workspace</div>
                <div className="text-xs text-amber-800 mt-0.5">{dbIssue}</div>
              </div>
            </div>
          )}

          {/* ── Quick Start Banner (on Home) ── */}
          {section === 'home' && (
            <section className="rounded-2xl bg-[#17152B] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <div className="text-xs font-semibold text-[#C4B5FD]">Design Nepal. Create Anything.</div>
                <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
                  What will you create today?
                </h1>
                <p className="mt-1.5 text-sm text-white/70">
                  हाम्रो डिजाइन, हाम्रो सिर्जना। Pick a preset canvas size or explore Nepali cultural, gaming, and business templates.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button
                  size="lg"
                  onClick={() => setCreateOpen(true)}
                  className="h-12 px-6 rounded-xl bg-[#7047C6] hover:bg-[#835CE0] text-white font-semibold gap-2 shadow-lg shadow-[#7047C6]/35 whitespace-nowrap"
                >
                  <Plus size={18} /> + Create a design
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => setSection('templates')}
                  className="h-12 px-5 rounded-xl border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white font-semibold whitespace-nowrap"
                >
                  Explore Templates
                </Button>
              </div>
            </section>
          )}

          {/* ── Quick Size Cards (Home) ── */}
          {section === 'home' && (
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-bold text-[#17152B]">Start with a preset size</h2>
                <button
                  onClick={() => { setSizesOpen(true); setSizeQuery('') }}
                  className="text-xs font-semibold text-[#7047C6] hover:underline"
                >
                  Browse 60+ sizes
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-9 gap-3">
                {CREATE_PRESETS.map((preset) => {
                  const Icon = preset.icon
                  return (
                    <button
                      key={preset.name}
                      onClick={() => void startBlank(preset.width, preset.height, preset.name)}
                      disabled={creating}
                      className="group flex flex-col items-center gap-2 rounded-2xl border border-[#17152B]/10 bg-white p-3.5 hover:border-[#7047C6] hover:shadow-md transition-all disabled:opacity-50"
                    >
                      <span className="h-9 w-9 rounded-xl bg-[#7047C6]/10 text-[#7047C6] flex items-center justify-center group-hover:scale-105 transition-transform">
                        <Icon size={18} />
                      </span>
                      <span className="text-xs font-semibold text-center leading-tight text-[#17152B]">{preset.name}</span>
                      <span className="text-[10px] text-[#5C5975] tabular-nums">{preset.width}×{preset.height}</span>
                    </button>
                  )
                })}
                <button
                  onClick={() => setCustomOpen(true)}
                  disabled={creating}
                  className="group flex flex-col items-center gap-2 rounded-2xl border border-dashed border-[#7047C6]/45 bg-white p-3.5 hover:bg-[#7047C6]/[0.04] transition-all"
                >
                  <span className="h-9 w-9 rounded-xl bg-[#7047C6]/10 text-[#7047C6] flex items-center justify-center">
                    <Maximize size={18} />
                  </span>
                  <span className="text-xs font-semibold text-center leading-tight text-[#17152B]">Custom Size</span>
                  <span className="text-[10px] text-[#5C5975]">Any W × H</span>
                </button>
              </div>
            </section>
          )}

          {/* ── Designs / Projects / Shared / Favorites Section ── */}
          {(section === 'home' || section === 'projects' || section === 'shared' || section === 'favorites') && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-[#17152B]">
                    {section === 'home'
                      ? 'Recent designs'
                      : section === 'projects'
                        ? activeFolder
                          ? (folders ?? []).find((f) => f.id === activeFolder)?.name ?? 'Folder'
                          : 'My projects'
                        : section === 'shared'
                          ? 'Shared designs'
                          : 'Favorites'}
                  </h2>
                  <p className="text-xs text-[#5C5975] mt-0.5">
                    {section === 'shared'
                      ? 'Designs shared publicly or with collaborators.'
                      : section === 'favorites'
                        ? 'Starred designs for quick access.'
                        : `${activeList.length} design${activeList.length === 1 ? '' : 's'}`}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {/* Sort control */}
                  <div className="inline-flex items-center rounded-xl border border-[#17152B]/12 bg-white p-1" role="group" aria-label="Sort designs">
                    <ArrowUpDown size={13} className="text-[#5C5975] ml-2 mr-1" />
                    <button
                      onClick={() => setSort('recent')}
                      className={cn(
                        'px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap',
                        sort === 'recent' ? 'bg-[#7047C6] text-white' : 'text-[#5C5975] hover:text-[#17152B]',
                      )}
                    >
                      Last modified
                    </button>
                    <button
                      onClick={() => setSort('name')}
                      className={cn(
                        'px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap',
                        sort === 'name' ? 'bg-[#7047C6] text-white' : 'text-[#5C5975] hover:text-[#17152B]',
                      )}
                    >
                      Name
                    </button>
                  </div>

                  {/* Grid / List toggle */}
                  <div className="inline-flex items-center rounded-xl border border-[#17152B]/12 bg-white p-1" role="group" aria-label="View mode">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={cn(
                        'h-7 w-7 rounded-lg flex items-center justify-center transition-colors',
                        viewMode === 'grid' ? 'bg-[#17152B] text-white' : 'text-[#5C5975] hover:text-[#17152B]',
                      )}
                      aria-label="Grid view"
                      title="Grid view"
                    >
                      <LayoutGrid size={14} />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={cn(
                        'h-7 w-7 rounded-lg flex items-center justify-center transition-colors',
                        viewMode === 'list' ? 'bg-[#17152B] text-white' : 'text-[#5C5975] hover:text-[#17152B]',
                      )}
                      aria-label="List view"
                      title="List view"
                    >
                      <ListIcon size={14} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Folders bar (on Projects or Home) */}
              {(section === 'projects' || section === 'home') && (
                <div className="flex items-center gap-2 flex-wrap" role="group" aria-label="Project folders">
                  <button
                    onClick={() => setActiveFolder(null)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors',
                      activeFolder === null
                        ? 'bg-[#17152B] text-white border-[#17152B]'
                        : 'bg-white border-[#17152B]/12 text-[#5C5975] hover:text-[#17152B]',
                    )}
                  >
                    <LayoutGrid size={13} /> All projects
                  </button>
                  {(folders ?? []).map((f) => (
                    <span
                      key={f.id}
                      className={cn(
                        'inline-flex items-center rounded-lg border transition-colors',
                        activeFolder === f.id
                          ? 'bg-[#7047C6] text-white border-[#7047C6]'
                          : 'bg-white border-[#17152B]/12 text-[#17152B]',
                      )}
                    >
                      <button
                        onClick={() => setActiveFolder(f.id)}
                        className="inline-flex items-center gap-1.5 pl-3 py-1.5 pr-1 text-xs font-semibold"
                      >
                        <Folder size={13} /> {f.name}
                        <span className={cn('text-[11px] tabular-nums', activeFolder === f.id ? 'text-white/80' : 'text-[#5C5975]')}>
                          {f.designCount}
                        </span>
                      </button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className="h-6 w-6 flex items-center justify-center rounded-r-lg opacity-70 hover:opacity-100" aria-label={`Options for ${f.name}`}>
                            <MoreHorizontal size={12} />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-40 bg-white border-[#17152B]/12 text-[#17152B]">
                          <DropdownMenuItem onClick={() => openRenameFolder(f.id, f.name)}>
                            <Pencil size={13} className="mr-2" /> Rename
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600 focus:text-red-600" onClick={() => setDeleteFolderTarget({ id: f.id, name: f.name })}>
                            <Trash2 size={13} className="mr-2" /> Delete folder
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </span>
                  ))}
                  <button
                    onClick={openCreateFolder}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold border border-dashed border-[#17152B]/25 text-[#5C5975] hover:border-[#7047C6] hover:text-[#7047C6] transition-colors bg-white"
                  >
                    <FolderPlus size={13} /> New folder
                  </button>
                </div>
              )}

              {(section === 'shared' ? sharedLoading : loading) ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="rounded-2xl border border-[#17152B]/8 bg-white p-2.5 animate-pulse">
                      <div className="w-full aspect-[4/3] rounded-xl bg-[#ECE9F7]" />
                      <div className="h-3.5 w-2/3 mt-2.5 rounded bg-[#ECE9F7]" />
                      <div className="h-2.5 w-1/3 mt-1.5 rounded bg-[#ECE9F7]" />
                    </div>
                  ))}
                </div>
              ) : activeList.length === 0 ? (
                <div className="rounded-2xl border-2 border-dashed border-[#17152B]/15 bg-white p-10 text-center">
                  <div className="mx-auto h-12 w-12 rounded-2xl bg-[#7047C6]/10 text-[#7047C6] flex items-center justify-center">
                    {section === 'favorites' ? <Star size={22} /> : section === 'shared' ? <Share2 size={22} /> : <Plus size={22} />}
                  </div>
                  <p className="mt-3 font-bold text-[#17152B]">
                    {section === 'favorites'
                      ? 'No favorite designs yet'
                      : section === 'shared'
                        ? 'No shared designs yet'
                        : activeFolder
                          ? 'This folder is empty'
                          : 'No designs yet'}
                  </p>
                  <p className="mt-1 text-xs text-[#5C5975]">
                    {section === 'favorites'
                      ? 'Click the star icon on any design card to pin it here.'
                      : section === 'shared'
                        ? 'Share a design from the editor or sign in to view shared team designs.'
                        : 'Click “+ Create a design” or pick a template to start designing.'}
                  </p>
                  {section !== 'shared' && (
                    <Button
                      onClick={() => setCreateOpen(true)}
                      className="mt-4 h-9 px-4 rounded-xl bg-[#7047C6] hover:bg-[#5B35AC] text-white text-xs font-semibold gap-1.5"
                    >
                      <Plus size={14} /> Create a design
                    </Button>
                  )}
                </div>
              ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                  {activeList.map((d) => renderDesignCard(d, section === 'shared'))}
                </div>
              ) : (
                <div className="space-y-2">
                  {activeList.map((d) => renderDesignListRow(d, section === 'shared'))}
                </div>
              )}
            </section>
          )}

          {/* ── Templates Gallery (Home + Templates Tab) ── */}
          {(section === 'home' || section === 'templates') && (
            <section id="cv-templates" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-[#17152B]">Templates</h2>
                  <p className="text-xs text-[#5C5975]">
                    {filteredTemplates.length} editable template{filteredTemplates.length === 1 ? '' : 's'}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    onClick={() => setCategory('all')}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors whitespace-nowrap',
                      category === 'all'
                        ? 'bg-[#7047C6] text-white border-[#7047C6]'
                        : 'bg-white border-[#17152B]/12 text-[#5C5975] hover:text-[#17152B]',
                    )}
                  >
                    <LayoutGrid size={13} /> All
                  </button>
                  {TEMPLATE_CATEGORIES.map((c) => {
                    const Icon = CATEGORY_ICONS[c.id] ?? LayoutGrid
                    return (
                      <button
                        key={c.id}
                        onClick={() => setCategory(c.id)}
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors whitespace-nowrap',
                          category === c.id
                            ? 'bg-[#7047C6] text-white border-[#7047C6]'
                            : 'bg-white border-[#17152B]/12 text-[#5C5975] hover:text-[#17152B]',
                        )}
                      >
                        <Icon size={13} /> {c.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              {filteredTemplates.length === 0 ? (
                <div className="rounded-2xl border border-[#17152B]/10 bg-white p-10 text-center text-sm text-[#5C5975]">
                  No templates match “{query}” in this category.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                  {filteredTemplates.map((t) => (
                    <LazyCard key={t.slug}>
                      <button
                        onClick={() => void startFromTemplate(t)}
                        disabled={creating}
                        className="group text-left w-full"
                        aria-label={`Open template ${t.name}`}
                      >
                        <div
                          className="relative rounded-xl overflow-hidden border border-[#17152B]/10 bg-[#ECE9F7] shadow-xs group-hover:shadow-lg group-hover:border-[#7047C6]/50 transition-all"
                          style={{ aspectRatio: `${t.width} / ${t.height}` }}
                        >
                          <DesignPreview page={t.pages[0]} width={t.width} height={t.height} />
                          <div className="absolute inset-0 bg-[#7047C6]/0 group-hover:bg-[#7047C6]/15 transition-colors" />
                          <span className="absolute top-2 right-2 h-7 w-7 rounded-full bg-[#7047C6] text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
                            <Plus size={14} />
                          </span>
                          {t.fields?.length ? (
                            <span
                              role="button"
                              tabIndex={0}
                              onClick={(e) => { e.stopPropagation(); setCsvTarget(t); setCsvText('') }}
                              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); setCsvTarget(t); setCsvText('') } }}
                              className="absolute top-2 left-2 h-6 px-2 rounded-md bg-[#17152B] text-white text-[10px] font-semibold flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                              title="Bulk-fill with CSV"
                            >
                              <FileSpreadsheet size={11} /> CSV
                            </span>
                          ) : null}
                        </div>
                        <div className="mt-2 text-xs font-semibold truncate text-[#17152B] group-hover:text-[#7047C6] transition-colors">
                          {t.name}
                        </div>
                        <div className="text-[11px] text-[#5C5975] tabular-nums">
                          {t.width} × {t.height}
                        </div>
                      </button>
                    </LazyCard>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* ── Trash Section ── */}
          {section === 'trash' && (
            <section className="space-y-4">
              <div>
                <h2 className="text-xl font-bold text-[#17152B]">Trash</h2>
                <p className="text-xs text-[#5C5975]">Deleted designs can be restored anytime or removed permanently.</p>
              </div>
              {trash === null ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="rounded-2xl border border-[#17152B]/8 bg-white p-2.5 animate-pulse">
                      <div className="w-full aspect-[4/3] rounded-xl bg-[#ECE9F7]" />
                      <div className="h-3.5 w-2/3 mt-2.5 rounded bg-[#ECE9F7]" />
                    </div>
                  ))}
                </div>
              ) : trash.length === 0 ? (
                <div className="rounded-2xl border-2 border-dashed border-[#17152B]/15 bg-white p-10 text-center text-sm text-[#5C5975]">
                  Trash is empty.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                  {trash.map((d) => (
                    <div key={d.id} className="rounded-2xl border border-[#17152B]/10 bg-white p-2.5">
                      <div
                        className="relative rounded-xl overflow-hidden border border-[#17152B]/8 bg-[#ECE9F7] grayscale"
                        style={{ aspectRatio: `${d.width} / ${d.height}` }}
                      >
                        {d.thumbnail ? (
                          <img src={d.thumbnail} alt={d.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="absolute inset-0 flex items-center justify-center text-[#5C5975] text-xs">
                            {d.width} × {d.height}
                          </span>
                        )}
                      </div>
                      <div className="mt-2 flex items-start justify-between gap-1">
                        <div className="min-w-0">
                          <div className="text-sm font-semibold truncate text-[#17152B]">{d.name}</div>
                          <div className="text-xs text-[#5C5975]">Deleted {timeAgo(d.deletedAt ?? d.updatedAt)}</div>
                        </div>
                        <div className="flex gap-1 shrink-0">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 rounded-lg text-[#5C5975] hover:text-[#7047C6]"
                            onClick={() => void doRestore(d.id, d.name)}
                            aria-label={`Restore ${d.name}`}
                            title="Restore"
                          >
                            <RotateCcw size={14} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 rounded-lg text-[#5C5975] hover:text-red-600"
                            onClick={() => void doDeleteForever(d.id, d.name)}
                            aria-label={`Delete ${d.name} forever`}
                            title="Delete forever"
                          >
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </main>
      </div>

      {/* ── Prominent Design-Size Selector Dialog (+ Create a design) ── */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="rounded-3xl sm:max-w-2xl bg-white border border-[#17152B]/12 text-[#17152B] p-6">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-[#17152B]">Create a design</DialogTitle>
            <DialogDescription className="text-sm text-[#5C5975]">
              Choose a preset canvas size or enter custom pixel dimensions. You can resize anytime in the editor.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            {CREATE_PRESETS.map((p) => {
              const Icon = p.icon
              return (
                <button
                  key={p.name}
                  disabled={creating}
                  onClick={() => {
                    setCreateOpen(false)
                    void startBlank(p.width, p.height, p.name)
                  }}
                  className="flex flex-col items-start gap-2 rounded-2xl border border-[#17152B]/10 bg-[#F7F6FB] p-3.5 hover:border-[#7047C6] hover:bg-white transition-all text-left disabled:opacity-50"
                >
                  <span className="h-9 w-9 rounded-xl bg-[#7047C6] text-white flex items-center justify-center">
                    <Icon size={17} />
                  </span>
                  <div>
                    <div className="text-sm font-bold text-[#17152B] leading-tight">{p.name}</div>
                    <div className="text-[11px] text-[#5C5975] mt-0.5 tabular-nums">{p.hint}</div>
                  </div>
                </button>
              )
            })}
          </div>

          <div className="mt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-2xl border border-dashed border-[#7047C6]/35 bg-[#7047C6]/[0.04] p-4">
            <div>
              <div className="text-sm font-bold text-[#17152B]">Need a custom size or print dimension?</div>
              <div className="text-xs text-[#5C5975]">Set any width and height between 40 px and 8000 px.</div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="outline"
                onClick={() => { setCreateOpen(false); setSizesOpen(true); setSizeQuery('') }}
                className="rounded-xl border-[#17152B]/15 text-[#17152B]"
              >
                All 60+ sizes
              </Button>
              <Button
                onClick={() => { setCreateOpen(false); setCustomOpen(true) }}
                className="rounded-xl bg-[#7047C6] hover:bg-[#5B35AC] text-white font-semibold"
              >
                Custom Size
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Custom size dialog ── */}
      <Dialog open={customOpen} onOpenChange={setCustomOpen}>
        <DialogContent className="rounded-3xl sm:max-w-sm bg-white border border-[#17152B]/12 text-[#17152B]">
          <DialogHeader>
            <DialogTitle>Custom canvas size</DialogTitle>
            <DialogDescription className="text-[#5C5975]">Pick any pixel dimensions (40–8000 px).</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-[#17152B]" htmlFor="custom-w">Width (px)</label>
              <Input
                id="custom-w"
                type="number"
                min={40}
                max={8000}
                value={customW}
                onChange={(e) => setCustomW(e.target.value)}
                className="mt-1 bg-[#F7F6FB] border-[#17152B]/15 text-[#17152B]"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#17152B]" htmlFor="custom-h">Height (px)</label>
              <Input
                id="custom-h"
                type="number"
                min={40}
                max={8000}
                value={customH}
                onChange={(e) => setCustomH(e.target.value)}
                className="mt-1 bg-[#F7F6FB] border-[#17152B]/15 text-[#17152B]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCustomOpen(false)}>Cancel</Button>
            <Button
              className="bg-[#7047C6] hover:bg-[#5B35AC] text-white"
              onClick={() => {
                const w = parseInt(customW, 10)
                const h = parseInt(customH, 10)
                if (!Number.isFinite(w) || !Number.isFinite(h) || w < 40 || h < 40 || w > 8000 || h > 8000) {
                  toast({ title: 'Size must be between 40 and 8000 px', variant: 'destructive' })
                  return
                }
                setCustomOpen(false)
                void startBlank(w, h)
              }}
            >
              Create design
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Full preset browser ── */}
      <Dialog open={sizesOpen} onOpenChange={setSizesOpen}>
        <DialogContent className="rounded-3xl sm:max-w-2xl bg-white border border-[#17152B]/12 text-[#17152B]">
          <DialogHeader>
            <DialogTitle>All design sizes</DialogTitle>
            <DialogDescription className="text-[#5C5975]">
              {PRESET_GROUPS.reduce((n, g) => n + g.presets.length, 0)} presets — or{' '}
              <button className="text-[#7047C6] font-semibold underline" onClick={() => { setSizesOpen(false); setCustomOpen(true) }}>
                create a custom size
              </button>
              .
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-2 h-10 rounded-xl bg-[#F7F6FB] border border-[#17152B]/12 px-3">
            <Search size={15} className="text-[#5C5975] shrink-0" />
            <input
              value={sizeQuery}
              onChange={(e) => setSizeQuery(e.target.value)}
              className="bg-transparent outline-none text-sm text-[#17152B] w-full placeholder:text-[#5C5975]"
              placeholder="Search sizes — try “story”, “A4”, “thumbnail”…"
              aria-label="Search design sizes"
            />
          </div>
          <div className="max-h-[52vh] overflow-y-auto pr-1 -mr-1">
            {PRESET_GROUPS.map((group) => {
              const q = sizeQuery.trim().toLowerCase()
              const presets = q
                ? group.presets.filter((p) => p.name.toLowerCase().includes(q) || p.hint.toLowerCase().includes(q))
                : group.presets
              if (!presets.length) return null
              const Icon = GROUP_ICONS[group.id] ?? Square
              return (
                <div key={group.id} className="mb-4 last:mb-0">
                  <h4 className="flex items-center gap-1.5 text-xs font-bold text-[#5C5975] uppercase tracking-wide mb-2">
                    <Icon size={12} /> {group.label}
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {presets.map((p: SizePreset) => (
                      <button
                        key={group.id + p.name}
                        onClick={() => {
                          setSizesOpen(false)
                          void startBlank(p.width, p.height, p.name)
                        }}
                        disabled={creating}
                        className="flex flex-col items-start gap-0.5 rounded-xl border border-[#17152B]/10 bg-[#F7F6FB] px-3 py-2.5 hover:border-[#7047C6] hover:bg-white transition-all text-left"
                      >
                        <span className="text-xs font-semibold text-[#17152B] truncate w-full">{p.name}</span>
                        <span className="text-[11px] text-[#5C5975] tabular-nums">{p.hint}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </DialogContent>
      </Dialog>

      {/* ── CSV bulk fill ── */}
      <Dialog open={!!csvTarget} onOpenChange={(open) => { if (!open) setCsvTarget(null) }}>
        <DialogContent className="rounded-3xl sm:max-w-md bg-white border border-[#17152B]/12 text-[#17152B]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileSpreadsheet size={17} className="text-[#7047C6]" /> Bulk-fill “{csvTarget?.name}”
            </DialogTitle>
            <DialogDescription className="text-[#5C5975]">
              Upload a CSV matching the template columns to generate up to 100 designs at once.
            </DialogDescription>
          </DialogHeader>
          {csvTarget?.fields?.length ? (
            <>
              <div className="rounded-xl border border-[#17152B]/10 bg-[#F7F6FB] p-3">
                <div className="text-[11px] font-bold text-[#5C5975] uppercase tracking-wide mb-1.5">Expected columns</div>
                <div className="flex gap-1.5 flex-wrap">
                  {csvTarget.fields.map((f) => (
                    <code key={f.key} className="text-[11px] px-2 py-0.5 rounded-md bg-[#7047C6]/10 text-[#7047C6] font-mono">
                      {f.key}
                    </code>
                  ))}
                </div>
                <button
                  className="mt-2 text-xs text-[#7047C6] font-semibold hover:underline"
                  onClick={() => {
                    const header = csvTarget.fields!.map((f) => f.key).join(',')
                    const sample = csvTarget.fields!.map((f) => f.example.replace(/[,"\n]/g, ' ')).join(',')
                    setCsvText(`${header}\n${sample}\n`)
                  }}
                >
                  Insert sample CSV
                </button>
              </div>
              <input
                type="file"
                accept=".csv,text/csv"
                className="block w-full text-xs text-[#5C5975] file:mr-3 file:rounded-lg file:border-0 file:bg-[#7047C6] file:px-3 file:py-1.5 file:text-white file:text-xs file:font-semibold cursor-pointer"
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (file) setCsvText(await file.text())
                  e.target.value = ''
                }}
              />
              <textarea
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                rows={4}
                className="w-full rounded-xl bg-[#F7F6FB] border border-[#17152B]/12 px-3 py-2 text-xs font-mono text-[#17152B] outline-none focus:border-[#7047C6]"
                placeholder="Paste CSV rows here…"
              />
              {csvParsed && 'error' in csvParsed && csvParsed.error ? (
                <p className="text-xs text-red-600">{csvParsed.error}</p>
              ) : csvParsed ? (
                <p className="text-xs text-[#5C5975]">
                  {csvParsed.rows.length} row{csvParsed.rows.length === 1 ? '' : 's'} ready
                </p>
              ) : null}
            </>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setCsvTarget(null)}>Cancel</Button>
            <Button
              className="bg-[#7047C6] hover:bg-[#5B35AC] text-white gap-1.5"
              disabled={!csvParsed?.rows.length || csvBusy}
              onClick={() => void generateCsvDesigns()}
            >
              {csvBusy ? <Loader2 size={14} className="animate-spin" /> : <FileSpreadsheet size={14} />}
              Generate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Rename dialog ── */}
      <Dialog open={!!renameTarget} onOpenChange={(open) => !open && setRenameTarget(null)}>
        <DialogContent className="rounded-3xl sm:max-w-sm bg-white border border-[#17152B]/12 text-[#17152B]">
          <DialogHeader>
            <DialogTitle>Rename design</DialogTitle>
          </DialogHeader>
          <Input
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            autoFocus
            onKeyDown={(e) => e.key === 'Enter' && void doRename()}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRenameTarget(null)}>Cancel</Button>
            <Button className="bg-[#7047C6] hover:bg-[#5B35AC] text-white" onClick={() => void doRename()}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Delete confirm dialog ── */}
      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="rounded-3xl sm:max-w-sm bg-white border border-[#17152B]/12 text-[#17152B]">
          <DialogHeader>
            <DialogTitle>Move design to Trash?</DialogTitle>
            <DialogDescription className="text-[#5C5975]">
              You can restore it anytime from Trash.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteTarget && void doDelete(deleteTarget)}>Move to Trash</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Delete folder confirm dialog ── */}
      <Dialog open={!!deleteFolderTarget} onOpenChange={(open) => !open && setDeleteFolderTarget(null)}>
        <DialogContent className="rounded-3xl sm:max-w-sm bg-white border border-[#17152B]/12 text-[#17152B]">
          <DialogHeader>
            <DialogTitle>Delete folder “{deleteFolderTarget?.name}”?</DialogTitle>
            <DialogDescription className="text-[#5C5975]">
              The designs inside are kept safely in My projects.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteFolderTarget(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => void confirmDeleteFolder()}>Delete folder</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Create / Rename Folder dialog ── */}
      <Dialog open={!!folderDialog} onOpenChange={(open) => !open && setFolderDialog(null)}>
        <DialogContent className="rounded-3xl sm:max-w-sm bg-white border border-[#17152B]/12 text-[#17152B]">
          <DialogHeader>
            <DialogTitle>{folderDialog?.mode === 'rename' ? 'Rename folder' : 'New folder'}</DialogTitle>
          </DialogHeader>
          <Input
            value={folderValue}
            onChange={(e) => setFolderValue(e.target.value)}
            autoFocus
            maxLength={60}
            placeholder="Folder name"
            onKeyDown={(e) => e.key === 'Enter' && void doFolderSubmit()}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setFolderDialog(null)}>Cancel</Button>
            <Button className="bg-[#7047C6] hover:bg-[#5B35AC] text-white" onClick={() => void doFolderSubmit()}>
              {folderDialog?.mode === 'rename' ? 'Save' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Shortcuts & Help modal ── */}
      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="rounded-3xl sm:max-w-md bg-white border border-[#17152B]/12 text-[#17152B]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CircleHelp size={18} className="text-[#7047C6]" /> Shortcuts &amp; Studio Tips
            </DialogTitle>
            <DialogDescription className="text-[#5C5975]">Design faster in Hamro Design Studio.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 max-h-[60vh] overflow-y-auto text-xs">
            {[
              ['Ctrl+Z / Ctrl+Shift+Z', 'Undo / Redo'],
              ['Ctrl+D', 'Duplicate selection'],
              ['Ctrl+G / Ctrl+Shift+G', 'Group / Ungroup'],
              ['Ctrl+L', 'Lock / Unlock layer'],
              ['Shift+R', 'Show / Hide rulers'],
              ['Double-click text', 'Edit text inline'],
              ['Space + drag', 'Pan around canvas'],
              ['Text → Preeti Converter', 'Convert Preeti text to Unicode Nepali'],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between py-1.5 border-b border-[#17152B]/8">
                <span className="text-[#5C5975]">{v}</span>
                <kbd className="font-mono font-semibold bg-[#F7F6FB] border border-[#17152B]/12 rounded-md px-2 py-0.5 text-[#17152B]">
                  {k}
                </kbd>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <AuthDialog
        open={authOpen}
        onOpenChange={setAuthOpen}
        initialMode={authMode}
        onSuccess={() => {
          void refreshAuth()
          void refresh()
          void refreshShared()
          void refreshFolders()
        }}
      />

      {user ? (
        <ProfilePanel
          open={profileOpen}
          onOpenChange={setProfileOpen}
          user={user}
          onSignedOut={() => {
            void refreshAuth()
            void refresh()
            void refreshShared()
            void refreshFolders()
          }}
        />
      ) : null}
    </div>
  )
}
