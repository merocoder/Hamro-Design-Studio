'use client'

import { create } from 'zustand'
import type { DesignRecord } from '@/lib/types'
import { designPath, replaceUrl } from '@/lib/design-url'

export type AppView = 'landing' | 'dashboard' | 'editor'
export type DashboardSection = 'home' | 'projects' | 'templates' | 'shared' | 'favorites' | 'trash'

export interface DashboardOptions {
  section?: DashboardSection
  category?: string
  query?: string
  openCreateModal?: boolean
}

interface AppStore {
  view: AppView
  /** design to open in the editor (already fetched) */
  pendingDesign: DesignRecord | null
  dashboardSection: DashboardSection
  dashboardCategory: string
  dashboardQuery: string
  dashboardOpenCreate: boolean
  goLanding: () => void
  goDashboard: (opts?: DashboardOptions) => void
  consumeDashboardCreateModal: () => void
  openEditor: (design: DesignRecord) => void
}

export const useAppStore = create<AppStore>((set) => ({
  view: 'landing',
  pendingDesign: null,
  dashboardSection: 'home',
  dashboardCategory: 'all',
  dashboardQuery: '',
  dashboardOpenCreate: false,
  goLanding: () => {
    set({ view: 'landing' })
    replaceUrl('/')
    window.scrollTo(0, 0)
  },
  goDashboard: (opts) => {
    set({
      view: 'dashboard',
      dashboardSection: opts?.section ?? 'home',
      dashboardCategory: opts?.category ?? 'all',
      dashboardQuery: opts?.query ?? '',
      dashboardOpenCreate: Boolean(opts?.openCreateModal),
    })
    replaceUrl('/')
    window.scrollTo(0, 0)
  },
  consumeDashboardCreateModal: () => {
    set({ dashboardOpenCreate: false })
  },
  openEditor: (design) => {
    set({ view: 'editor', pendingDesign: design })
    if (design?.id) replaceUrl(designPath(design.id))
    window.scrollTo(0, 0)
  },
}))
