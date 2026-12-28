'use strict'
const inks = {
  BTS: '#bba1ff',
  BLACKPINK: '#ff9fc9',
  aespa: '#8cd8ff',
  'Stray Kids': '#ff858b',
  IVE: '#a3c8ff',
  SEVENTEEN: '#ffb8c8',
  TWICE: '#ffad89',
  'LE SSERAFIM': '#9cb4ff',
  TXT: '#9ffff2',
  ATEEZ: '#ffb87c',
  ITZY: '#ff83b9',
  NMIXX: '#b5bcff',
  '&TEAM': '#beccff',
  'ALLDAY PROJECT': '#d7e4ed',
  BABYMONSTER: '#ff8b94',
  BIGBANG: '#ffdc51',
  BOYNEXTDOOR: '#9addff',
  CORTIS: '#edff70',
  CRAVITY: '#fbb291',
  ENHYPEN: '#ff938a',
  EXO: '#d5e2ee',
  Hearts2Hearts: '#efb9f5',
  ILLIT: '#ffd1da',
  JO1: '#a7c5ff',
  KATSEYE: '#be98ff',
  'KISS OF LIFE': '#ff92a1',
  MAMAMOO: '#b5f48b',
  MEOVV: '#dfddf5',
  'MONSTA X': '#87c5f4',
  'NCT 127': '#c6ff6b',
  'NCT DREAM': '#c6ff6b',
  'NCT WISH': '#c6ff6b',
  P1Harmony: '#f39a8c',
  RIIZE: '#ffaf64',
  'Red Velvet': '#ffada0',
  SHINee: '#71e9dc',
  STAYC: '#ffb9fa',
  'THE BOYZ': '#f89296',
  TREASURE: '#91c9ff',
  TWS: '#b4cdf1',
  'Xdinary Heroes': '#e8fc89',
  ZEROBASEONE: '#acb8ff',
  'i-dle': '#da9bff',
  izna: '#f5c1da',
  oftheblue: '#91bffc',
  xikers: '#b6efad',
}
const cropSlider = (label, name, v = 50, min = 0, max = 100) =>
  `<label class="cropLine"><span>${label}</span><span class="cropValue" aria-hidden="true"></span>
     <input type="range" name="${name}" value="${v}" min="${min}" max="${max}" step="${min ? 1 : 0.1}"></label>`
const tintChoices = [
  ['', 'Otomatis'],
  ['#ffd1e4', 'Rose'],
  ['#99f3e0', 'Mint'],
  ['#cdc0ff', 'Lilac'],
  ['#f9ff88', 'Lime'],
  ['#ffffff', 'White'],
]
function studioTabs(label, tabs, className) {
  return `<div role="tablist" class="${className}" aria-label="${label}">${tabs
    .map(
      ([id, title, icon], i) =>
        `<button type="button" role="tab" id="tab-${id}" aria-controls="${id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">
      ${icon ? `<svg aria-hidden="true" viewBox="0 0 24 24">${icon}</svg>` : ''}${title}</button>`,
    )
    .join('')}</div>`
}
function wireStudioTabs(list) {
  const tabs = $$('[role=tab]', list)
  function open(tab) {
    for (const item of tabs) {
      const current = item === tab
      item.setAttribute('aria-selected', current)
      item.tabIndex = current ? 0 : -1
      document.getElementById(item.getAttribute('aria-controls')).hidden = !current
    }
  }
  for (const tab of tabs) {
    tab.onclick = () => open(tab)
    tab.onkeydown = (event) => {
      const i = tabs.indexOf(tab)
      const next = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: tabs.length - 1 }[event.key]
      if (next === undefined) return
      event.preventDefault()
      const target = tabs[(next + tabs.length) % tabs.length]
      open(target)
      target.focus()
    }
  }
  return open
}
// Coordinate system shared by the interactive preview and the ID-1 print master.
const portraitFrame = { x: 100, y: 172, w: 506, h: 696 }
const stageFrame = { x: 666, y: 0, w: 1356, h: 816, clearHeight: 590 }

function coverScale(box, image) {
  return Math.max(box.w / image.width, box.h / image.height)
}
function fitZoom(box, image) {
  return (
    (100 * Math.min(box.w / image.width, (box.clearHeight || box.h) / image.height)) / coverScale(box, image)
  )
}
function photoPlacement(box, image, px, py, zoom) {
  const scale = (coverScale(box, image) * zoom) / 100
  const w = image.width * scale,
    h = image.height * scale
  // Reserve the title area for lettering as a full group image is zoomed out.
  const availableHeight = box.clearHeight ? Math.min(box.h, Math.max(h, box.clearHeight)) : box.h
  return {
    w,
    h,
    x: box.x + ((box.w - w) * px) / 100,
    y: box.y + ((availableHeight - h) * py) / 100,
    dx: box.w - w,
    dy: availableHeight - h,
  }
}
// Keep the fine engraved curves out of the per-frame crop calculations.
function engravedLines() {
  const lines = new Path2D()
  for (let i = 0; i < 27; i++) {
    lines.moveTo(-80, 8 * i)
    lines.bezierCurveTo(320, 660 - i * 23, 530 + i * 6, -150 + i * 24, 788, 312 - i * 19)
    lines.moveTo(-70, 608 + i * 12)
    lines.bezierCurveTo(225, 812 + i * 22, 520, 1180 - i * 23, 761, 819 + i * 13)
  }
  return lines
}
const passEngraving = engravedLines()
function drawPass(canvas, f, portrait, background) {
  const c = canvas.getContext('2d')
  const g = group(f.band),
    accent = f.tint || inks[g.name] || '#a6deff'
  const pearl = f.finish === 'pearl'
  const base = pearl ? '#faf7f0' : '#101017'
  const mainInk = pearl ? '#1b1921' : '#fffdf8'
  const accentInk = pearl ? '#493445' : accent
  const sans = '600 @px Arial, "Malgun Gothic", sans-serif'
  const roman = '600 @px "Card Serif", Georgia, "Malgun Gothic", serif'
  const center = portraitFrame.x + portraitFrame.w / 2
  function gradient(x1, y1, x2, y2, stops) {
    const paint = c.createLinearGradient(x1, y1, x2, y2)
    for (const [t, color] of stops) paint.addColorStop(t, color)
    return paint
  }
  function rect(color, x, y, w, h) {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  function text(label, x, y, max, size, font = sans, color = mainInk, align = 'left', tracking = 0) {
    c.fillStyle = color
    c.textAlign = align
    c.letterSpacing = tracking + 'px'
    c.font = font.replace('@', size)
    const w = c.measureText(label).width
    if (w > max) {
      c.letterSpacing = (tracking * max) / w + 'px'
      c.font = font.replace('@', Math.floor((size * max) / w))
    }
    c.fillText(label, x, y, max)
    const width = Math.min(max, c.measureText(label).width)
    c.letterSpacing = '0px'
    return width
  }
  function crop(pic, box, px, py, zoom, fit) {
    const target = photoPlacement(box, pic, px, py, fit ? fitZoom(box, pic) : zoom)
    c.drawImage(pic, target.x, target.y, target.w, target.h)
  }
  // The eight rays repeat the mark on the site. The longer rays catch the foil at the edge.
  function mark(x, y, r, ink) {
    c.beginPath()
    for (let i = 0; i < 16; i++) {
      const radius = i % 2 ? r * 0.28 : i % 4 ? r * 0.72 : r
      const a = (i * Math.PI) / 8
      c.lineTo(x + radius * Math.cos(a), y + radius * Math.sin(a))
    }
    c.closePath()
    c.fillStyle = ink
    c.fill()
  }
  const foil = gradient(0, 1000, 2000, 1280, [
    [0, accent],
    [0.13, '#fff9e6'],
    [0.31, accent],
    [0.57, '#f5f1ff'],
    [0.77, '#d3ecf2'],
    [0.9, accent],
    [1, '#ffeed6'],
  ])
  const trim = pearl ? '#715760' : foil
  rect(base, 0, 0, 2022, 1275)
  if (background) {
    const { x, y, w, h } = stageFrame
    c.save()
    c.beginPath()
    c.rect(x, y, w, h)
    c.clip()
    crop(background, stageFrame, +f.wallX, +f.horizon, +f.wallZoom, f.fitGroup)
    rect(
      gradient(x, 0, x + 110, 0, [
        [0, base],
        [1, base + '00'],
      ]),
      x,
      y,
      w,
      h,
    )
    rect(
      gradient(0, 385, 0, h, [
        [0, base + '00'],
        [0.31, base + '45'],
        [0.7, base + 'ef'],
        [1, base],
      ]),
      x,
      y,
      w,
      h,
    )
    c.restore()
  }
  const wash = c.createRadialGradient(0, 490, 80, 0, 490, 844)
  wash.addColorStop(0, accent + (pearl ? 'b9' : '55'))
  wash.addColorStop(1, accent + '00')
  rect(wash, 0, 0, 844, 1064)
  const engraving = pearl ? '#573451' : accent
  c.strokeStyle = gradient(0, 0, 710, 0, [
    [0, engraving + '38'],
    [0.75, engraving + '2b'],
    [1, engraving + '00'],
  ])
  c.lineWidth = 1.8
  c.stroke(passEngraving)
  const { x, y, w, h } = portraitFrame
  function aperture(pad) {
    c.beginPath()
    // When fitting a full photo, retain all four corners.
    const radius = f.fitPhoto ? 0 : w * 0.46
    c.roundRect(x - pad, y - pad, w + 2 * pad, h + 2 * pad, [radius + pad, radius + pad, 19 + pad, 19 + pad])
  }
  aperture(19)
  c.strokeStyle = trim
  c.lineWidth = 3
  c.stroke()
  c.save()
  aperture(0)
  c.clip()
  rect(pearl ? '#eee7e1' : '#191822', x, y, w, h)
  if (portrait) crop(portrait, portraitFrame, +f.panX, +f.panY, +f.zoom, f.fitPhoto)
  else {
    rect(
      gradient(x, 0, x + w, 800, [
        [0, accent + '5a'],
        [1, base],
      ]),
      x,
      y,
      w,
      h,
    )
    c.strokeStyle = accentInk
    c.lineWidth = 7
    c.beginPath()
    c.moveTo(center - 55, 506)
    c.lineTo(center + 55, 506)
    c.moveTo(center, 451)
    c.lineTo(center, 561)
    c.stroke()
    text('Add photo', center, 674, w - 36, 67, roman, mainInk, 'center')
  }
  c.restore()
  aperture(0)
  c.lineWidth = 5
  c.strokeStyle = trim
  c.stroke()
  mark(center, y - 19, 45, trim)
  mark(center - 143, 84, 31, accentInk)
  text('ksyncode', center - 97, 99, 241, 45, sans, mainInk)
  // One line of type identifies the club. Keep the member name visually dominant.
  text((g.fandom || 'Fan club').toUpperCase(), center, 1000, 554, 65, sans, mainInk, 'center', 9)
  const start = 712,
    end = 1934
  const titleWidth = text(g.name.toUpperCase(), start, 703, 900, 65, sans, accentInk, 'left', 10)
  const ruleStart = start + titleWidth + 34
  rect(trim, ruleStart, 679, end - ruleStart - 64, 2.5)
  mark(end - 22, 680, 31, trim)
  text(f.display.trim() || 'Your name', start - 5, 882, end - start, 194, roman)
  const labelWidth = text('BIAS', start, 993, 170, 41, sans, accentInk, 'left', 4)
  text(f.bias.trim() || 'All members', start + labelWidth + 28, 994, 526, 63, sans, mainInk)
  rect(mainInk + '4f', 1440, 941, 2, 62)
  text('FAN SINCE', 1487, 993, 250, 39, sans, accentInk, 'left', 3)
  text(f.year || '∞', end, 995, 169, 64, sans, mainInk, 'right')

  // A satin reverse on the light edition, a prismatic foil band on the dark edition.
  const strip = pearl ? '#26232e' : foil,
    quoteInk = pearl ? '#fff9ec' : '#181620'
  rect(strip, 0, 1064, 2022, 211)
  rect(foil, 0, 1064, 2022, 5)
  c.save()
  c.beginPath()
  c.rect(0, 1069, 2022, 206)
  c.clip()
  c.strokeStyle = pearl ? accent + '58' : '#432e593b'
  c.lineWidth = 2
  for (const side of [0, 2022]) {
    c.save()
    c.translate(side, 1168)
    if (side) c.scale(-1, 1)
    for (let i = 0; i < 15; i++) {
      c.beginPath()
      c.ellipse(-50, 0, 226, 81 + i * 6, i * 0.039, 0, 2 * Math.PI)
      c.stroke()
    }
    mark(110, 0, 46, quoteInk)
    c.restore()
  }
  c.restore()
  const quote = f.quote.trim().replace(/\s+/g, ' ')
  const line = quote ? '“' + quote + '”' : g.name + '   /   ' + (g.fandom || 'Fan club')
  const font = quote ? 'italic @px Georgia, "Malgun Gothic", serif' : roman
  const safeWidth = 1550
  c.font = font.replace('@', 76)
  if (c.measureText(line).width <= safeWidth) {
    text(line, 1011, 1191, safeWidth, 76, font, quoteInk, 'center')
    return
  }
  const words = line.split(' ')
  const units = words.length > 1 ? words : Array.from(line)
  const joiner = words.length > 1 ? ' ' : ''
  let widest = Infinity,
    lines
  for (let i = 1; i < units.length; i++) {
    const a = units.slice(0, i).join(joiner),
      b = units.slice(i).join(joiner)
    const width = Math.max(c.measureText(a).width, c.measureText(b).width)
    if (width < widest) {
      widest = width
      lines = [a, b]
    }
  }
  const size = Math.min(62, Math.floor((76 * safeWidth) / widest))
  lines.forEach((s, i) => text(s, 1011, 1150 + i * 72, safeWidth, size, font, quoteInk, 'center'))
}
// Track contacts in print coordinates. The first finger selects a frame, even when
// the second finger lands on the other photo. Rebase whenever a finger lifts.
function bindPhotoGestures(surface, layers, paint) {
  const points = new Map()
  let active, start
  function point(event) {
    const r = surface.getBoundingClientRect()
    return { x: ((event.clientX - r.left) * 2022) / r.width, y: ((event.clientY - r.top) * 1275) / r.height }
  }
  function contacts() {
    const [a, b] = points.values()
    if (!b) return { ...a, distance: 0 }
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, distance: Math.hypot(a.x - b.x, a.y - b.y) }
  }
  function rebase() {
    const { image, box, x, y, zoom, fit } = active
    const scale = fit.checked ? fitZoom(box, image) : +zoom.value
    start = { ...contacts(), scale, placement: photoPlacement(box, image, +x.value, +y.value, scale) }
  }
  function release(event) {
    if (!points.delete(event.pointerId)) return
    if (points.size) rebase()
    else {
      surface.classList.remove('dragging')
      active = null
    }
  }
  surface.onpointerdown = (event) => {
    if (event.button !== 0 || points.size === 2 || event.target.closest('button')) return
    if (!points.size) {
      active = layers.find((layer) => layer.zone === event.target)
      if (!active?.image) return
    }
    surface.setPointerCapture(event.pointerId)
    points.set(event.pointerId, point(event))
    surface.classList.add('dragging')
    rebase()
  }
  surface.onpointermove = (event) => {
    if (!points.has(event.pointerId)) return
    points.set(event.pointerId, point(event))
    const current = contacts()
    const { x, y, zoom, fit, box, image } = active
    if (start.distance > 0) {
      zoom.value = (start.scale * current.distance) / start.distance
      fit.checked = +zoom.value === +zoom.min && +zoom.min < 100
      zoom.disabled = fit.checked
    }
    // Keep the image pixel beneath the pinch midpoint anchored while changing scale.
    const ratio = (fit.checked ? fitZoom(box, image) : +zoom.value) / start.scale
    const { placement } = start
    const { dx, dy } = photoPlacement(box, image, 0, 0, start.scale * ratio)
    if (Math.abs(dx) > 0.01) x.value = ((current.x - box.x - (start.x - placement.x) * ratio) * 100) / dx
    if (Math.abs(dy) > 0.01) y.value = ((current.y - box.y - (start.y - placement.y) * ratio) * 100) / dy
    paint()
  }
  surface.onpointerup = surface.onpointercancel = surface.onlostpointercapture = release
  for (const layer of layers) {
    const { box, zone } = layer
    Object.assign(zone.style, {
      left: (box.x / 2022) * 100 + '%',
      top: (box.y / 1275) * 100 + '%',
      width: (box.w / 2022) * 100 + '%',
      height: (box.h / 1275) * 100 + '%',
    })
    layer.reset = (image) => {
      if (active === layer) {
        points.clear()
        active = null
        surface.classList.remove('dragging')
      }
      layer.image = image
      layer.zone.classList.toggle('movable', !!image)
      layer.zoom.min = image ? Math.ceil(fitZoom(box, image)) : 100
      layer.zoom.value = 100
      layer.x.value = layer.y.value = 50
      layer.fit.checked = false
      layer.fit.disabled = layer.zoom.disabled = layer.x.disabled = layer.y.disabled = !image
      paint()
    }
  }
}

// One JPEG image, one physical ID-1 page. Offsets must count bytes, including the binary stream.
async function passPdf(canvas) {
  const image = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.97))
  const w = ((85.6 * 72) / 25.4).toFixed(6),
    h = ((53.98 * 72) / 25.4).toFixed(6)
  const chunks = [],
    offsets = []
  let length = 0
  function append(s) {
    const part = typeof s === 'string' ? new TextEncoder().encode(s) : s
    chunks.push(part)
    length += part.byteLength
  }
  function object(id, s) {
    offsets.push(length)
    append(`${id} 0 obj\n${s}`)
  }
  append('%PDF-1.4\n')
  object(1, '<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None >> >>\nendobj\n')
  object(2, '<< /Type /Pages /Count 1 /Kids [3 0 R] >>\nendobj\n')
  object(
    3,
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Photo 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`,
  )
  object(
    4,
    `<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.size} >>\nstream\n`,
  )
  append(await image.arrayBuffer())
  append('\nendstream\nendobj\n')
  const stream = `q ${w} 0 0 ${h} 0 0 cm /Photo Do Q\n`
  object(5, `<< /Length ${stream.length} >>\nstream\n${stream}endstream\nendobj\n`)
  const start = length
  append('xref\n0 6\n0000000000 65535 f \n')
  for (const n of offsets) append(String(n).padStart(10, '0') + ' 00000 n \n')
  append(`trailer << /Size 6 /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`)
  return new Blob(chunks, { type: 'application/pdf' })
}
// Some mobile keyboards shrink or pan only the visual viewport. Keep the preview
// within that space and the focused field between the preview and the keyboard.
function keepProofVisible(form) {
  const viewport = window.visualViewport
  if (!viewport) return
  const studio = form.closest('.studio')
  const preview = $('.liveCard')
  function measure() {
    if (viewport.scale !== 1) return
    studio.style.setProperty('--visible-height', viewport.height + 'px')
    studio.style.setProperty('--visible-top', viewport.offsetTop + 'px')
  }
  function reveal() {
    const field = document.activeElement
    if (!form.contains(field) || viewport.scale !== 1) return
    const r = field.getBoundingClientRect()
    const card = preview.getBoundingClientRect()
    const stacked = r.left < card.right && getComputedStyle(preview).position === 'sticky'
    const start = viewport.offsetTop + 12 + (stacked ? preview.offsetHeight : 0)
    const end = viewport.offsetTop + viewport.height - 12
    let dy = 0
    if (r.top < start || r.bottom > end) dy = r.top - start - Math.max(0, (end - start - r.height) / 2)
    if (!stacked && card.top < viewport.offsetTop)
      dy = Math.max(r.bottom - end, Math.min(dy, card.top - viewport.offsetTop - 12))
    if (dy) window.scrollBy({ top: dy, behavior: 'instant' })
  }
  function resize() {
    measure()
    requestAnimationFrame(reveal)
  }
  measure()
  form.addEventListener('focusin', () => requestAnimationFrame(reveal))
  viewport.addEventListener('resize', resize)
  viewport.addEventListener('scroll', measure)
  window.addEventListener(
    'hashchange',
    () => {
      viewport.removeEventListener('resize', resize)
      viewport.removeEventListener('scroll', measure)
    },
    { once: true },
  )
}
pages.card = () => {
  const g = group(arg) || group(likes[0]) || groups[0],
    p = read('passport', {})
  main.innerHTML = `<div class="wrap studioWrap">
   <div class="bar"><h1>Fan Card</h1>${musicControls()}</div>
   ${musicPanel()}
   <div class="studio">
    <section class="proof">
      <div class="liveCard">
        <div class="passSurface">
          <canvas id="proof" width="2022" height="1275" role="img" aria-label="Pratinjau Fan Card" aria-describedby="gestureTip"></canvas>
          <div class="photoZone" id="faceZone"><button type="button" id="pickPortrait" aria-label="Pilih foto"></button></div>
          <div class="photoZone" id="stageZone"></div>
        </div>
        <div id="artState" role="status"></div>
      </div>
      <div class="photoGuide">
        <span id="gestureTip">Geser foto atau latar. Cubit untuk zoom.</span>
        <button class="under" id="resetPhotos" type="button">Atur ulang</button>
      </div>
      <div class="printTools">
        <div class="inline" id="exports">
          <button class="pill" type="button" data-format="pdf"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15v5h16v-5M12 3v13m-6-6 6 6 6-6"/></svg>Unduh PDF</button>
          <button class="under" type="button" data-format="png">Unduh PNG</button>
          <button class="under" type="button" data-format="print">Cetak</button>
        </div>
        <small>85,60 × 53,98 mm · 2022 × 1275 px</small>
        <p>Cetak pada skala 100% atau pilih ukuran asli. Matikan opsi sesuaikan halaman.</p>
        <a class="under" href="#journal">Paspor fandom</a>
      </div>
    </section>
    <form id="passEditor">
      ${studioTabs(
        'Edit Fan Card',
        [
          ['identity', 'Profil', '<circle cx="12" cy="7.5" r="4"/><path d="M4 21v-1a8 6 0 0 1 16 0v1"/>'],
          [
            'artwork',
            'Foto',
            '<rect x="2.5" y="4" width="19" height="16" rx="3"/><circle cx="8" cy="9.5" r="1.3"/><path d="m3 17 5-4 3 2 5-5 5 5"/>',
          ],
          ['sayings', 'Kutipan', '<path d="M10 6H4v7h5c0 3-1.5 4.5-4 5M20 6h-6v7h5c0 3-1.5 4.5-4 5"/>'],
        ],
        'editTabs',
      )}
      <section role="tabpanel" id="identity" aria-labelledby="tab-identity">
        <div class="bandChooser"><img width="58" height="58" id="groupPhoto" src="${esc(g.img)}" alt="">
          ${selectBox('Grup di latar', 'band', groups.map((x) => x.name).sort(), g.name)}
        </div>
        <fieldset class="finishes">
          <legend>Gaya kartu</legend>
          <div>
            <label><input type="radio" name="finish" value="noir" checked><span lang="fr" translate="no">Noir</span></label>
            <label><input type="radio" name="finish" value="pearl"><span lang="en" translate="no">Pearl</span></label>
          </div>
        </fieldset>
        ${field('Nama di kartu', 'display', p.alias || '', 'required maxlength="30" placeholder="Nama panggilanmu" autocomplete="off"')}
        <div class="formgrid">
          <label>Bias<input name="bias" list="biasChoices" maxlength="18" placeholder="Semua member"><datalist id="biasChoices"></datalist></label>
          ${field('Jadi fans sejak', 'year', p.start?.slice(0, 4) || today().slice(0, 4), 'type="number" inputmode="numeric" min="1900" max="' + today().slice(0, 4) + '"')}
        </div>
        ${uploadField('Foto kamu', 'portrait')}
        <small>Foto diproses di perangkatmu dan hilang saat kamu keluar dari editor.</small>
      </section>
      <section role="tabpanel" id="artwork" aria-labelledby="tab-artwork" hidden>
        ${studioTabs(
          'Atur foto dan latar',
          [
            ['portraitTools', 'Foto kamu'],
            ['stageTools', 'Foto grup'],
          ],
          'photoTabs',
        )}
        <section role="tabpanel" id="portraitTools" aria-labelledby="tab-portraitTools">
          <div class="cropMode"><label><input type="checkbox" name="fitPhoto">Foto utuh</label>
            <button id="changePortrait" type="button" class="under">Pilih foto</button></div>
          ${cropSlider('Perbesar foto', 'zoom', 100, 100, 300)}
          ${cropSlider('Kiri dan kanan', 'panX')}
          ${cropSlider('Atas dan bawah', 'panY')}
        </section>
        <section role="tabpanel" id="stageTools" aria-labelledby="tab-stageTools" hidden>
          <div class="cropMode"><label><input type="checkbox" name="fitGroup">Latar utuh</label>
            <div id="photoCredit"></div></div>
          ${cropSlider('Perbesar latar', 'wallZoom', 100, 100, 240)}
          ${cropSlider('Kiri dan kanan', 'wallX')}
          ${cropSlider('Atas dan bawah', 'horizon')}
          ${uploadField('Ganti foto latar', 'wallpaper')}
        </section>
        <fieldset class="swatches"><legend>Warna aksen</legend>
          <div>${tintChoices
            .map(
              ([
                hex,
                label,
              ]) => `<label title="${label}"><input type="radio" aria-label="${label}" name="tint" value="${hex}" ${hex ? '' : 'checked'}>
            <span style="--ink-chip:${hex || 'var(--group-ink)'}"></span></label>`,
            )
            .join('')}</div>
          <small id="tintLabel">Otomatis</small>
        </fieldset>
      </section>
      <section role="tabpanel" id="sayings" aria-labelledby="tab-sayings" hidden>
        <div id="quoteChoices"></div><div id="quoteType"></div>
        <label>Tulis sendiri<textarea name="quote" rows="2" maxlength="72" autocomplete="off"></textarea></label>
      </section>
    </form></div></div>`
  const form = $('#passEditor'),
    el = form.elements,
    canvas = $('#proof'),
    state = $('#artState')
  const openTab = wireStudioTabs($('.editTabs'))
  const openPhoto = wireStudioTabs($('.photoTabs'))
  const face = {
    zone: $('#faceZone'),
    box: portraitFrame,
    x: el.panX,
    y: el.panY,
    zoom: el.zoom,
    fit: el.fitPhoto,
  }
  const stage = {
    zone: $('#stageZone'),
    box: stageFrame,
    x: el.wallX,
    y: el.horizon,
    zoom: el.wallZoom,
    fit: el.fitGroup,
  }
  let loadId = 0,
    pictureId = 0
  let frame = 0
  const levels = $$('input[type=range]', form)
  function refreshLevels() {
    for (const input of levels) {
      const layer = input === face.zoom ? face : input === stage.zoom ? stage : null
      const value = layer?.fit.checked && layer.image ? fitZoom(layer.box, layer.image) : +input.value
      const percent = Math.round(value) + '%'
      const readout = input.previousElementSibling
      if (readout.textContent !== percent) {
        readout.textContent = percent
        input.setAttribute('aria-valuetext', percent)
      }
      input.style.setProperty('--fill', ((value - input.min) / (input.max - input.min)) * 100 + '%')
    }
  }
  function renderProof() {
    frame = 0
    if (!canvas.isConnected) return
    refreshLevels()
    drawPass(canvas, Object.fromEntries(new FormData(form)), face.image, stage.image)
  }
  function paint() {
    if (!frame) frame = requestAnimationFrame(renderProof)
  }
  bindPhotoGestures($('.passSurface'), [face, stage], paint)
  keepProofVisible(form)
  $('#pickPortrait').onclick = $('#changePortrait').onclick = () => el.portrait.click()
  form.addEventListener(
    'invalid',
    (event) => {
      if ($('#identity').contains(event.target)) openTab($('#tab-identity'))
    },
    true,
  )
  $('#faceZone').onpointerdown = (event) => {
    if (event.isPrimary) openPhoto($('#tab-portraitTools'))
  }
  $('#stageZone').onpointerdown = (event) => {
    if (event.isPrimary) openPhoto($('#tab-stageTools'))
  }
  $('#resetPhotos').onclick = () => {
    face.reset(face.image)
    stage.reset(stage.image)
  }
  function ready(note = '') {
    if (!form.isConnected) return
    state.textContent = note
    $('#pickPortrait').hidden = !!face.image
    $('#changePortrait').textContent = face.image ? 'Ganti foto' : 'Pilih foto'
    for (const b of $$('#exports button')) b.disabled = !stage.image
    paint()
  }
  async function loadBand() {
    const token = ++loadId,
      band = group(el.band.value)
    const lines = cardQuotes[band.name]
    const shouldPlay = read('autoMusic', true) && (!player || !player.paused || needsGesture)
    startMusic(band, shouldPlay)
    form.style.setProperty('--group-ink', inks[band.name] || '#a6deff')
    const choices = $('#quoteChoices')
    choices.innerHTML = lines
      .map(
        ([line], i) => `<button type="button" lang="en" translate="no" data-line="${i}">
      <span>${esc(line)}</span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m3 12 6 6L21 5"/></svg></button>`,
      )
      .join('')
    const buttons = $$('button', choices)
    function chooseLine(index) {
      const [line, url] = lines[index]
      el.quote.value = line
      $('#quoteType').innerHTML = external(
        url,
        'Sumber kutipan · ' + new URL(url).hostname.replace(/^www\./, ''),
      )
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === index))
      paint()
    }
    choices.onclick = (event) => {
      const button = event.target.closest('[data-line]')
      if (button) chooseLine(+button.dataset.line)
    }
    el.quote.oninput = () => {
      $('#quoteType').textContent = 'Kalimat sendiri'
      for (const b of buttons) b.setAttribute('aria-pressed', 'false')
    }
    chooseLine(0)
    $('#groupPhoto').src = band.img
    $('#groupPhoto').hidden = false
    el.bias.value = read('bias' + band.name, '')
    el.wallpaper.value = ''
    syncUpload(el.wallpaper)
    $('#biasChoices').innerHTML = opts(members(band).map((m) => m.name))
    $('#photoCredit').innerHTML = external(
      'https://www.deezer.com/artist/' + band.deezer,
      'Foto grup · Deezer',
    )
    stage.image?.close?.()
    stage.reset(null)
    ready('Memuat foto grup…')
    for (const size of ['1200x1200', '500x500']) {
      try {
        const image = new Image()
        image.crossOrigin = 'anonymous'
        image.src = band.img.replace('500x500', size)
        await Promise.race([image.decode(), new Promise((_, reject) => setTimeout(reject, 9000))])
        if (token !== loadId || !form.isConnected) return
        stage.reset(image)
        ready()
        return
      } catch {
        if (token !== loadId || !form.isConnected) return
      }
    }
    ready('Foto grup gagal dimuat. Gunakan foto latarmu sendiri.')
  }
  form.oninput = (ev) => {
    if (ev.target.name === 'tint')
      $('#tintLabel').textContent = tintChoices.find(([value]) => value === el.tint.value)[1]
    el.zoom.disabled = !face.image || el.fitPhoto.checked
    el.wallZoom.disabled = !stage.image || el.fitGroup.checked
    if (ev.target.type !== 'file' && ev.target !== el.band) paint()
  }
  el.band.onchange = loadBand
  for (const input of [el.portrait, el.wallpaper])
    input.onchange = async () => {
      const file = input.files[0]
      if (!file) return
      const isPhoto = input === el.portrait,
        token = isPhoto ? ++pictureId : ++loadId
      try {
        if (file.size > 20000000 || !/^image\/(jpeg|png|webp)$/.test(file.type)) throw Error()
        const result = await createImageBitmap(file, { imageOrientation: 'from-image' })
        if (!form.isConnected || token !== (isPhoto ? pictureId : loadId)) {
          result.close()
          return
        }
        if (isPhoto) {
          face.image?.close()
          face.reset(result)
        } else {
          stage.image?.close?.()
          stage.reset(result)
          $('#photoCredit').textContent = 'Latar pribadi'
        }
        ready()
      } catch {
        if (token !== (isPhoto ? pictureId : loadId)) return
        input.value = ''
        syncUpload(input)
        ready('Pilih JPG, PNG, atau WebP di bawah 20 MB.')
      }
    }
  $('#exports').onclick = async (ev) => {
    const type = ev.target.closest('[data-format]')?.dataset.format
    if (!type || !form.reportValidity() || !stage.image) return
    if (!face.image) {
      openTab($('#tab-identity'))
      el.portrait.focus()
      return ready('Pilih foto kamu dulu.')
    }
    await document.fonts.ready
    renderProof()
    if (type === 'print') return window.print()
    const data =
      type === 'pdf' ? await passPdf(canvas) : await new Promise((resolve) => canvas.toBlob(resolve))
    if (data) download(data, 'ksyncode-' + el.band.value + '.' + type)
  }
  document.fonts.load('600 194px "Card Serif"').then(paint, paint)
  face.reset(null)
  loadBand()
}
