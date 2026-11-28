import { Suspense, lazy, useEffect } from 'react'
import { useAppStore } from '@/store/app-store'
import { Landing } from '@/components/landing/Landing'
import { Dashboard } from '@/components/dashboard/Dashboard'
import { ErrorBoundary, DevCrashHook, DevCrashProbe } from '@/components/ErrorBoundary'
import { HdsLoadingScreen } from '@/components/logo'
import { readDesignIdFromLocation, isDesignPath, replaceUrl } from '@/lib/design-url'
import { getDesignDoc } from '@/lib/firestore-service'

const Editor = lazy(() => import('@/components/editor/Editor'))

function DeepLinkHandler() {
  useEffect(() => {
    try {
      const designId = readDesignIdFromLocation()
      if (!designId) return
      const openEditor = useAppStore.getState().openEditor
      void getDesignDoc(designId)
        .then((design) => {
          if (design && Array.isArray(design.pages)) {
            openEditor(design)
          } else if (isDesignPath()) {
            replaceUrl('/')
            useAppStore.getState().goLanding()
          }
        })
        .catch(() => {
          if (isDesignPath()) {
            replaceUrl('/')
            useAppStore.getState().goLanding()
          }
        })
    } catch {
      /* ignore */
    }
  }, [])
  return null
}

export function AppShell() {
  const view = useAppStore((s) => s.view)

  if (view === 'editor') {
    return (
      <ErrorBoundary label="editor">
        <Suspense fallback={<HdsLoadingScreen label="Opening design studio…" />}>
          <Editor />
        </Suspense>
        <DevCrashProbe />
      </ErrorBoundary>
    )
  }
  if (view === 'dashboard') {
    return (
      <ErrorBoundary label="dashboard">
        <Dashboard />
      </ErrorBoundary>
    )
  }
  return (
    <ErrorBoundary label="landing">
      <DeepLinkHandler />
      <DevCrashHook />
      <Landing />
    </ErrorBoundary>
  )
}
