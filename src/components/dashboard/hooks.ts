'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  createDesignDoc,
  createFolderDoc,
  deleteDesignForeverDoc,
  deleteFolderDoc,
  getDesignDoc,
  listFoldersDoc,
  listMyDesigns,
  listSharedDesigns,
  renameFolderDoc,
  restoreDesignDoc,
  saveDesignDoc,
  trashDesignDoc,
  type DesignMeta as FirestoreDesignMeta,
  type FolderMeta as FirestoreFolderMeta,
} from '@/lib/firestore-service'
import type { DesignRecord, PageData } from '@/lib/types'

export type DesignMeta = FirestoreDesignMeta
export type FolderMeta = FirestoreFolderMeta

export class ApiError extends Error {
  code?: string
  fix?: string
  constructor(message: string, code?: string, fix?: string) {
    super(message)
    this.code = code
    this.fix = fix
  }
}

export function useDesigns(folderId?: string | null, opts?: { favoritesOnly?: boolean }) {
  const [designs, setDesigns] = useState<DesignMeta[] | null>(null)
  const [loadedKey, setLoadedKey] = useState<string | null>(null)
  const [dbIssue, setDbIssue] = useState<string | null>(null)
  const key = `${folderId ?? 'all'}:${opts?.favoritesOnly ? 'fav' : 'all'}`

  const refresh = useCallback(async () => {
    try {
      const list = await listMyDesigns({
        folderId: folderId ?? null,
        favoritesOnly: opts?.favoritesOnly,
      })
      setDesigns(list)
    } catch (err) {
      setDbIssue(err instanceof Error ? err.message : 'Failed to load designs')
      setDesigns([])
    } finally {
      setLoadedKey(key)
    }
  }, [folderId, opts?.favoritesOnly, key])

  useEffect(() => {
    void Promise.resolve().then(() => refresh())
  }, [refresh])

  const loading = designs === null || loadedKey !== key

  return {
    designs,
    loading,
    refresh,
    dbIssue,
    clearDbIssue: () => setDbIssue(null),
    hasMore: false,
    loadMore: async () => {},
  }
}

export function useSharedDesigns() {
  const [designs, setDesigns] = useState<DesignMeta[] | null>(null)

  const refresh = useCallback(async () => {
    try {
      const list = await listSharedDesigns()
      setDesigns(list)
    } catch {
      setDesigns([])
    }
  }, [])

  useEffect(() => {
    void Promise.resolve().then(() => refresh())
  }, [refresh])

  return { designs: designs ?? [], loading: designs === null, refresh }
}

export function useFolders() {
  const [folders, setFolders] = useState<FolderMeta[] | null>(null)

  const refresh = useCallback(async () => {
    try {
      const list = await listFoldersDoc()
      setFolders(list)
    } catch {
      setFolders([])
    }
  }, [])

  useEffect(() => {
    void Promise.resolve().then(() => refresh())
  }, [refresh])

  return { folders, refresh }
}

export async function createFolder(name: string): Promise<FolderMeta> {
  return createFolderDoc(name)
}

export async function renameFolder(id: string, name: string): Promise<void> {
  await renameFolderDoc(id, name)
}

export async function deleteFolder(id: string): Promise<void> {
  await deleteFolderDoc(id)
}

export async function moveDesignToFolder(id: string, folderId: string | null): Promise<void> {
  await saveDesignDoc(id, { folderId })
}

export async function toggleFavoriteDesign(id: string, isFavorite: boolean): Promise<void> {
  await saveDesignDoc(id, { isFavorite })
}

export async function createDesign(opts: {
  name: string
  width: number
  height: number
  pages: PageData[]
  source?: string
  folderId?: string | null
}): Promise<DesignRecord> {
  return createDesignDoc(opts)
}

export async function fetchDesign(id: string): Promise<DesignRecord> {
  return getDesignDoc(id)
}

export async function duplicateDesign(id: string, folderId?: string | null): Promise<DesignRecord> {
  const source = await fetchDesign(id)
  return createDesignDoc({
    name: `${source.name} copy`,
    width: source.width,
    height: source.height,
    pages: source.pages,
    source: `duplicate:${id}`,
    folderId: folderId ?? null,
    thumbnail: source.thumbnail,
  })
}

async function purgeOfflineState(id: string): Promise<void> {
  try {
    const { purge } = await import('@/lib/collab/offline-store')
    await purge(id)
  } catch {
    /* ignore */
  }
  try {
    localStorage.removeItem(`hds-seq-${id}`)
  } catch {
    /* ignore */
  }
}

export async function deleteDesign(id: string): Promise<void> {
  await trashDesignDoc(id)
  void purgeOfflineState(id)
}

export async function listTrash(): Promise<DesignMeta[]> {
  return listMyDesigns({ trash: true })
}

export async function restoreDesign(id: string): Promise<void> {
  await restoreDesignDoc(id)
}

export async function deleteDesignForever(id: string): Promise<void> {
  await deleteDesignForeverDoc(id)
  void purgeOfflineState(id)
}

export async function renameDesign(id: string, name: string): Promise<void> {
  await saveDesignDoc(id, { name })
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} hr ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days} d ago`
  return new Date(iso).toLocaleDateString()
}
