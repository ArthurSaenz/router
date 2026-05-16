import * as cheerio from 'cheerio'

// Vite 8 serves \0-prefixed virtual modules at `/@id/__x00__virtual:*`. Plugins
// that auto-inject script tags (e.g. Vite's main-entry preamble) currently emit
// the bare-prefix form `/@id/virtual:*`, which 404s in dev when forwarded into
// the SSR HTML stream. Normalize during extraction so the SSR-injected scripts
// resolve through Vite's virtual-module middleware.
const VITE_BROWSER_VIRTUAL_BARE = '/@id/virtual:'
const VITE_BROWSER_VIRTUAL_ENCODED = '/@id/__x00__virtual:'

const normalizeViteVirtualUrls = (source: string): string => {
  return source.split(VITE_BROWSER_VIRTUAL_BARE).join(VITE_BROWSER_VIRTUAL_ENCODED)
}

export function extractHtmlScripts(
  html: string,
): Array<{ content?: string; src?: string }> {
  const $ = cheerio.load(html)
  const scripts: Array<{ content?: string; src?: string }> = []

  $('script').each((_, element) => {
    const rawSrc = $(element).attr('src')
    const rawContent = $(element).html() ?? undefined
    scripts.push({
      src: rawSrc ? normalizeViteVirtualUrls(rawSrc) : undefined,
      content: rawContent ? normalizeViteVirtualUrls(rawContent) : undefined,
    })
  })

  return scripts
}
