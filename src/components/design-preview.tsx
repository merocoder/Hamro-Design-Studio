import { Suspense, lazy } from 'react'

const PreviewStage = lazy(() => import('@/components/editor/canvas/preview-stage'))

interface DesignPreviewProps {
  page: import('@/lib/types').PageData
  width: number
  height: number
}

export function DesignPreview({ page, width, height }: DesignPreviewProps) {
  return (
    <Suspense fallback={<div className="w-full h-full bg-[#ECE9F7]/40 animate-pulse" />}>
      <PreviewStage page={page} designWidth={width} designHeight={height} />
    </Suspense>
  )
}
