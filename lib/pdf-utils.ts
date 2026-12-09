import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { getCVThemeBackground } from './cv-themes'
import type { CVData, CVRenderContext } from './cv-types'

// Minimal shape shared by puppeteer's and puppeteer-core's Page/Browser —
// avoids coupling this module to whichever package getBrowser() happened to
// load.
interface PageLike {
  setContent(html: string, options?: { waitUntil?: string }): Promise<unknown>
  evaluate<T, A extends unknown[]>(fn: (...args: A) => T, ...args: A): Promise<T>
  close(): Promise<void>
}
interface BrowserLike {
  newPage(): Promise<PageLike>
}

export async function getBrowser() {
  if (process.env.NODE_ENV === 'development') {
    const puppeteer = await import('puppeteer')
    return puppeteer.default.launch({ headless: true })
  }
  const chromium = await import('@sparticuz/chromium')
  const puppeteerCore = await import('puppeteer-core')
  return puppeteerCore.default.launch({
    args: chromium.default.args,
    defaultViewport: null,
    executablePath: await chromium.default.executablePath(),
    headless: true,
  })
}

export async function generateCVHTML(
  cvData: CVData,
  contextOverrides?: Partial<CVRenderContext>
): Promise<string> {
  const { renderToStaticMarkup } = await import('react-dom/server')
  const React = await import('react')
  const { CVRenderer } = await import('@/components/cv/CVRenderer')

  const context: CVRenderContext = { mode: 'pdf', isPdfRender: true, ...contextOverrides }
  const element = React.createElement(CVRenderer, { data: cvData, context })
  const cvHtml = renderToStaticMarkup(element)
  const pageBg = getCVThemeBackground(cvData.theme)
  const fontFaces = cvData.theme === 'academic' ? await academicFontFaces() : ''

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    ${fontFaces}
    @page { size: A4; margin: 0; }
    * {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      box-sizing: border-box;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: ${pageBg};
      font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
      width: 210mm;
    }
    .cv-page {
      break-after: page;
      page-break-after: always;
    }
    .cv-page:last-child {
      break-after: auto;
      page-break-after: auto;
    }
  </style>
</head>
<body>${cvHtml}</body>
</html>`
}

async function academicFontFaces() {
  const [regular, bold, italic] = await Promise.all([
    readFile(join(process.cwd(), 'app/fonts/liberation-serif/LiberationSerif-Regular.ttf')),
    readFile(join(process.cwd(), 'app/fonts/liberation-serif/LiberationSerif-Bold.ttf')),
    readFile(join(process.cwd(), 'app/fonts/liberation-serif/LiberationSerif-Italic.ttf')),
  ])
  return [
    { font: regular, weight: 400, style: 'normal' },
    { font: bold, weight: 700, style: 'normal' },
    { font: italic, weight: 400, style: 'italic' },
  ].map(({ font, weight, style }) =>
    `@font-face { font-family: "CV Roman"; font-weight: ${weight}; font-style: ${style}; src: url(data:font/ttf;base64,${font.toString('base64')}) format("truetype"); }`
  ).join('\n')
}

/**
 * Measures the top/bottom offset (in px, relative to the containing
 * `.cv-page`) of every `[data-exp-idx]` experience item on the `pageIndex`-th
 * `.cv-page` element currently loaded in `page`.
 */
async function measureItemOffsets(
  page: PageLike,
  pageIndex: number
): Promise<{ top: number; bottom: number }[]> {
  return page.evaluate((idx: number) => {
    const containers = Array.from(document.querySelectorAll('.cv-page'))
    const container = containers[idx]
    if (!container) return []
    const containerTop = container.getBoundingClientRect().top
    const items = Array.from(container.querySelectorAll('[data-exp-idx]'))
    return items.map((el) => {
      const r = el.getBoundingClientRect()
      return { top: r.top - containerTop, bottom: r.bottom - containerTop }
    })
  }, pageIndex)
}

/**
 * Measures real px-per-mm via a hidden probe element, rather than assuming a
 * fixed DPI — so this stays correct regardless of the renderer's CSS px
 * mapping. Returns the full A4 page height and the combined top+bottom
 * `padding: 10mm` used by every theme's `.cv-page`, both in px.
 */
async function measurePageMetrics(page: PageLike): Promise<{ pageHeightPx: number; verticalPaddingPx: number }> {
  return page.evaluate(() => {
    const probe = document.createElement('div')
    probe.style.position = 'absolute'
    probe.style.visibility = 'hidden'
    probe.style.height = '297mm'
    document.body.appendChild(probe)
    const pageHeightPx = probe.getBoundingClientRect().height
    probe.style.height = '10mm'
    const paddingUnitPx = probe.getBoundingClientRect().height
    probe.remove()
    return { pageHeightPx, verticalPaddingPx: paddingUnitPx * 2 }
  })
}

/**
 * Measures where each theme's PDF pages should actually break, so long
 * experience descriptions never overflow past A4's real 297mm and get
 * silently force-split by Chrome mid-content (the headerless, no-margin
 * "orphan" page bug).
 *
 * Real page heights depend on each theme's fonts/column widths/wrapping, so
 * rather than hand-tune per-theme constants, this renders the CV twice on a
 * dedicated page (opened and closed here, isolated from whatever page the
 * caller uses for the actual PDF render — so a wedged measurement pass can
 * never block the real render) and reads real layout back:
 *
 *  - Pass A (`pageBreaks: []`): all items stacked in one unbounded page-1
 *    frame (sidebar width) — measures how many items fit before A4's real
 *    297mm boundary in that frame's column width.
 *  - Pass B (`pageBreaks: [0]`): page 1 forced empty, all items stacked in
 *    one unbounded continuation frame (every continuation page shares the
 *    same column width in every theme, so one measurement covers all of
 *    them) — measures how many items fit per continuation page.
 *
 * Then greedily bin-packs items into pages using those real heights. Every
 * bin gets at least one item, so no single oversized entry can loop forever.
 */
export async function estimatePageBreaks(cvData: CVData, browser: BrowserLike): Promise<number[]> {
  const experience = cvData.experience.filter((e) => !e.hidden)
  const n = experience.length
  if (n === 0) return []

  const page = await browser.newPage()
  try {
    const htmlA = await generateCVHTML(cvData, { pageBreaks: [] })
    await page.setContent(htmlA, { waitUntil: 'domcontentloaded' })
    await page.evaluate(() => document.fonts.ready)
    const offsetsA = await measureItemOffsets(page, 0)

    const htmlB = await generateCVHTML(cvData, { pageBreaks: [0] })
    await page.setContent(htmlB, { waitUntil: 'domcontentloaded' })
    await page.evaluate(() => document.fonts.ready)
    const offsetsB = await measureItemOffsets(page, 1)

    const { pageHeightPx, verticalPaddingPx } = await measurePageMetrics(page)
    const budget = pageHeightPx - verticalPaddingPx

    // Page 1: how many items fit in the sidebar-frame's real layout.
    let b1 = 0
    while (b1 < n) {
      if (offsetsA[b1].bottom > budget && b1 > 0) break
      b1++
    }

    const pageBreaks: number[] = []
    if (b1 < n) pageBreaks.push(b1)

    // Continuation pages: every one shares the same frame, so `offsetsB[0].top`
    // (the fixed header-bar + padding height above the first item) applies to
    // each of them; re-baseline against the first item of the current page.
    let start = b1
    while (start < n) {
      const baseTop = offsetsB[start].top
      const headerOffset = offsetsB[0].top
      let end = start
      while (end < n) {
        const consumed = headerOffset + (offsetsB[end].bottom - baseTop)
        if (consumed > budget && end > start) break
        end++
      }
      if (end < n) pageBreaks.push(end)
      start = end
    }

    return pageBreaks
  } finally {
    await page.close()
  }
}
