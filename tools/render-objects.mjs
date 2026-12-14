/** Renders every project's turntable into public/objects/<slug>/00..N.webp. Needs `npm run dev` on PORT. */
import fs from 'node:fs'
import { createRequire } from 'node:module'
const puppeteer = createRequire(process.env.PUPPETEER || import.meta.url)('puppeteer-core')
const N = +(process.env.FRAMES || 24)
const only = process.argv.slice(2)
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'],
})
const page = await browser.newPage()
page.on('pageerror', (e) => console.log('page error:', e.message))
await page.goto(`http://localhost:${process.env.PORT || 4180}/tools/studio.html`)
await page.waitForFunction('window.ready', { timeout: 60000 })
for (const slug of only.length ? only : await page.evaluate('window.ready')) {
  const dir = `${process.env.OUT || 'public/objects'}/${slug}`
  fs.mkdirSync(dir, { recursive: true })
  fs.mkdirSync(`${dir}/s`, { recursive: true })
  const size = [0, 0]
  for (let i = 0; i < N; i += 1) {
    const urls = await page.evaluate((s, t, p) => window.shoot(s, t, p), slug, N === 1 ? 0.5 : i / (N - 1), +(process.env.PASSES || 24))
    urls.forEach((url, n) => {
      const buf = Buffer.from(url.split(',')[1], 'base64')
      size[n] += buf.length
      fs.writeFileSync(`${dir}/${n ? 's/' : ''}${String(i).padStart(2, '0')}.webp`, buf)
    })
  }
  console.log(slug, N, 'frames', size.map((s) => Math.round(s / 1024)).join(' / '), 'KB')
}
await browser.close()
