import {
  deleteMediaEntry,
  getAllMediaEntries,
  MEDIA_QUOTA_BYTES,
  patchMediaEntryName,
} from './media-client'

export interface LibraryItem {
  id: string
  mime: string
  name: string | null
  size: number
  createdAt: string
  previewUrl?: string
}

export interface LibraryResponse {
  items: LibraryItem[]
  usedBytes: number
  quotaBytes: number
}

export async function fetchLibrary(): Promise<LibraryResponse> {
  const entries = await getAllMediaEntries()
  let usedBytes = 0
  const items: LibraryItem[] = entries.map((e) => {
    usedBytes += e.size
    return {
      id: e.id,
      mime: e.mime,
      name: e.name,
      size: e.size,
      createdAt: e.createdAt,
      previewUrl: e.dataUrl,
    }
  })
  return {
    items,
    usedBytes,
    quotaBytes: MEDIA_QUOTA_BYTES,
  }
}

export async function renameLibraryItem(id: string, name: string): Promise<void> {
  await patchMediaEntryName(id, name)
}

export async function removeLibraryItem(id: string): Promise<void> {
  await deleteMediaEntry(id)
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}
