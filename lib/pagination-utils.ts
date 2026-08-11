/**
 * Splits a list of items into PDF pages.
 *
 * - When `pageBreaks` is provided (measured against real rendered heights,
 *   see lib/pdf-utils.ts#estimatePageBreaks), items are grouped strictly by
 *   those split indices.
 * - When `pageBreaks` is `undefined` (web preview, or before measurement),
 *   falls back to `defaultChunkSizes` — each theme's original fixed-size
 *   chunking, so on-screen appearance is unchanged.
 *
 * `defaultChunkSizes` sizes every page but the last; use `Infinity` as the
 * final entry to have the last page absorb all remaining items (matching
 * how every theme's old hardcoded "page 3" behaved).
 */
export function groupByPageBreaks<T>(
  items: T[],
  pageBreaks: number[] | undefined,
  defaultChunkSizes: number[]
): T[][] {
  if (items.length === 0) return []

  if (pageBreaks === undefined) {
    return chunkBySizes(items, defaultChunkSizes)
  }

  // Measurement pass: everything on one unbounded page.
  if (pageBreaks.length === 0) {
    return [items]
  }

  // Note: intentionally not filtering out empty pages here. estimatePageBreaks
  // (lib/pdf-utils.ts) guarantees every real split has ≥1 item per page, and
  // its own measurement probes rely on being able to request a deliberately
  // empty leading page (e.g. pageBreaks: [1] to measure continuation-page
  // overhead starting at item 1).
  const pages: T[][] = []
  let start = 0
  for (const breakAt of pageBreaks) {
    pages.push(items.slice(start, breakAt))
    start = breakAt
  }
  pages.push(items.slice(start))
  return pages
}

function chunkBySizes<T>(items: T[], chunkSizes: number[]): T[][] {
  const pages: T[][] = []
  let start = 0
  let sizeIdx = 0
  while (start < items.length) {
    const size = chunkSizes[Math.min(sizeIdx, chunkSizes.length - 1)] ?? Infinity
    pages.push(items.slice(start, start + size))
    start += size
    sizeIdx++
  }
  return pages
}
