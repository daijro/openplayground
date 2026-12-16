import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { after, before, test } from 'node:test'
import { launch, openPage, startSite, until } from './helpers.mjs'

let site, browser
before(async () => {
  site = await startSite()
  browser = await launch()
})
after(async () => {
  await browser?.close()
  await site?.close()
})

test('removing a menu host closes the menu and releases its resize observation', async () => {
  const page = await openPage(browser, `${site.url}/files/`)
  try {
    await page.evaluate(async () => {
      const { fileMenu } = await import('/shell/menu.js')
      const host = document.createElement('div')
      Object.assign(host.style, { position: 'relative', width: '400px', height: '300px' })
      document.body.append(host)
      window.menuClosed = 0
      fileMenu({ host, x: 20, y: 20, entry: { name: 'sample.pixel' }, apps: [],
        onClose: () => window.menuClosed++ })
      host.remove()
    })
    await until(() => page.evaluate(() => window.menuClosed === 1), 3000, 'detached menu cleanup')
  } finally {
    await page.close()
  }
})

test('replacing a file menu closes the previous menu once', async () => {
  const page = await openPage(browser, `${site.url}/files/`)
  try {
    const closed = await page.evaluate(async () => {
      const { fileMenu } = await import('/shell/menu.js')
      const host = document.createElement('div')
      Object.assign(host.style, { position: 'relative', width: '400px', height: '300px' })
      document.body.append(host)
      let closed = 0
      const options = { host, x: 20, y: 20, entry: { name: 'sample.pixel' }, apps: [], onClose: () => closed++ }
      const closeFirst = fileMenu(options)
      const closeSecond = fileMenu(options)
      const atReplacement = closed
      closeFirst()
      closeSecond()
      host.remove()
      return { atReplacement, total: closed }
    })
    assert.deepEqual(closed, { atReplacement: 1, total: 2 }, 'replacement must clean up both menus exactly once')
  } finally {
    await page.close()
  }
})

for (const viewport of [{ width: 1280, height: 800 }, { width: 800, height: 1280 }]) {
  test(`PNG Download remains touch-reachable when rotating from ${viewport.width}×${viewport.height}`, async () => {
    const context = await browser.newContext({ viewport, hasTouch: true, acceptDownloads: true })
    try {
      // Catalog metadata is enough to reproduce a PNG's many "Open in" entries;
      // no unrelated editor bundles need to be installed to exercise this menu.
      await context.route('**/shell/apps.json', (route) => route.fulfill({ json: {
        groups: [{ name: 'Editors', apps: Array.from({ length: 20 }, (_, i) => ({
          slug: `editor-${i}`, name: `Editor ${i}`, opens: ['png'], head: { path: `/head/editor-${i}/` },
        })) }],
      } }))
      const page = await openPage(browser, `${site.url}/files/`, { context })
      await page.evaluate(async () => {
        await import('/shell/files.js')
        playgroundFiles.write('browser:/tablet.png', new Uint8Array([1, 2, 3, 4]))
      })
      await until(() => page.evaluate(async () => (await import('/shell/store.js')).stat('/tablet.png')))
      await page.evaluate(() => { import('/shell/files.js').then((files) => files.openFilesPopup()) })
      const dialog = page.getByRole('dialog', { name: 'Files', exact: true })
      await dialog.getByRole('option', { name: /^tablet\.png/ }).tap()
      await dialog.getByRole('button', { name: 'Actions for tablet.png' }).tap()
      const menu = dialog.getByRole('menu')
      let box = await menu.boundingBox()
      const bounds = await dialog.boundingBox()
      assert.ok(box.y >= bounds.y && box.y + box.height <= bounds.y + bounds.height,
        'the long PNG action menu must not extend below its clipping dialog')

      await page.setViewportSize({ width: viewport.height, height: viewport.width })
      await until(async () => {
        box = await menu.boundingBox()
        const rotated = await dialog.boundingBox()
        return box.x >= rotated.x && box.x + box.width <= rotated.x + rotated.width
          && box.y >= rotated.y && box.y + box.height <= rotated.y + rotated.height
      }, 3000, 'the open menu stays inside the dialog after tablet rotation')

      const cdp = await context.newCDPSession(page)
      const x = box.x + box.width / 2
      const bottom = box.y + box.height - 24
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: bottom }] })
      for (let step = 1; step <= 8; step++) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: bottom - (box.height - 48) * step / 8 }] })
        await page.waitForTimeout(25) // Duration of the finger swipe, not an app-readiness wait.
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      const downloadButton = menu.getByRole('menuitem', { name: 'Download', exact: true })
      await until(async () => {
        const target = await downloadButton.boundingBox()
        return target.y >= box.y && target.y + target.height <= box.y + box.height
      }, 3000, 'Download becomes visible after a touch swipe')
      const [download] = await Promise.all([page.waitForEvent('download'), downloadButton.tap()])
      assert.equal(download.suggestedFilename(), 'tablet.png')
      assert.deepEqual([...await readFile(await download.path())], [1, 2, 3, 4])
    } finally {
      await context.close()
    }
  })
}
