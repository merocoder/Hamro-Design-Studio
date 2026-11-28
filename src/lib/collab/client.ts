'use client'

import type { Collaborator, CollabOp, CollabStatus, DesignEventRow } from './protocol'
import { auth } from '@/lib/firebase'
import { subscribePresenceDocs, upsertPresenceDoc } from '@/lib/firestore-service'

/**
 * CollabSession — Firestore real-time presence & cursor sync for Hamro Design Studio.
 * Uses Firestore presence listeners when authenticated on a cloud design,
 * and stays cleanly offline/local without background HTTP polling for guest sessions.
 */
export class CollabSession {
  readonly designId: string
  readonly designOwnerId: string | null
  readonly pid: string
  readonly name: string
  readonly color: string

  status: CollabStatus = 'offline'
  lastSeq = 0

  private heartbeatTimer: ReturnType<typeof setInterval> | null = null
  private unsubPresence: (() => void) | null = null
  private disposed = false
  private lastCursorSent = 0
  private pendingCursor: { page: number; x: number; y: number; selection?: string[] } | null = null

  onStatus: ((s: CollabStatus) => void) | null = null
  onEvents: ((events: DesignEventRow[]) => void) | null = null
  onPresence: ((collaborators: Collaborator[]) => void) | null = null
  onQueueDepth: ((n: number) => void) | null = null

  constructor(
    designId: string,
    pid: string,
    name: string,
    color: string,
    designOwnerId: string | null = null,
  ) {
    this.designId = designId
    this.pid = pid
    this.name = name
    this.color = color
    this.designOwnerId = designOwnerId
  }

  private setStatus(s: CollabStatus) {
    if (this.status === s) return
    this.status = s
    this.onStatus?.(s)
  }

  start() {
    if (this.disposed) return
    this.onQueueDepth?.(0)

    const uid = auth.currentUser?.emailVerified ? auth.currentUser.uid : null
    if (!uid || !this.designOwnerId) {
      this.setStatus('offline')
      return
    }

    this.setStatus('connecting')
    this.unsubPresence = subscribePresenceDocs(this.designId, this.designOwnerId, (rows) => {
      if (this.disposed) return
      this.setStatus('live')
      const now = Date.now()
      const peers: Collaborator[] = rows
        .filter((r) => r.uid !== uid && now - Date.parse(r.updatedAt) < 45_000)
        .map((r) => ({
          id: r.uid,
          name: r.displayName,
          color: r.color,
          cursor:
            typeof r.cursorX === 'number' && typeof r.cursorY === 'number'
              ? {
                  page: Number(r.pageId ?? 0) || 0,
                  x: r.cursorX,
                  y: r.cursorY,
                  selection: r.selectedIds,
                }
              : null,
          lastSeen: Date.parse(r.updatedAt) || now,
        }))
      this.onPresence?.(peers)
    })

    void this.heartbeat()
    this.heartbeatTimer = setInterval(() => void this.heartbeat(), 18_000)
  }

  dispose() {
    this.disposed = true
    this.setStatus('offline')
    if (this.heartbeatTimer) clearInterval(this.heartbeatTimer)
    this.unsubPresence?.()
    this.unsubPresence = null
  }

  emit(_op: CollabOp, _eventId: string) {
    // Autosave handles Firestore document sync cleanly via saveDesignDoc
  }

  private async heartbeat() {
    if (this.disposed || !this.designOwnerId || !auth.currentUser?.emailVerified) return
    await upsertPresenceDoc({
      designId: this.designId,
      designOwnerId: this.designOwnerId,
      color: this.color,
      pageId: this.pendingCursor ? String(this.pendingCursor.page) : undefined,
      cursorX: this.pendingCursor?.x,
      cursorY: this.pendingCursor?.y,
      selectedIds: this.pendingCursor?.selection,
    })
  }

  sendCursor(cursor: { page: number; x: number; y: number; selection?: string[] }) {
    this.pendingCursor = cursor
    if (!this.designOwnerId || !auth.currentUser?.emailVerified) return
    const now = Date.now()
    if (now - this.lastCursorSent < 450) return
    this.lastCursorSent = now
    void this.heartbeat()
  }
}
