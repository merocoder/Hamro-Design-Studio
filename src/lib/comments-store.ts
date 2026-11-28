'use client'

import { create } from 'zustand'

/**
 * Comments runtime state — a dedicated lightweight store (separate from
 * editor-store) so comment updates never re-render the editor chrome.
 */

export interface CommentRecord {
  id: string
  designId: string
  pageId: string
  /** anchor as fraction of page size (0..1) — survives resizes */
  x: number
  y: number
  elementId: string | null
  authorId: string
  authorName: string
  authorColor: string
  body: string
  parentId: string | null
  resolved: boolean
  createdAt: string
  updatedAt: string
}

export interface CommentThread {
  root: CommentRecord
  replies: CommentRecord[]
}

interface CommentsState {
  loaded: boolean
  comments: CommentRecord[]
  /** open thread pin id (panel focus) */
  openThreadId: string | null
  /** unread comments authored by others (id set) */
  unreadIds: Set<string>
  setComments: (list: CommentRecord[], markUnreadFrom: string | null) => void
  upsertComment: (c: CommentRecord) => void
  removeComment: (id: string) => void
  setOpenThreadId: (id: string | null) => void
  markAllRead: () => void
}

export const useCommentsStore = create<CommentsState>((set, get) => ({
  loaded: false,
  comments: [],
  openThreadId: null,
  unreadIds: new Set<string>(),

  setComments: (list, markUnreadFrom) => {
    const prev = get().comments
    const prevIds = new Set(prev.map((c) => c.id))
    const unread = new Set(get().unreadIds)
    if (markUnreadFrom) {
      for (const c of list) {
        if (!prevIds.has(c.id) && c.authorId !== markUnreadFrom && !c.parentId) unread.add(c.id)
      }
    }
    set({ comments: list, loaded: true, unreadIds: unread })
  },

  upsertComment: (c) => {
    const { comments, unreadIds } = get()
    const exists = comments.some((x) => x.id === c.id)
    const next = exists ? comments.map((x) => (x.id === c.id ? c : x)) : [...comments, c]
    const unread = new Set(unreadIds)
    unread.delete(c.id)
    set({ comments: next, unreadIds: unread })
  },

  removeComment: (id) => {
    const { comments, unreadIds } = get()
    const unread = new Set(unreadIds)
    unread.delete(id)
    set({
      comments: comments.filter((c) => c.id !== id && c.parentId !== id),
      unreadIds: unread,
    })
  },

  setOpenThreadId: (id) => set({ openThreadId: id }),

  markAllRead: () => set({ unreadIds: new Set() }),
}))

/** Build reply-threaded view of root comments (sorted newest-first). */
export function buildThreads(comments: CommentRecord[]): CommentThread[] {
  const roots = comments.filter((c) => !c.parentId)
  const byParent = new Map<string, CommentRecord[]>()
  for (const c of comments) {
    if (c.parentId) {
      const list = byParent.get(c.parentId) ?? []
      list.push(c)
      byParent.set(c.parentId, list)
    }
  }
  for (const list of byParent.values()) list.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  return roots
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((root) => ({ root, replies: byParent.get(root.id) ?? [] }))
}

/** track per-design last-read timestamp (localStorage) */
const LAST_READ = (designId: string) => `hds-comments-read-${designId}`
const LOCAL_COMMENTS = (designId: string) => `hds-local-comments-${designId}`

export function readLastReadAt(designId: string): number {
  try {
    return Number(localStorage.getItem(LAST_READ(designId))) || 0
  } catch {
    return 0
  }
}

export function writeLastReadAt(designId: string, at: number): void {
  try {
    localStorage.setItem(LAST_READ(designId), String(at))
  } catch {
    /* ignore */
  }
}

function readLocalComments(designId: string): CommentRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_COMMENTS(designId))
    return raw ? (JSON.parse(raw) as CommentRecord[]) : []
  } catch {
    return []
  }
}

function writeLocalComments(designId: string, list: CommentRecord[]): void {
  try {
    localStorage.setItem(LOCAL_COMMENTS(designId), JSON.stringify(list))
  } catch {
    /* ignore */
  }
}

export async function fetchDesignComments(designId: string, designOwnerId: string | null): Promise<CommentRecord[]> {
  if (!designOwnerId) {
    return readLocalComments(designId)
  }
  const { auth } = await import('@/lib/firebase')
  if (!auth.currentUser?.emailVerified) {
    return readLocalComments(designId)
  }
  const { listCommentsDoc } = await import('@/lib/firestore-service')
  const docs = await listCommentsDoc(designId, designOwnerId)
  return docs.map((d) => ({
    id: d.id,
    designId: d.designId,
    pageId: d.pageId ?? '',
    x: typeof d.x === 'number' ? d.x : 0.5,
    y: typeof d.y === 'number' ? d.y : 0.5,
    elementId: null,
    authorId: d.authorId,
    authorName: d.authorName,
    authorColor: '#7047C6',
    body: d.text,
    parentId: d.parentId ?? null,
    resolved: d.resolved,
    createdAt: d.createdAt,
    updatedAt: d.updatedAt,
  }))
}

export async function createDesignComment(opts: {
  designId: string
  designOwnerId: string | null
  pageId: string
  x: number
  y: number
  elementId?: string | null
  authorId: string
  authorName: string
  authorColor: string
  body: string
  parentId?: string | null
}): Promise<CommentRecord> {
  const { auth } = await import('@/lib/firebase')
  if (opts.designOwnerId && auth.currentUser?.emailVerified) {
    const { addCommentDoc } = await import('@/lib/firestore-service')
    const created = await addCommentDoc({
      designId: opts.designId,
      designOwnerId: opts.designOwnerId,
      text: opts.body,
      pageId: opts.pageId,
      x: opts.x,
      y: opts.y,
      parentId: opts.parentId ?? null,
    })
    if (created) {
      return {
        id: created.id,
        designId: created.designId,
        pageId: created.pageId ?? opts.pageId,
        x: typeof created.x === 'number' ? created.x : opts.x,
        y: typeof created.y === 'number' ? created.y : opts.y,
        elementId: opts.elementId ?? null,
        authorId: created.authorId,
        authorName: created.authorName,
        authorColor: opts.authorColor,
        body: created.text,
        parentId: created.parentId ?? null,
        resolved: created.resolved,
        createdAt: created.createdAt,
        updatedAt: created.updatedAt,
      }
    }
  }
  const now = new Date().toISOString()
  const rec: CommentRecord = {
    id: `cmt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    designId: opts.designId,
    pageId: opts.pageId,
    x: opts.x,
    y: opts.y,
    elementId: opts.elementId ?? null,
    authorId: opts.authorId,
    authorName: opts.authorName,
    authorColor: opts.authorColor,
    body: opts.body.trim(),
    parentId: opts.parentId ?? null,
    resolved: false,
    createdAt: now,
    updatedAt: now,
  }
  const existing = readLocalComments(opts.designId)
  writeLocalComments(opts.designId, [...existing, rec])
  return rec
}

export async function updateDesignCommentResolved(
  designId: string,
  designOwnerId: string | null,
  commentId: string,
  resolved: boolean,
): Promise<void> {
  const { auth } = await import('@/lib/firebase')
  if (designOwnerId && auth.currentUser?.emailVerified) {
    const { toggleCommentResolvedDoc } = await import('@/lib/firestore-service')
    await toggleCommentResolvedDoc(designId, commentId, resolved)
    return
  }
  const existing = readLocalComments(designId).map((c) =>
    c.id === commentId ? { ...c, resolved, updatedAt: new Date().toISOString() } : c,
  )
  writeLocalComments(designId, existing)
}

export async function deleteDesignComment(
  designId: string,
  designOwnerId: string | null,
  commentId: string,
): Promise<void> {
  const { auth } = await import('@/lib/firebase')
  if (designOwnerId && auth.currentUser?.emailVerified) {
    const { deleteCommentDoc } = await import('@/lib/firestore-service')
    await deleteCommentDoc(designId, commentId)
    return
  }
  const existing = readLocalComments(designId).filter((c) => c.id !== commentId && c.parentId !== commentId)
  writeLocalComments(designId, existing)
}
