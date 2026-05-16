import { describe, expect, test } from 'vitest'
import { extractHtmlScripts } from '../src/vite/dev-server-plugin/extract-html-scripts'

describe('extractHtmlScripts', () => {
  test('extracts inline script content', () => {
    const html = `<html><head><script type="module">console.log('hi')</script></head><body></body></html>`
    const scripts = extractHtmlScripts(html)
    expect(scripts).toHaveLength(1)
    expect(scripts[0]?.content).toBe(`console.log('hi')`)
    expect(scripts[0]?.src).toBeUndefined()
  })

  test('extracts script src attribute', () => {
    const html = `<html><head><script type="module" src="/main.tsx"></script></head><body></body></html>`
    const scripts = extractHtmlScripts(html)
    expect(scripts).toHaveLength(1)
    expect(scripts[0]?.src).toBe('/main.tsx')
  })

  test('normalizes Vite 8 bare /@id/virtual: URLs in inline content to the __x00__ form', () => {
    const html = `<html><head><script type="module">import("/@id/virtual:tanstack-start-client-entry")</script></head><body></body></html>`
    const scripts = extractHtmlScripts(html)
    expect(scripts[0]?.content).toBe(
      `import("/@id/__x00__virtual:tanstack-start-client-entry")`,
    )
  })

  test('normalizes Vite 8 bare /@id/virtual: URLs in src attribute', () => {
    const html = `<html><head><script type="module" src="/@id/virtual:tanstack-start-client-entry"></script></head><body></body></html>`
    const scripts = extractHtmlScripts(html)
    expect(scripts[0]?.src).toBe('/@id/__x00__virtual:tanstack-start-client-entry')
  })

  test('leaves already-encoded /@id/__x00__virtual: URLs untouched', () => {
    const html = `<html><head><script type="module">import("/@id/__x00__virtual:tanstack-start-client-entry")</script></head><body></body></html>`
    const scripts = extractHtmlScripts(html)
    expect(scripts[0]?.content).toBe(
      `import("/@id/__x00__virtual:tanstack-start-client-entry")`,
    )
  })

  test('leaves non-virtual /@id/ URLs untouched', () => {
    const html = `<html><head><script type="module">import("/@id/some-other-module")</script></head><body></body></html>`
    const scripts = extractHtmlScripts(html)
    expect(scripts[0]?.content).toBe(`import("/@id/some-other-module")`)
  })
})
