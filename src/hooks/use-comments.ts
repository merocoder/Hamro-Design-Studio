'use client'

import { useCallback, useEffect, useRef } from 'react'
import { useEditorStore } from '@/store/editor-store'
import { getIdentity } from '@/lib/collab/identity'
import {
  useCommentsStore,
  fetchDesignComments,
  writeLastReadAt,
  readLastReadAt,
} from '@/lib/comments-store'

export function useComments(): void {
  const designId = useEditorStore((s) => s.designId)
  const designOwnerId = useEditorStore((s) => s.designOwnerId)
  const setComments = useCommentsStore((s) => s.setComments)
  const refetchRef = useRef<() => void>(() => {})

  const refetch = useCallback(async () => {
    if (!designId) return
    try {
      const list = await fetchDesignComments(designId, designOwnerId)
      const me = getIdentity().id
      const lastRead = readLastReadAt(designId)
      setComments(list, me)
      const unread = new Set(
        list.filter((c) => c.authorId !== me && Date.parse(c.createdAt) > lastRead && !c.parentId).map((c) => c.id),
      )
      useCommentsStore.setState({ unreadIds: unread })
    } catch {
      /* offline — keep the current list */
    }
  }, [designId, designOwnerId, setComments])

  useEffect(() => {
    refetchRef.current = () => void refetch()
  }, [refetch])

  useEffect(() => {
    if (!designId) return
    useCommentsStore.getState().setComments([], null)
    useCommentsStore.setState({ comments: [], loaded: false, openThreadId: null, unreadIds: new Set() })
    void refetch()
  }, [designId, refetch])

  useEffect(() => {
    if (!designId) return
    let timer: ReturnType<typeof setTimeout> | null = null
    const onChanged = () => {
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => refetchRef.current(), 250)
    }
    window.addEventListener('canvix:comments-changed', onChanged)
    return () => {
      window.removeEventListener('canvix:comments-changed', onChanged)
      if (timer) clearTimeout(timer)
      if (designId) writeLastReadAt(designId, Date.now())
    }
  }, [designId])
}

/** mark everything as read (called when the comments panel opens) */
export function markAllCommentsRead(designId: string): void {
  writeLastReadAt(designId, Date.now())
  useCommentsStore.getState().markAllRead()
}
