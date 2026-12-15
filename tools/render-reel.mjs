/**
 * Renders the showreel. `node tools/render-reel.mjs film.mp4 track.wav`
 * or, for stills: `STILLS=0.5,1.2 node tools/render-reel.mjs out-folder`.
 */
import fs from 'node:fs'
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
const puppeteer = createRequire(process.env.PUPPETEER || import.meta.url)('puppeteer-core')
const [target, track] = process.argv.slice(2)
const FPS = 60
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'], protocolTimeout: 600000,
})
const page = await browser.newPage()
page.on('pageerror', (e) => console.log('page error:', e.message))
await page.goto(`http://localhost:${process.env.PORT || 4181}/tools/reel.html${process.env.TALL ? "?tall" : ""}`)
await page.waitForFunction('window.ready', { timeout: 90000 })
const grab = async (t, sub) => Buffer.from((await page.evaluate((a, b) => window.shot(a, b), t, sub)).split(',')[1], 'base64')

if (process.env.STILLS) {
  fs.mkdirSync(target, { recursive: true })
  for (const [i, t] of process.env.STILLS.split(',').entries()) fs.writeFileSync(`${target}/${String(i).padStart(2, '0')}.jpg`, await grab(+t, 1))
} else {
  const ff = spawn('ffmpeg', [
    '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-i', track,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-vf', 'scale=out_color_matrix=bt709:out_range=tv',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-t', '15', '-movflags', '+faststart', target,
  ], { stdio: ['pipe', 'inherit', 'inherit'] })
  for (let f = 0; f < 15 * FPS; f += 1) {
    const ok = ff.stdin.write(await grab(f / FPS, +(process.env.SUB || 5)))
    if (!ok) await new Promise((r) => ff.stdin.once('drain', r))
    if (f % 120 === 0) console.log(`${f / FPS}s`)
  }
  ff.stdin.end()
  await new Promise((r) => ff.on('close', r))
}
await browser.close()
