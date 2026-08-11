import { NextRequest } from 'next/server'
import { CVData } from '@/lib/cv-types'
import { getBrowser, generateCVHTML, estimatePageBreaks } from '@/lib/pdf-utils'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

export async function POST(request: NextRequest) {
  let cvData: CVData
  try {
    cvData = await request.json()
  } catch {
    return new Response('Invalid JSON', { status: 400 })
  }

  let browser
  try {
    browser = await getBrowser()

    // Measure real rendered heights first so long experience entries never
    // overflow past A4's 297mm and get force-split by Chrome mid-content
    // (the headerless, no-margin "orphan" page bug) — see estimatePageBreaks.
    // Runs on its own page (opened/closed inside estimatePageBreaks) so it
    // can't affect the page used for the real render below. This pass is a
    // nice-to-have, not load-bearing: if it errors or times out on a given
    // environment/payload, fall back to each theme's default fixed-size
    // chunking (pageBreaks: undefined) rather than failing the whole download.
    let pageBreaks: number[] | undefined
    let measureErrorMsg: string | undefined
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      pageBreaks = await estimatePageBreaks(cvData, browser as any)
    } catch (measureErr) {
      measureErrorMsg = measureErr instanceof Error ? `${measureErr.message}\n${measureErr.stack}` : String(measureErr)
      console.error('estimatePageBreaks failed, falling back to default chunking:', measureErrorMsg)
    }

    const page = await browser.newPage()
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 })

    const html = await generateCVHTML(cvData, { pageBreaks })
    await page.setContent(html, { waitUntil: 'networkidle0' })

    // Wait for fonts to be ready
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (page as any).evaluate(() => document.fonts.ready)

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '0', right: '0', bottom: '0', left: '0' },
    })

    const firstName = cvData.bio.firstName ?? 'CV'
    const lastName = cvData.bio.lastName ?? ''
    const year = new Date().getFullYear()
    const filename = `${firstName}_${lastName}_CV_${year}.pdf`

    return new Response(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
        ...(measureErrorMsg ? { 'X-Debug-Measure-Error': encodeURIComponent(measureErrorMsg.slice(0, 800)) } : {}),
      },
    })
  } catch (err) {
    console.error('PDF generation error:', err)
    return new Response('PDF generation failed', { status: 500 })
  } finally {
    await browser?.close()
  }
}
