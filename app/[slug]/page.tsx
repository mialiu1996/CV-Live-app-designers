export const dynamic = 'force-dynamic'

import { notFound } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase/admin'
import { CVRenderer } from '@/components/cv/CVRenderer'
import { DownloadPDFButton } from '@/components/DownloadPDFButton'
import Link from 'next/link'
import type { CvRow } from '@/lib/supabase/types'

interface Props {
  params: { slug: string }
}

export default async function CVPage({ params }: Props) {
  const admin = createAdminClient()
  const { data: cvRow } = await admin
    .from('cvs')
    .select('*')
    .eq('slug', params.slug)
    .eq('is_published', true)
    .single() as { data: CvRow | null }

  if (!cvRow) notFound()
  const cv = cvRow.cv_data

  return (
    <main className="min-h-screen px-3 py-4 sm:px-4 sm:py-12" style={{ backgroundColor: '#f0f0ee' }}>
      {/* Top bar */}
      <div className="max-w-[210mm] mx-auto mb-4 flex flex-wrap items-center justify-between gap-2 sm:mb-6">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center text-xs font-mono text-zinc-500 sm:min-h-0 hover:text-zinc-700 transition-colors tracking-widest uppercase"
        >
          CV.live
        </Link>
        <DownloadPDFButton
          cvData={cv}
          className="min-h-11 text-xs font-mono text-zinc-500 sm:min-h-0 hover:text-zinc-900 disabled:opacity-50 transition-colors tracking-wider uppercase border border-zinc-300 hover:border-zinc-600 px-3 py-1.5 rounded-sm cursor-pointer"
        />
      </div>

      <CVRenderer data={cv} context={{ mode: 'web', isPdfRender: false }} />

      <div className="max-w-[210mm] mx-auto mt-6 text-center">
        <p className="break-all text-xs text-zinc-500 font-mono">cv.live/{params.slug}</p>
      </div>
    </main>
  )
}
