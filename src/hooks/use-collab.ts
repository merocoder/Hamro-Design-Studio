'use client'

import { useEffect, useRef } from 'react'
import { useEditorStore, setOpEmitter } from '@/store/editor-store'
import { CollabSession } from '@/lib/collab/client'
import { getIdentity } from '@/lib/collab/identity'

let activeSession: CollabSession | null = null

export function getActiveCollabSession(): CollabSession | null {
  return activeSession
}

export function useCollab(): void {
  const designId = useEditorStore((s) => s.designId)
  const designOwnerId = useEditorStore((s) => s.designOwnerId)
  const sessionRef = useRef<CollabSession | null>(null)

  useEffect(() => {
    if (!designId || typeof window === 'undefined') return

    const identity = getIdentity()
    const session = new CollabSession(
      designId,
      identity.id,
      identity.name,
      identity.color,
      designOwnerId,
    )
    sessionRef.current = session
    activeSession = session

    session.onStatus = (s) => useEditorStore.getState().setCollabStatus(s)
    session.onQueueDepth = (n) => useEditorStore.setState({ pendingOps: n })
    session.onEvents = (events) => {
      const store = useEditorStore.getState()
      for (const ev of events) store.applyRemoteOp(ev)
    }
    session.onPresence = (collaborators) => useEditorStore.getState().setCollaborators(collaborators)

    setOpEmitter((op) => {
      if (useEditorStore.getState().readOnly) return
      session.emit(op, `evt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`)
    })
    session.start()

    return () => {
      setOpEmitter(null)
      session.dispose()
      if (sessionRef.current === session) sessionRef.current = null
      if (activeSession === session) activeSession = null
      useEditorStore.getState().setCollaborators([])
      useEditorStore.getState().setCollabStatus('offline')
    }
  }, [designId, designOwnerId])
}
