import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { auth, db, handleFirestoreError, OperationType } from '@/lib/firebase'
import type { BrandKit, DesignRecord, PageData } from '@/lib/types'

export interface DesignMeta {
  id: string
  name: string
  width: number
  height: number
  thumbnail: string | null
  source: string
  ownerId: string | null
  claimable?: boolean
  mine?: boolean
  folderId?: string | null
  isFavorite?: boolean
  shareMode?: 'private' | 'view' | 'edit'
  collaboratorUids?: string[]
  deletedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface FolderMeta {
  id: string
  name: string
  color?: string
  createdAt: string
  designCount: number
}

export interface DesignVersionMeta {
  id: string
  designId: string
  label: string
  width: number
  height: number
  pages: PageData[]
  createdAt: string
}

export interface CommentRecord {
  id: string
  designId: string
  designOwnerId: string
  authorId: string
  authorName: string
  pageId?: string
  x?: number
  y?: number
  text: string
  resolved: boolean
  parentId?: string | null
  createdAt: string
  updatedAt: string
}

export interface PresenceRecord {
  uid: string
  designOwnerId: string
  displayName: string
  color: string
  pageId?: string
  cursorX?: number
  cursorY?: number
  selectedIds?: string[]
  updatedAt: string
}

export interface UserTemplateRecord {
  id: string
  ownerId: string
  name: string
  category: string
  width: number
  height: number
  pages: PageData[]
  thumbnail: string | null
  isPublic: boolean
  createdAt: string
}

const LOCAL_DESIGNS_KEY = 'hds_local_designs_v1'
const LOCAL_FOLDERS_KEY = 'hds_local_folders_v1'
const LOCAL_BRAND_KEY = 'hds_local_brand_v1'
const LOCAL_TEMPLATES_KEY = 'hds_local_user_templates_v1'

function genId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 9)
  return `${prefix}_${Date.now().toString(36)}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '_')
}

/** Recursively strip undefined values so Firestore never rejects payloads. */
function stripUndefined<T>(val: T): T {
  if (Array.isArray(val)) {
    return val.map((item) => stripUndefined(item)) as unknown as T
  }
  if (val !== null && typeof val === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v)
      }
    }
    return out as T
  }
  return val
}

function isoFromField(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString()
  if (typeof val === 'string') return val
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString()
  }
  return new Date().toISOString()
}

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeLocal<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch {
    /* ignore quota errors */
  }
}

function clampThumbnail(thumb: string | null | undefined): string | null {
  if (!thumb) return null
  if (thumb.length > 340_000) return null
  return thumb
}

function currentVerifiedUid(): string | null {
  const user = auth.currentUser
  if (!user || !user.emailVerified) return null
  return user.uid
}

interface StoredLocalDesign extends DesignRecord {
  ownerId: string | null
  folderId: string | null
  isFavorite: boolean
  trashedAt: string | null
  shareMode: 'private' | 'view' | 'edit'
  collaboratorUids: string[]
}

function docToDesignMeta(id: string, d: Record<string, unknown>): DesignMeta {
  return {
    id,
    name: String(d.name || 'Untitled design'),
    width: Number(d.width || 1080),
    height: Number(d.height || 1080),
    thumbnail: typeof d.thumbnail === 'string' ? d.thumbnail : null,
    source: typeof d.source === 'string' ? d.source : 'blank',
    ownerId: typeof d.ownerId === 'string' ? d.ownerId : null,
    claimable: false,
    mine: d.ownerId === auth.currentUser?.uid,
    folderId: typeof d.folderId === 'string' ? d.folderId : null,
    isFavorite: Boolean(d.isFavorite),
    shareMode: (d.shareMode as 'private' | 'view' | 'edit') || 'private',
    collaboratorUids: Array.isArray(d.collaboratorUids) ? (d.collaboratorUids as string[]) : [],
    deletedAt: typeof d.trashedAt === 'string' ? d.trashedAt : null,
    createdAt: isoFromField(d.createdAt),
    updatedAt: isoFromField(d.updatedAt),
  }
}

function docToDesignRecord(id: string, d: Record<string, unknown>): DesignRecord & {
  ownerId?: string | null
  isFavorite?: boolean
  shareMode?: 'private' | 'view' | 'edit'
  collaboratorUids?: string[]
  folderId?: string | null
} {
  const uid = auth.currentUser?.uid
  const ownerId = typeof d.ownerId === 'string' ? d.ownerId : null
  const shareMode = (d.shareMode as 'private' | 'view' | 'edit') || 'private'
  const collaboratorUids = Array.isArray(d.collaboratorUids) ? (d.collaboratorUids as string[]) : []
  const canEdit =
    !ownerId ||
    ownerId === uid ||
    (uid != null && collaboratorUids.includes(uid) && shareMode === 'edit')

  return {
    id,
    name: String(d.name || 'Untitled design'),
    width: Number(d.width || 1080),
    height: Number(d.height || 1080),
    pages: Array.isArray(d.pages) ? (d.pages as PageData[]) : [],
    thumbnail: typeof d.thumbnail === 'string' ? d.thumbnail : null,
    source: typeof d.source === 'string' ? d.source : 'blank',
    createdAt: isoFromField(d.createdAt),
    updatedAt: isoFromField(d.updatedAt),
    readOnly: !canEdit,
    ownerId,
    isFavorite: Boolean(d.isFavorite),
    shareMode,
    collaboratorUids,
    folderId: typeof d.folderId === 'string' ? d.folderId : null,
  }
}

export async function listMyDesigns(opts?: {
  folderId?: string | null
  trash?: boolean
  favoritesOnly?: boolean
}): Promise<DesignMeta[]> {
  const uid = currentVerifiedUid()
  const local = readLocal<StoredLocalDesign[]>(LOCAL_DESIGNS_KEY, [])

  if (!uid) {
    return local
      .filter((d) => (opts?.trash ? d.trashedAt !== null : d.trashedAt === null))
      .filter((d) => (opts?.folderId ? d.folderId === opts.folderId : true))
      .filter((d) => (opts?.favoritesOnly ? d.isFavorite : true))
      .map((d) => ({
        id: d.id,
        name: d.name,
        width: d.width,
        height: d.height,
        thumbnail: d.thumbnail,
        source: d.source,
        ownerId: null,
        claimable: true,
        mine: true,
        folderId: d.folderId,
        isFavorite: d.isFavorite,
        shareMode: d.shareMode,
        collaboratorUids: d.collaboratorUids,
        deletedAt: d.trashedAt,
        createdAt: d.createdAt,
        updatedAt: d.updatedAt,
      }))
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  }

  try {
    const q = query(collection(db, 'designs'), where('ownerId', '==', uid))
    const snap = await getDocs(q)
    const cloud = snap.docs
      .map((docSnap) => docToDesignMeta(docSnap.id, docSnap.data() as Record<string, unknown>))
      .filter((d) => (opts?.trash ? d.deletedAt !== null : d.deletedAt === null))
      .filter((d) => (opts?.folderId ? d.folderId === opts.folderId : true))
      .filter((d) => (opts?.favoritesOnly ? Boolean(d.isFavorite) : true))

    const guestExtras: DesignMeta[] = !opts?.trash && !opts?.folderId && !opts?.favoritesOnly
      ? local
          .filter((d) => d.trashedAt === null && !cloud.some((c) => c.id === d.id))
          .map((d) => ({
            id: d.id,
            name: d.name,
            width: d.width,
            height: d.height,
            thumbnail: d.thumbnail,
            source: d.source,
            ownerId: null,
            claimable: true,
            mine: true,
            folderId: d.folderId,
            isFavorite: d.isFavorite,
            shareMode: d.shareMode,
            collaboratorUids: d.collaboratorUids,
            deletedAt: null,
            createdAt: d.createdAt,
            updatedAt: d.updatedAt,
          }))
      : []

    return [...cloud, ...guestExtras].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    )
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'designs')
  }
}

export async function listSharedDesigns(): Promise<DesignMeta[]> {
  const uid = currentVerifiedUid()
  if (!uid) return []
  try {
    const q = query(
      collection(db, 'designs'),
      where('collaboratorUids', 'array-contains', uid),
    )
    const snap = await getDocs(q)
    return snap.docs
      .map((docSnap) => docToDesignMeta(docSnap.id, docSnap.data() as Record<string, unknown>))
      .filter((d) => d.deletedAt === null && d.ownerId !== uid)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'designs')
  }
}

export async function createDesignDoc(opts: {
  name: string
  width: number
  height: number
  pages: PageData[]
  source?: string
  folderId?: string | null
  thumbnail?: string | null
}): Promise<DesignRecord> {
  const id = genId('dsg')
  const now = new Date().toISOString()
  const cleanPages = stripUndefined(opts.pages)
  const cleanName = (opts.name || 'Untitled design').trim().slice(0, 160) || 'Untitled design'
  const thumb = clampThumbnail(opts.thumbnail)
  const uid = currentVerifiedUid()

  if (!uid) {
    const record: StoredLocalDesign = {
      id,
      name: cleanName,
      width: opts.width,
      height: opts.height,
      pages: cleanPages,
      thumbnail: thumb,
      source: opts.source ?? 'blank',
      createdAt: now,
      updatedAt: now,
      ownerId: null,
      folderId: opts.folderId ?? null,
      isFavorite: false,
      trashedAt: null,
      shareMode: 'private',
      collaboratorUids: [],
    }
    const existing = readLocal<StoredLocalDesign[]>(LOCAL_DESIGNS_KEY, [])
    writeLocal(LOCAL_DESIGNS_KEY, [record, ...existing])
    return record
  }

  const path = `designs/${id}`
  try {
    await setDoc(doc(db, 'designs', id), {
      id,
      ownerId: uid,
      name: cleanName,
      width: Math.round(opts.width),
      height: Math.round(opts.height),
      pages: cleanPages,
      thumbnail: thumb,
      folderId: opts.folderId ?? null,
      isFavorite: false,
      trashedAt: null,
      source: (opts.source ?? 'blank').slice(0, 120),
      shareMode: 'private',
      collaboratorUids: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    return {
      id,
      name: cleanName,
      width: Math.round(opts.width),
      height: Math.round(opts.height),
      pages: cleanPages,
      thumbnail: thumb,
      source: opts.source ?? 'blank',
      createdAt: now,
      updatedAt: now,
      readOnly: false,
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path)
  }
}

export async function getDesignDoc(id: string): Promise<ReturnType<typeof docToDesignRecord>> {
  const local = readLocal<StoredLocalDesign[]>(LOCAL_DESIGNS_KEY, [])
  const localHit = local.find((d) => d.id === id)

  const uid = currentVerifiedUid()
  if (!uid && localHit) {
    return docToDesignRecord(id, localHit as unknown as Record<string, unknown>)
  }

  const path = `designs/${id}`
  try {
    const snap = await getDoc(doc(db, 'designs', id))
    if (snap.exists()) {
      return docToDesignRecord(snap.id, snap.data() as Record<string, unknown>)
    }
    if (localHit) {
      return docToDesignRecord(id, localHit as unknown as Record<string, unknown>)
    }
    throw new Error('Design not found')
  } catch (err) {
    if (localHit) {
      return docToDesignRecord(id, localHit as unknown as Record<string, unknown>)
    }
    handleFirestoreError(err, OperationType.GET, path)
  }
}

export async function saveDesignDoc(
  id: string,
  patch: Partial<{
    name: string
    width: number
    height: number
    pages: PageData[]
    thumbnail: string | null
    isFavorite: boolean
    folderId: string | null
    shareMode: 'private' | 'view' | 'edit'
    collaboratorUids: string[]
  }>,
): Promise<void> {
  const uid = currentVerifiedUid()
  const local = readLocal<StoredLocalDesign[]>(LOCAL_DESIGNS_KEY, [])
  const localIdx = local.findIndex((d) => d.id === id)

  if (!uid || localIdx >= 0) {
    if (localIdx >= 0) {
      local[localIdx] = {
        ...local[localIdx],
        ...patch,
        pages: patch.pages ? stripUndefined(patch.pages) : local[localIdx].pages,
        thumbnail: patch.thumbnail !== undefined ? clampThumbnail(patch.thumbnail) : local[localIdx].thumbnail,
        updatedAt: new Date().toISOString(),
      }
      writeLocal(LOCAL_DESIGNS_KEY, local)
      if (!uid) return
    }
  }

  if (!uid) return

  const path = `designs/${id}`
  const payload: Record<string, unknown> = { updatedAt: serverTimestamp() }
  if (patch.name !== undefined) payload.name = patch.name.trim().slice(0, 160) || 'Untitled design'
  if (patch.width !== undefined) payload.width = Math.round(patch.width)
  if (patch.height !== undefined) payload.height = Math.round(patch.height)
  if (patch.pages !== undefined) payload.pages = stripUndefined(patch.pages)
  if (patch.thumbnail !== undefined) payload.thumbnail = clampThumbnail(patch.thumbnail)
  if (patch.isFavorite !== undefined) payload.isFavorite = patch.isFavorite
  if (patch.folderId !== undefined) payload.folderId = patch.folderId
  if (patch.shareMode !== undefined) payload.shareMode = patch.shareMode
  if (patch.collaboratorUids !== undefined) payload.collaboratorUids = patch.collaboratorUids.slice(0, 20)

  try {
    await updateDoc(doc(db, 'designs', id), payload)
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path)
  }
}

export async function trashDesignDoc(id: string): Promise<void> {
  const now = new Date().toISOString()
  const local = readLocal<StoredLocalDesign[]>(LOCAL_DESIGNS_KEY, [])
  const idx = local.findIndex((d) => d.id === id)
  if (idx >= 0) {
    local[idx].trashedAt = now
    writeLocal(LOCAL_DESIGNS_KEY, local)
  }
  const uid = currentVerifiedUid()
  if (!uid) return
  try {
    await updateDoc(doc(db, 'designs', id), { trashedAt: now, updatedAt: serverTimestamp() })
  } catch (err) {
    if (idx < 0) handleFirestoreError(err, OperationType.UPDATE, `designs/${id}`)
  }
}

export async function restoreDesignDoc(id: string): Promise<void> {
  const local = readLocal<StoredLocalDesign[]>(LOCAL_DESIGNS_KEY, [])
  const idx = local.findIndex((d) => d.id === id)
  if (idx >= 0) {
    local[idx].trashedAt = null
    writeLocal(LOCAL_DESIGNS_KEY, local)
  }
  const uid = currentVerifiedUid()
  if (!uid) return
  try {
    await updateDoc(doc(db, 'designs', id), { trashedAt: null, updatedAt: serverTimestamp() })
  } catch (err) {
    if (idx < 0) handleFirestoreError(err, OperationType.UPDATE, `designs/${id}`)
  }
}

export async function deleteDesignForeverDoc(id: string): Promise<void> {
  const local = readLocal<StoredLocalDesign[]>(LOCAL_DESIGNS_KEY, [])
  writeLocal(
    LOCAL_DESIGNS_KEY,
    local.filter((d) => d.id !== id),
  )
  const uid = currentVerifiedUid()
  if (!uid) return
  try {
    await deleteDoc(doc(db, 'designs', id))
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `designs/${id}`)
  }
}

export async function adoptSingleLocalDesignToFirestore(id: string): Promise<boolean> {
  const uid = currentVerifiedUid()
  if (!uid) return false
  const local = readLocal<StoredLocalDesign[]>(LOCAL_DESIGNS_KEY, [])
  const item = local.find((d) => d.id === id)
  if (!item) return false
  try {
    await setDoc(doc(db, 'designs', item.id), {
      id: item.id,
      ownerId: uid,
      name: item.name.slice(0, 160),
      width: Math.round(item.width),
      height: Math.round(item.height),
      pages: stripUndefined(item.pages),
      thumbnail: clampThumbnail(item.thumbnail),
      folderId: null,
      isFavorite: Boolean(item.isFavorite),
      trashedAt: item.trashedAt ?? null,
      source: item.source ?? 'blank',
      shareMode: 'private',
      collaboratorUids: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    writeLocal(
      LOCAL_DESIGNS_KEY,
      local.filter((d) => d.id !== id),
    )
    return true
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `designs/${id}`)
  }
}

export async function adoptLocalDesignsToFirestore(): Promise<number> {
  const local = readLocal<StoredLocalDesign[]>(LOCAL_DESIGNS_KEY, [])
  let count = 0
  for (const item of local) {
    if (await adoptSingleLocalDesignToFirestore(item.id)) count += 1
  }
  return count
}

// ── Folders ──────────────────────────────────────────────────────────────────
export async function listFoldersDoc(): Promise<FolderMeta[]> {
  const uid = currentVerifiedUid()
  if (!uid) return readLocal<FolderMeta[]>(LOCAL_FOLDERS_KEY, [])
  try {
    const q = query(collection(db, 'folders'), where('ownerId', '==', uid))
    const snap = await getDocs(q)
    return snap.docs
      .map((s) => {
        const d = s.data() as Record<string, unknown>
        return {
          id: s.id,
          name: String(d.name || 'Folder'),
          color: typeof d.color === 'string' ? d.color : undefined,
          createdAt: isoFromField(d.createdAt),
          designCount: 0,
        }
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'folders')
  }
}

export async function createFolderDoc(name: string): Promise<FolderMeta> {
  const id = genId('fld')
  const cleanName = name.trim().slice(0, 80) || 'New folder'
  const now = new Date().toISOString()
  const uid = currentVerifiedUid()
  if (!uid) {
    const f: FolderMeta = { id, name: cleanName, createdAt: now, designCount: 0 }
    writeLocal(LOCAL_FOLDERS_KEY, [f, ...readLocal<FolderMeta[]>(LOCAL_FOLDERS_KEY, [])])
    return f
  }
  try {
    await setDoc(doc(db, 'folders', id), {
      id,
      ownerId: uid,
      name: cleanName,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    return { id, name: cleanName, createdAt: now, designCount: 0 }
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `folders/${id}`)
  }
}

export async function renameFolderDoc(id: string, name: string): Promise<void> {
  const cleanName = name.trim().slice(0, 80) || 'Folder'
  const uid = currentVerifiedUid()
  if (!uid) {
    const folders = readLocal<FolderMeta[]>(LOCAL_FOLDERS_KEY, []).map((f) =>
      f.id === id ? { ...f, name: cleanName } : f,
    )
    writeLocal(LOCAL_FOLDERS_KEY, folders)
    return
  }
  try {
    await updateDoc(doc(db, 'folders', id), { name: cleanName, updatedAt: serverTimestamp() })
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `folders/${id}`)
  }
}

export async function deleteFolderDoc(id: string): Promise<void> {
  const uid = currentVerifiedUid()
  if (!uid) {
    writeLocal(
      LOCAL_FOLDERS_KEY,
      readLocal<FolderMeta[]>(LOCAL_FOLDERS_KEY, []).filter((f) => f.id !== id),
    )
    return
  }
  try {
    await deleteDoc(doc(db, 'folders', id))
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `folders/${id}`)
  }
}

// ── Brand Kits ───────────────────────────────────────────────────────────────
export interface BrandKitRecord extends BrandKit {
  id: string
  name: string
  updatedAt?: string
}

function docToBrandKitRecord(id: string, d: Record<string, unknown>): BrandKitRecord {
  const fonts = (d.fonts as Record<string, unknown> | undefined) ?? {}
  return {
    id,
    name: String(d.name || 'My Brand Kit'),
    colors: Array.isArray(d.colors) ? (d.colors as string[]) : [],
    headingFont: typeof fonts.headingFont === 'string' ? fonts.headingFont : 'Noto Sans Devanagari',
    bodyFont: typeof fonts.bodyFont === 'string' ? fonts.bodyFont : 'Mukta',
    palettes: Array.isArray(fonts.palettes) ? (fonts.palettes as string[][]) : [],
    logos: Array.isArray(d.logos) ? (d.logos as string[]) : [],
    updatedAt: isoFromField(d.updatedAt),
  }
}

export async function listBrandKitsDoc(): Promise<BrandKitRecord[]> {
  const uid = currentVerifiedUid()
  const local = readLocal<BrandKit | null>(LOCAL_BRAND_KEY, null)
  if (!uid) {
    return local ? [{ ...local, id: 'local_kit', name: 'My Brand Kit' }] : []
  }
  try {
    const q = query(collection(db, 'brandKits'), where('ownerId', '==', uid))
    const snap = await getDocs(q)
    return snap.docs
      .map((s) => docToBrandKitRecord(s.id, s.data() as Record<string, unknown>))
      .sort((a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime())
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'brandKits')
  }
}

export async function loadBrandKitDoc(): Promise<BrandKit | null> {
  const kits = await listBrandKitsDoc()
  return kits[0] ?? readLocal<BrandKit | null>(LOCAL_BRAND_KEY, null)
}

export async function saveBrandKitDoc(
  brand: BrandKit,
  name = 'My Brand Kit',
  kitIdParam?: string | null,
): Promise<BrandKitRecord> {
  writeLocal(LOCAL_BRAND_KEY, brand)
  const uid = currentVerifiedUid()
  const kitId = kitIdParam && kitIdParam !== 'local_kit' ? kitIdParam : genId('kit')
  if (!uid) {
    return { ...brand, id: 'local_kit', name, updatedAt: new Date().toISOString() }
  }
  try {
    await setDoc(doc(db, 'brandKits', kitId), {
      id: kitId,
      ownerId: uid,
      name: name.slice(0, 100) || 'My Brand Kit',
      colors: (brand.colors ?? []).slice(0, 24),
      fonts: stripUndefined({
        headingFont: brand.headingFont || 'Noto Sans Devanagari',
        bodyFont: brand.bodyFont || 'Mukta',
        palettes: (brand.palettes ?? []).slice(0, 8),
      }),
      logos: stripUndefined((brand.logos ?? []).slice(0, 12)),
      updatedAt: serverTimestamp(),
    })
    return { ...brand, id: kitId, name, updatedAt: new Date().toISOString() }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `brandKits/${kitId}`)
  }
}

export async function deleteBrandKitDoc(kitId: string): Promise<void> {
  const uid = currentVerifiedUid()
  if (!uid || kitId === 'local_kit') {
    try { localStorage.removeItem(LOCAL_BRAND_KEY) } catch { /* ignore */ }
    return
  }
  try {
    await deleteDoc(doc(db, 'brandKits', kitId))
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `brandKits/${kitId}`)
  }
}

// ── Versions ─────────────────────────────────────────────────────────────────
export async function listVersionsDoc(designId: string): Promise<DesignVersionMeta[]> {
  const uid = currentVerifiedUid()
  if (!uid) return []
  try {
    const q = query(
      collection(db, 'designs', designId, 'versions'),
      where('ownerId', '==', uid),
    )
    const snap = await getDocs(q)
    return snap.docs
      .map((s) => {
        const d = s.data() as Record<string, unknown>
        return {
          id: s.id,
          designId,
          label: String(d.label || 'Snapshot'),
          width: Number(d.width || 1080),
          height: Number(d.height || 1080),
          pages: Array.isArray(d.pages) ? (d.pages as PageData[]) : [],
          createdAt: isoFromField(d.createdAt),
        }
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `designs/${designId}/versions`)
  }
}

export async function createVersionDoc(
  designId: string,
  label: string,
  width: number,
  height: number,
  pages: PageData[],
): Promise<DesignVersionMeta | null> {
  const uid = currentVerifiedUid()
  if (!uid) return null
  const id = genId('ver')
  try {
    await setDoc(doc(db, 'designs', designId, 'versions', id), {
      id,
      designId,
      ownerId: uid,
      label: label.slice(0, 120),
      width: Math.round(width),
      height: Math.round(height),
      pages: stripUndefined(pages),
      createdAt: serverTimestamp(),
    })
    return {
      id,
      designId,
      label,
      width,
      height,
      pages,
      createdAt: new Date().toISOString(),
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `designs/${designId}/versions/${id}`)
  }
}

export async function deleteVersionDoc(designId: string, versionId: string): Promise<void> {
  const uid = currentVerifiedUid()
  if (!uid) return
  try {
    await deleteDoc(doc(db, 'designs', designId, 'versions', versionId))
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `designs/${designId}/versions/${versionId}`)
  }
}

// ── Comments & Presence ──────────────────────────────────────────────────────
export async function listCommentsDoc(designId: string, designOwnerId: string): Promise<CommentRecord[]> {
  const uid = currentVerifiedUid()
  if (!uid) return []
  try {
    const q = query(
      collection(db, 'designs', designId, 'comments'),
      where('designId', '==', designId),
      where('designOwnerId', '==', designOwnerId),
    )
    const snap = await getDocs(q)
    return snap.docs
      .map((s) => {
        const d = s.data() as Record<string, unknown>
        return {
          id: s.id,
          designId,
          designOwnerId: String(d.designOwnerId),
          authorId: String(d.authorId),
          authorName: String(d.authorName || 'Creator'),
          pageId: typeof d.pageId === 'string' ? d.pageId : undefined,
          x: typeof d.x === 'number' ? d.x : undefined,
          y: typeof d.y === 'number' ? d.y : undefined,
          text: String(d.text || ''),
          resolved: Boolean(d.resolved),
          parentId: typeof d.parentId === 'string' ? d.parentId : null,
          createdAt: isoFromField(d.createdAt),
          updatedAt: isoFromField(d.updatedAt),
        }
      })
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `designs/${designId}/comments`)
  }
}

export async function addCommentDoc(opts: {
  designId: string
  designOwnerId: string
  text: string
  pageId?: string
  x?: number
  y?: number
  parentId?: string | null
}): Promise<CommentRecord | null> {
  const user = auth.currentUser
  if (!user || !user.emailVerified) return null
  const id = genId('cmt')
  const authorName = (user.displayName || user.email?.split('@')[0] || 'Creator').slice(0, 100)
  const text = opts.text.trim().slice(0, 1000)
  if (!text) return null
  const path = `designs/${opts.designId}/comments/${id}`
  try {
    await setDoc(doc(db, 'designs', opts.designId, 'comments', id), {
      id,
      designId: opts.designId,
      designOwnerId: opts.designOwnerId,
      authorId: user.uid,
      authorName,
      ...(opts.pageId ? { pageId: opts.pageId } : {}),
      ...(typeof opts.x === 'number' ? { x: opts.x } : {}),
      ...(typeof opts.y === 'number' ? { y: opts.y } : {}),
      text,
      resolved: false,
      parentId: opts.parentId ?? null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    const now = new Date().toISOString()
    return {
      id,
      designId: opts.designId,
      designOwnerId: opts.designOwnerId,
      authorId: user.uid,
      authorName,
      pageId: opts.pageId,
      x: opts.x,
      y: opts.y,
      text,
      resolved: false,
      parentId: opts.parentId ?? null,
      createdAt: now,
      updatedAt: now,
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path)
  }
}

export async function toggleCommentResolvedDoc(
  designId: string,
  commentId: string,
  resolved: boolean,
): Promise<void> {
  if (!currentVerifiedUid()) return
  try {
    await updateDoc(doc(db, 'designs', designId, 'comments', commentId), {
      resolved,
      updatedAt: serverTimestamp(),
    })
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `designs/${designId}/comments/${commentId}`)
  }
}

export async function deleteCommentDoc(designId: string, commentId: string): Promise<void> {
  if (!currentVerifiedUid()) return
  try {
    await deleteDoc(doc(db, 'designs', designId, 'comments', commentId))
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `designs/${designId}/comments/${commentId}`)
  }
}

export async function upsertPresenceDoc(opts: {
  designId: string
  designOwnerId: string
  color: string
  pageId?: string
  cursorX?: number
  cursorY?: number
  selectedIds?: string[]
}): Promise<void> {
  const user = auth.currentUser
  if (!user || !user.emailVerified) return
  const displayName = (user.displayName || user.email?.split('@')[0] || 'Creator').slice(0, 100)
  const path = `designs/${opts.designId}/presence/${user.uid}`
  try {
    await setDoc(doc(db, 'designs', opts.designId, 'presence', user.uid), {
      uid: user.uid,
      designOwnerId: opts.designOwnerId,
      displayName,
      color: opts.color,
      ...(opts.pageId ? { pageId: opts.pageId } : {}),
      ...(typeof opts.cursorX === 'number' ? { cursorX: opts.cursorX } : {}),
      ...(typeof opts.cursorY === 'number' ? { cursorY: opts.cursorY } : {}),
      selectedIds: (opts.selectedIds ?? []).slice(0, 50),
      updatedAt: serverTimestamp(),
    })
  } catch {
    /* Presence updates are best-effort */
  }
}

export function subscribePresenceDocs(
  designId: string,
  designOwnerId: string,
  onUpdate: (list: PresenceRecord[]) => void,
): () => void {
  const uid = currentVerifiedUid()
  if (!uid) return () => {}
  const q = query(
    collection(db, 'designs', designId, 'presence'),
    where('designOwnerId', '==', designOwnerId),
  )
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((s) => {
        const d = s.data() as Record<string, unknown>
        return {
          uid: String(d.uid),
          designOwnerId: String(d.designOwnerId),
          displayName: String(d.displayName || 'User'),
          color: String(d.color || '#7047C6'),
          pageId: typeof d.pageId === 'string' ? d.pageId : undefined,
          cursorX: typeof d.cursorX === 'number' ? d.cursorX : undefined,
          cursorY: typeof d.cursorY === 'number' ? d.cursorY : undefined,
          selectedIds: Array.isArray(d.selectedIds) ? (d.selectedIds as string[]) : [],
          updatedAt: isoFromField(d.updatedAt),
        }
      })
      onUpdate(list)
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, `designs/${designId}/presence`)
    },
  )
}

// ── User Templates ───────────────────────────────────────────────────────────
export async function listUserTemplatesDoc(): Promise<UserTemplateRecord[]> {
  const uid = currentVerifiedUid()
  if (!uid) return readLocal<UserTemplateRecord[]>(LOCAL_TEMPLATES_KEY, [])
  try {
    const q = query(collection(db, 'userTemplates'), where('ownerId', '==', uid))
    const snap = await getDocs(q)
    return snap.docs
      .map((s) => {
        const d = s.data() as Record<string, unknown>
        return {
          id: s.id,
          ownerId: String(d.ownerId),
          name: String(d.name || 'Template'),
          category: String(d.category || 'social'),
          width: Number(d.width || 1080),
          height: Number(d.height || 1080),
          pages: Array.isArray(d.pages) ? (d.pages as PageData[]) : [],
          thumbnail: typeof d.thumbnail === 'string' ? d.thumbnail : null,
          isPublic: Boolean(d.isPublic),
          createdAt: isoFromField(d.createdAt),
        }
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'userTemplates')
  }
}

export async function saveUserTemplateDoc(opts: {
  name: string
  category: string
  width: number
  height: number
  pages: PageData[]
  thumbnail?: string | null
  isPublic?: boolean
}): Promise<UserTemplateRecord> {
  const id = genId('tpl')
  const now = new Date().toISOString()
  const cleanPages = stripUndefined(opts.pages)
  const thumb = clampThumbnail(opts.thumbnail)
  const uid = currentVerifiedUid()

  if (!uid) {
    const rec: UserTemplateRecord = {
      id,
      ownerId: 'local',
      name: opts.name.trim().slice(0, 120) || 'Template',
      category: opts.category.slice(0, 64),
      width: Math.round(opts.width),
      height: Math.round(opts.height),
      pages: cleanPages,
      thumbnail: thumb,
      isPublic: false,
      createdAt: now,
    }
    writeLocal(LOCAL_TEMPLATES_KEY, [rec, ...readLocal<UserTemplateRecord[]>(LOCAL_TEMPLATES_KEY, [])])
    return rec
  }

  try {
    await setDoc(doc(db, 'userTemplates', id), {
      id,
      ownerId: uid,
      name: opts.name.trim().slice(0, 120) || 'Template',
      category: opts.category.slice(0, 64),
      width: Math.round(opts.width),
      height: Math.round(opts.height),
      pages: cleanPages,
      thumbnail: thumb,
      isPublic: Boolean(opts.isPublic),
      createdAt: serverTimestamp(),
    })
    return {
      id,
      ownerId: uid,
      name: opts.name.trim().slice(0, 120) || 'Template',
      category: opts.category,
      width: Math.round(opts.width),
      height: Math.round(opts.height),
      pages: cleanPages,
      thumbnail: thumb,
      isPublic: Boolean(opts.isPublic),
      createdAt: now,
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `userTemplates/${id}`)
  }
}

export async function deleteUserTemplateDoc(id: string): Promise<void> {
  const uid = currentVerifiedUid()
  if (!uid) {
    writeLocal(
      LOCAL_TEMPLATES_KEY,
      readLocal<UserTemplateRecord[]>(LOCAL_TEMPLATES_KEY, []).filter((t) => t.id !== id),
    )
    return
  }
  try {
    await deleteDoc(doc(db, 'userTemplates', id))
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `userTemplates/${id}`)
  }
}
