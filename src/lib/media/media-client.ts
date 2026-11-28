// Client-side IndexedDB + DataURL media library for Hamro Design Studio.
// Replaces server-side /api/media endpoints cleanly so uploads persist in the
// browser and images embed safely inside Firestore design documents.

const DB_NAME = 'hds_media_library_v1'
const STORE_NAME = 'media_blobs'
const MAX_QUOTA_BYTES = 64 * 1024 * 1024

export interface StoredMediaEntry {
  id: string
  mime: string
  name: string
  size: number
  createdAt: string
  blob: Blob
  dataUrl?: string
}

export interface UploadHandle {
  id: string
  size: number
  mime: string
  src: string
}

const memoryBlobUrlCache = new Map<string, string>()
const memoryDataUrlCache = new Map<string, string>()

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'))
      return
    }
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error ?? new Error('Failed to open media store'))
  })
}

export async function getAllMediaEntries(): Promise<StoredMediaEntry[]> {
  try {
    const db = await openMediaDb()
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly')
      const store = tx.objectStore(STORE_NAME)
      const req = store.getAll()
      req.onsuccess = () => {
        const list = (req.result as StoredMediaEntry[]) ?? []
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        resolve(list)
      }
      req.onerror = () => reject(req.error)
    })
  } catch {
    return []
  }
}

export async function getMediaEntry(id: string): Promise<StoredMediaEntry | null> {
  try {
    const db = await openMediaDb()
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly')
      const req = tx.objectStore(STORE_NAME).get(id)
      req.onsuccess = () => resolve((req.result as StoredMediaEntry | undefined) ?? null)
      req.onerror = () => reject(req.error)
    })
  } catch {
    return null
  }
}

export async function putMediaEntry(entry: StoredMediaEntry): Promise<void> {
  const db = await openMediaDb()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).put(entry)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export async function patchMediaEntryName(id: string, name: string): Promise<void> {
  const entry = await getMediaEntry(id)
  if (!entry) return
  entry.name = name
  await putMediaEntry(entry)
}

export async function deleteMediaEntry(id: string): Promise<void> {
  const db = await openMediaDb()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).delete(id)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

async function compressImageForDesign(file: File): Promise<string> {
  const rawUrl = await new Promise<string>((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(String(r.result))
    r.onerror = () => reject(new Error('Failed to read image'))
    r.readAsDataURL(file)
  })
  if (file.type === 'image/svg+xml' || rawUrl.length <= 160_000) {
    return rawUrl
  }
  return await new Promise<string>((resolve) => {
    const img = new window.Image()
    img.onload = () => {
      const maxEdge = 1280
      const longest = Math.max(img.naturalWidth, img.naturalHeight)
      const scale = longest > maxEdge ? maxEdge / longest : 1
      const w = Math.max(1, Math.round(img.naturalWidth * scale))
      const h = Math.max(1, Math.round(img.naturalHeight * scale))
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve(rawUrl)
        return
      }
      ctx.drawImage(img, 0, 0, w, h)
      const isPng = file.type === 'image/png'
      let out = isPng ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.85)
      if (out.length > 260_000) {
        out = canvas.toDataURL('image/jpeg', 0.72)
      }
      resolve(out.length < rawUrl.length ? out : rawUrl)
    }
    img.onerror = () => resolve(rawUrl)
    img.src = rawUrl
  })
}

export async function uploadMediaFile(
  file: File,
  onProgress?: (ratio: number) => void,
): Promise<UploadHandle> {
  onProgress?.(0.25)
  const id = `med_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
  const mime = file.type || 'application/octet-stream'

  let src = ''
  if (mime.startsWith('image/')) {
    src = await compressImageForDesign(file)
    memoryDataUrlCache.set(id, src)
  } else {
    src = URL.createObjectURL(file)
    memoryBlobUrlCache.set(id, src)
  }

  onProgress?.(0.75)
  const entry: StoredMediaEntry = {
    id,
    mime,
    name: file.name.slice(0, 200),
    size: file.size,
    createdAt: new Date().toISOString(),
    blob: file,
    dataUrl: mime.startsWith('image/') ? src : undefined,
  }

  await putMediaEntry(entry).catch(() => {})
  onProgress?.(1)
  return { id, size: file.size, mime, src }
}

export async function resolveMediaSrc(id: string): Promise<string> {
  if (memoryDataUrlCache.has(id)) return memoryDataUrlCache.get(id)!
  if (memoryBlobUrlCache.has(id)) return memoryBlobUrlCache.get(id)!
  const entry = await getMediaEntry(id)
  if (!entry) throw new Error('Media unavailable')
  if (entry.dataUrl) {
    memoryDataUrlCache.set(id, entry.dataUrl)
    return entry.dataUrl
  }
  const url = URL.createObjectURL(entry.blob)
  memoryBlobUrlCache.set(id, url)
  return url
}

export function mediaSrc(id: string): string {
  return memoryDataUrlCache.get(id) ?? memoryBlobUrlCache.get(id) ?? ''
}

export const MEDIA_QUOTA_BYTES = MAX_QUOTA_BYTES
