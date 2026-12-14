// Optional real-Wasm regression: build/install aseprite head before running this.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { launch, startSite, until } from './helpers.mjs'

const installed = existsSync('public/head/pixelcraft/.release')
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
