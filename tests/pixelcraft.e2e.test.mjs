// Optional real-Wasm regression: build/install aseprite head before running this.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { launch, startSite, until } from './helpers.mjs'

const installed = existsSync('public/head/pixelcraft/.release')
test('PixelCraft head starts on a WebGL adapter limited to 4096px textures', { skip: !installed && 'no local PixelCraft head build' }, async () => {
  const site = await startSite()
  const browser = await launch()
  try {
    const context = await browser.newContext()
    // Reproduce the Android emulator's real GL limits, while still executing the
    // complete Wasm renderer/device setup rather than a mock of the application.
    await context.addInitScript(() => {
      // Keep the regression on WebGL even if the test host later gains WebGPU.
      Object.defineProperty(navigator, 'gpu', { value: undefined, configurable: true })
      const original = WebGL2RenderingContext.prototype.getParameter
      WebGL2RenderingContext.prototype.getParameter = function (parameter) {
        const value = original.call(this, parameter)
        return [this.MAX_TEXTURE_SIZE, this.MAX_CUBE_MAP_TEXTURE_SIZE, this.MAX_RENDERBUFFER_SIZE].includes(parameter)
          ? Math.min(value, 4096) : value
      }
    })
    const page = await context.newPage()
    await page.goto(`${site.url}/head/pixelcraft/`)
    await until(async () => {
      // Read once: successful startup can remove the node between separate
      // count() and textContent() calls, making the second call wait forever.
      const loading = await page.locator('#pixelcraft_loading').allTextContents()
      if (!loading.length) return true
      assert.doesNotMatch(loading[0], /could not start/, 'the editor must accept the adapter’s available texture limits')
      return false
    }, 30000, 'PixelCraft startup on a 4096px adapter')
    assert.ok(await page.locator('#pixelcraft_canvas').isVisible())
  } finally {
    await browser.close()
    await site.close()
  }
})

test('PixelCraft head starts without native background threads', { skip: !installed && 'no local PixelCraft head build' }, async () => {
  const site = await startSite()
  const browser = await launch()
  try {
    const context = await browser.newContext()
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto(`${site.url}/head/pixelcraft/`)
    await until(async () => {
      assert.deepEqual(errors, [], 'the Wasm editor must not panic during startup')
      return !await page.locator('#pixelcraft_loading').isVisible()
    }, 30000, 'PixelCraft editor startup')
    assert.ok(await page.locator('#pixelcraft_canvas').isVisible())
    await page.setViewportSize({ width: 1024, height: 768 })
    await page.locator('#pixelcraft_canvas').click()
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    assert.deepEqual(errors, [], 'the editor must survive a subsequent frame')
  } finally {
    await browser.close()
    await site.close()
  }
})
