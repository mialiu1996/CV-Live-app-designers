'use client'

import { useCVStore } from '@/lib/cv-store'
import { CVRenderer } from '@/components/cv/CVRenderer'

export function PreviewPane() {
  const cv = useCVStore((state) => state.cv)

  if (!cv) return null

  return (
    <div className="mx-auto max-w-[210mm]">
      <CVRenderer data={cv} context={{ mode: 'web', isPdfRender: false }} />
    </div>
  )
}
