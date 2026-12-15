import fs from 'node:fs'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import sharp from 'sharp'
import ffmpegPath from 'ffmpeg-static'

const root = path.resolve('..', '..', 'work')
const output = path.resolve('profile', 'media')
const framesRoot = path.resolve('profile', 'data', 'demo-frames')
fs.mkdirSync(output, {recursive: true})
fs.mkdirSync(framesRoot, {recursive: true})

const videos = [
  {
    id: 'penjaga-demo',
    title: 'PENJAGA',
    subtitle: 'Security operations platform · synthetic demonstration data',
    repo: path.join(root, 'penjaga'),
    frames: [
      ['docs/academic/psm/evidence/02-admin-dashboard.png', 'Operations dashboard'],
      ['docs/academic/psm/evidence/04-schedule-management.png', 'Roster and shift management'],
      ['docs/academic/psm/evidence/06-report-submission.png', 'Guard incident reporting'],
      ['docs/academic/psm/evidence/10-3d-overview.png', '3D command centre'],
      ['docs/academic/psm/evidence/16-stored-nlp-analysis.png', 'Local NLP risk analysis'],
      ['design/3d-models/integration/dashboard-model-showcase-card.png', 'Building model library']
    ]
  },
  {
    id: 'glyph-studio-demo',
    title: 'GLYPH STUDIO',
    subtitle: 'Local-first ASCII art and animation editor · browser preview',
    repo: path.join(root, 'glyph'),
    frames: [
      ['docs/studio-preview.png', 'Studio workspace'],
      ['docs/studio-preview-cyber.webp', 'Cyber visual treatment'],
      ['public/illustrations/portrait-preview.webp', 'Image-to-ASCII workflow'],
      ['public/icons/glyph-touch-180.png', 'Touch-friendly canvas'],
      ['docs/studio-preview.png', 'Effects and animation controls'],
      ['docs/studio-preview-cyber.webp', 'Export-ready ASCII composition']
    ]
  },
  {
    id: 'contextforgeq-demo',
    title: 'CONTEXTFORGEQ',
    subtitle: 'Offline document workspace · local review and export workflow',
    repo: path.join(root, 'contextforgeq'),
    frames: [
      ['outputs/desktop.jpg', 'Document workspace'],
      ['apps/web/public/scribble-books.png', 'Local document conversion'],
      ['apps/web/public/thorned-vigil.png', 'Interactive review atmosphere'],
      ['outputs/mobile.jpg', 'Responsive mobile layout'],
      ['work/1366.jpg', 'Review and export workflow'],
      ['work/390.jpg', 'Portable local experience']
    ]
  }
]

const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

for (const video of videos) {
  const frameDir = path.join(framesRoot, video.id)
  fs.mkdirSync(frameDir, {recursive: true})
  for (const [index, [relative, caption]] of video.frames.entries()) {
    const source = path.join(video.repo, relative)
    if (!fs.existsSync(source)) throw new Error('Missing showcase asset: ' + source)
    const svg = '<svg width="1280" height="720"><rect x="0" y="0" width="1280" height="105" fill="#140A0B" fill-opacity=".92"/><text x="48" y="53" font-family="monospace" font-size="30" font-weight="700" fill="#FBF3EC">' + escape(video.title) + '</text><text x="48" y="87" font-family="monospace" font-size="18" fill="#F08A80">' + escape(video.subtitle) + '</text><rect x="48" y="650" width="1184" height="2" fill="#E1141A"/><text x="48" y="690" font-family="monospace" font-size="22" fill="#FBF3EC">' + escape(caption) + '</text><text x="1232" y="690" text-anchor="end" font-family="monospace" font-size="18" fill="#A98F8B">' + String(index + 1).padStart(2, '0') + ' / ' + video.frames.length + '</text></svg>'
    await sharp(source).resize(1280, 720, {fit: 'contain', background: {r: 20, g: 10, b: 11, alpha: 1}}).composite([{input: Buffer.from(svg)}]).png().toFile(path.join(frameDir, 'frame-' + String(index).padStart(3, '0') + '.png'))
  }
  const outputFile = path.join(output, video.id + '.mp4')
  const result = spawnSync(ffmpegPath, ['-y', '-framerate', '1/2', '-i', path.join(frameDir, 'frame-%03d.png'), '-vf', 'scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', outputFile], {stdio: 'inherit'})
  if (result.status !== 0) throw new Error('FFmpeg failed for ' + video.id)
  console.log(outputFile)
}
