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
const editions = {
  vinyl: [
    { x: 100, y: 158, w: 614, h: 614, round: true },
    { x: 903, y: 0, w: 1119, h: 758, clearHeight: 554 },
  ],
  film: [
    { x: 1392, y: 99, w: 586, h: 637 },
    { x: 44, y: 99, w: 1310, h: 637, horizon: 36 },
  ],
  cinema: [
    { x: 0, y: 0, w: 702, h: 966, clearHeight: 766 },
    { x: 702, y: 0, w: 1320, h: 907, clearHeight: 678 },
  ],
  encore: [
    { x: 109, y: 170, w: 516, h: 695, tilt: -5 },
    { x: 664, y: 0, w: 1150, h: 765, clearHeight: 567 },
  ],
}

function coverScale(box, image) {
  return Math.max(box.w / image.width, box.h / image.height)
}
function fitZoom(box, image) {
  return (
    (100 *
      (box.round
        ? box.w / Math.hypot(image.width, image.height)
        : Math.min(box.w / image.width, (box.clearHeight || box.h) / image.height))) /
    coverScale(box, image)
  )
}
function photoPlacement(box, image, px, py, zoom) {
  // A rectangle fits an inscribed circle only when its diagonal is centered.
  if (box.round && zoom <= fitZoom(box, image) + 0.0001) px = py = 50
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
// The two photos overlap at the shoulder. Feather the moving edges of the
// actual image, including the letterboxing of a portrait or a very wide shot.
const photoLayer = document.createElement('canvas')
photoLayer.width = 2022
photoLayer.height = 1275
function drawPass(canvas, f, portrait, background) {
  const [portraitFrame, stageFrame] = editions[f.edition]
  const c = canvas.getContext('2d')
  const g = group(f.band)
  const accent = f.tint || inks[g.name] || '#a6deff'
  const pearl = f.finish === 'pearl'
  const base = pearl ? '#f6f1e9' : '#0b0d13'
  const mainInk = pearl ? '#161519' : '#fffaf2'
  const accentInk = pearl ? '#413b44' : accent
  const sans = '600 @px Arial, "Malgun Gothic", sans-serif'
  const roman = '600 @px "Card Serif", Georgia, "Malgun Gothic", serif'
  const poster = '400 @px Poster, sans-serif'
  const club = (g.fandom || 'Fan club').toUpperCase()
  const bill = '400 @px Tour, "Malgun Gothic", sans-serif'
  const signature = '400 @px "Fan Ink", "Malgun Gothic", cursive'
  function gradient(x1, y1, x2, y2, stops) {
    const paint = c.createLinearGradient(x1, y1, x2, y2)
    for (const [t, color] of stops) paint.addColorStop(t, color)
    return paint
  }
  function rect(color, x = 0, y = 0, w = 2022, h = 1275) {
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
  function expose(pic, box, px, py, zoom, fit) {
    const { x, y, w, h } = photoPlacement(box, pic, px, py, fit ? fitZoom(box, pic) : zoom)
    const layer = photoLayer.getContext('2d')
    layer.clearRect(0, 0, 2022, 1275)
    layer.drawImage(pic, x, y, w, h)
    layer.save()
    layer.globalCompositeOperation = 'destination-in'
    function mask(x1, y1, x2, y2) {
      layer.fillStyle = gradient(x1, y1, x2, y2, [
        [0, '#0000'],
        [1, '#000'],
      ])
      layer.fillRect(0, 0, 2022, 1275)
    }
    const left = Math.max(box.x, x)
    const right = Math.min(box.x + box.w, x + w)
    if (left > 1) mask(left, 0, left + Math.min(w / 5, f.edition === 'encore' ? 50 : 96), 0)
    if (right < 2021 && right !== 1814) mask(right, 0, right - Math.min(w / 3, 232), 0)
    if (y > 1) mask(0, y, 0, y + Math.min(h / 4, 118))
    const bottom = Math.min(y + h, box.h)
    mask(0, bottom, 0, bottom - Math.min(h / 3, 210))
    layer.restore()
    c.drawImage(photoLayer, 0, 0)
  }
  function cropPhoto(image, box, px, py, scale, fit) {
    const { x, y, w, h } = box
    c.save()
    c.beginPath()
    if (box.round) c.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2)
    else c.rect(x, y, w, h)
    c.clip()
    rect('#18171c', x, y, w, h)
    if (image) {
      const p = photoPlacement(box, image, +px, +py, fit ? fitZoom(box, image) : +scale)
      c.drawImage(image, p.x, p.y, p.w, p.h)
      if (f.finish === 'silver') {
        c.globalCompositeOperation = 'color'
        rect('#777', x, y, w, h)
      }
    } else if (box === portraitFrame) {
      rect(
        gradient(x, y, x + w, y + h, [
          [0, accent + '4f'],
          [1, accent + '0c'],
        ]),
        x,
        y,
        w,
        h,
      )
      rect('#fff', x + w / 2 - 48, y + h / 2 - 42, 96, 5)
      rect('#fff', x + w / 2 - 2.5, y + h / 2 - 88, 5, 96)
      text('Add photo', x + w / 2, y + h / 2 + 93, w - 42, 58, sans, '#fff', 'center')
    }
    c.restore()
  }
  function printPortrait() {
    cropPhoto(portrait, portraitFrame, f.panX, f.panY, f.zoom, f.fitPhoto)
  }
  rect(base)
  if (f.edition === 'film') {
    // Two frames from the same roll. Each date belongs to the image directly above it.
    const stock = pearl ? '#fff7e8' : f.finish === 'silver' ? '#dedede' : accent
    const ink = '#141317'
    rect(stock)
    rect('#130f10', 0, 0, 2022, 839)
    const sprockets = new Path2D()
    for (let i = 0; i < 23; i++) {
      const x = 41 + i * 86
      if (i < 10 || i > 12) sprockets.roundRect(x, 29, 48, 39, 8)
      if (i < 2 || (i > 6 && i < 15) || i > 19) sprockets.roundRect(x, 767, 48, 39, 8)
    }
    c.fillStyle = stock
    c.fill(sprockets)
    cropPhoto(background, stageFrame, f.wallX, f.horizon, f.wallZoom, f.fitGroup)
    printPortrait()
    const code = '600 @px "Courier New",monospace'
    text('DEBUT  ' + g.debut.replaceAll('-', '.'), 409, 803, 403, 43, code, stock, 'center', 2)
    text('FAN SINCE  ' + (f.year || '∞'), 1527, 803, 397, 43, code, stock, 'center', 2)
    text(g.name.toUpperCase(), 62, 1045, 860, 177, bill, ink, 'left', -1)
    text(f.display.trim() || 'Your name', 1954, 1037, 895, 152, roman, ink, 'right')
    rect(ink, 70, 1096, 1884, 3)
    text(club, 72, 1206, 488, 68, poster, ink, 'left', 4)
    caption(985, 1199, 787, 'center', ink)
    text('BIAS', 1432, 1196, 115, 40, sans, ink, 'left', 2)
    text(f.bias.trim() || 'All members', 1956, 1199, 379, 59, sans, ink, 'right')
    // The brand appears on the film edge, outside either photograph.
    text('ksyncode', 1011, 64, 216, 43, sans, stock, 'center', -1)
    return
  }
  if (background) {
    // A low-resolution exposure extends the colours between frames without
    // filtering the portrait, including on browsers without Canvas filters.
    const glow = photoLayer.getContext('2d')
    glow.drawImage(background, 0, 0, 12, 8)
    c.save()
    c.globalAlpha = pearl ? 0.68 : 0.54
    c.drawImage(photoLayer, 1, 1, 10, 6, 0, 0, 2022, 1275)
    c.restore()
    expose(background, stageFrame, +f.wallX, +f.horizon, +f.wallZoom, f.fitGroup)
  }
  if (f.edition === 'vinyl') {
    rect(
      gradient(0, 345, 0, 819, [
        [0, base + '00'],
        [0.53, base + 'ad'],
        [1, base],
      ]),
    )
    rect(
      gradient(0, 0, 962, 40, [
        [0, accent + 'dd'],
        [0.72, accent + '70'],
        [1, accent + '00'],
      ]),
    )
    if (f.finish === 'silver') {
      c.save()
      c.globalCompositeOperation = 'color'
      rect('#777')
      c.restore()
    }
    // The grooves surround the label. The glints on the vinyl stay outside the face.
    const x = portraitFrame.x + portraitFrame.w / 2,
      y = portraitFrame.y + portraitFrame.h / 2
    const label = f.finish === 'silver' ? '#d8d8d6' : accent
    c.save()
    c.translate(x, y)
    function circle(r, fill) {
      c.beginPath()
      c.arc(0, 0, r, 0, Math.PI * 2)
      c.fillStyle = fill
      c.fill()
    }
    c.shadowBlur = 32
    c.shadowOffsetY = 23
    c.shadowColor = '#0007'
    circle(498, '#070709')
    c.shadowColor = 'transparent'
    const sheen = c.createConicGradient(-0.2, 0, 0)
    for (const start of [0, 0.5]) {
      for (const [i, paint] of [
        [0, '#141418'],
        [0.065, '#29292b'],
        [0.091, '#666367'],
        [0.13, '#232326'],
        [0.23, '#09090d'],
        [0.35, '#2e2d30'],
        [0.365, '#605e63'],
        [0.4, '#202123'],
        [0.48, '#101014'],
      ]) {
        sheen.addColorStop(start + i, paint)
      }
    }
    sheen.addColorStop(1, '#141418')
    circle(493, sheen)
    for (let i = 0; i < 12; i++) {
      c.beginPath()
      c.arc(0, 0, 395 + i * 8.5, 0, Math.PI * 2)
      c.strokeStyle = i % 4 ? '#09090c9e' : '#e3e1ea52'
      c.lineWidth = i % 4 ? 2 : 2.6
      c.stroke()
    }
    circle(389, '#101014')
    circle(383, label)
    circle(314, '#0c0d11')
    function inscription(line, angle, flip) {
      const chars = Array.from(line)
      const size = Math.min(48, 780 / chars.length)
      c.font = sans.replace('@', size)
      c.textAlign = 'center'
      c.fillStyle = '#121019'
      const steps = chars.map((char) => (c.measureText(char).width + 8) / 349)
      let a = angle - (flip * steps.reduce((a, b) => a + b, 0)) / 2
      chars.forEach((char, index) => {
        c.save()
        c.rotate(a + (flip * steps[index]) / 2)
        c.translate(0, -349)
        if (flip < 0) c.rotate(Math.PI)
        c.fillText(char, 0, 16)
        c.restore()
        a += flip * steps[index]
      })
    }
    inscription(club, 0, 1)
    inscription('FAN SINCE  ' + (f.year || '∞'), Math.PI, -1)
    c.restore()
    printPortrait()
    text(g.name.toUpperCase(), 1926, 751, 931, 202, bill, mainInk, 'right')
    text('BIAS', 1030, 881, 142, 43, sans, accentInk, 'left', 3)
    text(f.bias.trim() || 'All members', 1930, 887, 690, 83, sans, mainInk, 'right')
    rect(mainInk + '69', 1017, 945, 913, 2)
    text('ksyncode', 1928, 1216, 207, 43, sans, mainInk, 'right', -1)
    if (!pearl)
      rect(
        gradient(0, 829, 0, 1200, [
          [0, base + '00'],
          [1, base + 'd8'],
        ]),
        0,
        829,
        975,
        446,
      )
    text(f.display.trim() || 'Your name', 462, 1160, 792, 149, signature, mainInk, 'center')
    caption(1926, 1083, 916, 'right')
    return
  }
  if (f.edition === 'encore') {
    const black = '#13131a'
    // Matte film under the instant print. The gradient stays behind the type.
    rect(
      gradient(0, 321, 0, 884, [
        [0, base + '00'],
        [0.41, base + '83'],
        [0.8, base + 'fc'],
        [1, base],
      ]),
    )
    rect(
      gradient(0, 0, 770, 220, [
        [0, accent + 'a8'],
        [0.5, accent + '53'],
        [1, accent + '00'],
      ]),
    )
    if (f.finish === 'silver') {
      c.save()
      c.globalCompositeOperation = 'color'
      rect('#888')
      c.restore()
    }
    const seam = 1814
    // Iridescent ticket stock and perforation. The date printed here is the group's debut.
    c.save()
    c.beginPath()
    c.rect(seam, 0, 208, 1275)
    c.clip()
    c.translate(1918, 0)
    c.rotate(Math.PI / 2)
    rect(
      gradient(0, 0, 1275, 205, [
        [0, '#edfafa'],
        [0.08, accent],
        [0.32, accent],
        [0.43, '#ffeee1'],
        [0.5, '#d9fcff'],
        [0.61, accent],
        [0.92, accent],
        [1, '#fff4de'],
      ]),
      0,
      -104,
      1275,
      208,
    )
    c.strokeStyle = '#fff6'
    c.lineWidth = 1.4
    for (let i = -43; i < 115; i++) {
      c.beginPath()
      c.moveTo(0, i * 7)
      c.bezierCurveTo(460, -380 + i * 3, 870, 400 - i * 4, 1275, -200 + i * 6)
      c.stroke()
    }
    const clubWidth = text(club, 67, 56, 524, 133, bill, black, 'left', 3)
    text('DEBUT', 794, -20, 350, 39, sans, black, 'left', 7)
    text(g.debut.replaceAll('-', '.'), 790, 57, 410, 73, poster, black, 'left', 6)
    c.restore()
    drawSouvenir(c, g.name, 1918, (861 + clubWidth) / 2, black)
    for (let i = 0; i < 33; i++) rect(black, seam, 34 + i * 37, 7, 21)
    for (const y of [0, 1275]) {
      c.fillStyle = base
      c.beginPath()
      c.arc(seam, y, 36, 0, 2 * Math.PI)
      c.fill()
    }
    // The photograph and its handwritten caption are one tilted piece of paper.
    const { x, y, w, h, tilt } = portraitFrame
    c.save()
    c.translate(x + w / 2, y + h / 2)
    c.rotate((tilt * Math.PI) / 180)
    c.translate(-x - w / 2, -y - h / 2)
    c.shadowBlur = 26
    c.shadowColor = '#03040b66'
    c.shadowOffsetX = 8
    c.shadowOffsetY = 14
    rect('#fcf8ec', x - 27, y - 27, w + 54, h + 198)
    c.shadowColor = 'transparent'
    printPortrait()
    const fan = f.display.trim() || 'Your name'
    c.font = signature.replace('@', 61)
    if (c.measureText(fan).width > w - 25) {
      const chars = Array.from(fan)
      let split = Math.ceil(chars.length / 2)
      for (let i = 0; i < chars.length / 4; i++) {
        if (chars[split + i] === ' ') {
          split += i
          break
        }
        if (chars[split - i] === ' ') {
          split -= i
          break
        }
      }
      const parts = [chars.slice(0, split).join('').trim(), chars.slice(split).join('').trim()]
      const size = Math.min(61, (61 * (w - 28)) / Math.max(...parts.map((s) => c.measureText(s).width)))
      parts.forEach((part, i) =>
        text(part, x + w / 2 - 5, y + h + 68 + i * 62, w - 26, size, signature, black, 'center'),
      )
    } else text(fan, x + w / 2 - 5, y + h + 112, w - 35, 112, signature, black, 'center')
    // Tear both ends of the strip of tape and allow the photo to show through.
    c.translate(339, 146)
    c.rotate(0.165)
    c.globalAlpha = 0.81
    c.fillStyle = gradient(-138, 0, 140, 30, [
      [0, accent],
      [0.44, '#fffeed'],
      [1, accent],
    ])
    c.beginPath()
    c.moveTo(-146, -44)
    for (let i = 0; i <= 12; i++) c.lineTo(141 + (i % 2) * 8, -44 + i * 7)
    for (let i = 0; i <= 12; i++) c.lineTo(-141 - (i % 2) * 7, 40 - i * 7)
    c.fill()
    c.restore()
    const name = g.name.toUpperCase()
    const width = text(name, 725, 797, 1010, 232, bill, mainInk, 'left', -2)
    if (width < 510 && g.ko) text(g.ko, 765 + width, 789, 948 - width, 67, sans, accentInk, 'left', 5)
    caption(728, 950, 1008, 'left')
    rect(mainInk + '77', 79, 1079, 1655, 2)
    text('ksyncode', 87, 1192, 211, 43, sans, mainInk, 'left', -1)
    text('BIAS', 715, 1195, 126, 41, sans, accentInk, 'left', 3)
    text(f.bias.trim() || 'All members', 866, 1198, 417, 69, sans)
    text('SINCE', 1364, 1195, 174, 41, sans, accentInk, 'left', 3)
    text(f.year || '∞', 1739, 1198, 193, 70, sans, mainInk, 'right')
    return
  }
  if (portrait) expose(portrait, portraitFrame, +f.panX, +f.panY, +f.zoom, f.fitPhoto)
  else {
    const start = 94,
      width = 481
    c.strokeStyle = mainInk + '9e'
    c.lineWidth = 4
    for (const [x, y, i, j] of [
      [start, 110, 1, 1],
      [start + width, 110, -1, 1],
      [start, 682, 1, -1],
      [start + width, 682, -1, -1],
    ]) {
      c.beginPath()
      c.moveTo(x + i * 60, y)
      c.lineTo(x, y)
      c.lineTo(x, y + j * 60)
      c.stroke()
    }
    rect(mainInk, start + width / 2 - 46, 340, 92, 5)
    rect(mainInk, start + width / 2 - 2.5, 297, 5, 92)
    text('Add photo', start + width / 2, 484, width, 58, sans, mainInk, 'center')
  }
  rect(
    gradient(0, 440, 0, 1010, [
      [0, base + '00'],
      [0.35, base + '65'],
      [0.69, base + 'ea'],
      [1, base],
    ]),
  )
  // A single tint crosses the seam and the end credits.
  const light = c.createRadialGradient(561, 570, 0, 561, 570, 800)
  light.addColorStop(0, accent + '44')
  light.addColorStop(1, accent + '00')
  rect(light)
  if (f.finish === 'silver') {
    c.save()
    c.globalCompositeOperation = 'color'
    rect('#a8a8a8')
    c.globalCompositeOperation = 'soft-light'
    rect(
      gradient(0, 40, 0, 920, [
        [0, '#fbfaf2'],
        [0.55, '#596279'],
        [1, '#252531'],
      ]),
    )
    c.restore()
  }
  text(club, 85, 851, 700, 50, sans, accentInk, 'left', 6)
  text(f.display.trim() || 'Your name', 76, 1015, 1150, 177, roman)
  text(g.name.toUpperCase(), 1936, 864, 1002, 232, poster, mainInk, 'right', 2)
  text('BIAS', 85, 1177, 139, 40, sans, accentInk, 'left', 4)
  text(f.bias.trim() || 'All members', 244, 1179, 748, 64, sans)
  text('FAN SINCE', 1046, 1177, 300, 40, sans, accentInk, 'left', 4)
  text(f.year || '∞', 1360, 1179, 211, 64, sans)
  text('ksyncode', 1936, 1176, 254, 48, sans, mainInk, 'right', -1)
  caption(1936, 998, 680, 'right')
  function caption(x, y, safeWidth, align, color = mainInk) {
    const quote = f.quote.trim().replace(/\s+/g, ' ')
    const line = quote ? '“' + quote + '”' : g.ko || g.name
    const font = 'italic @px Georgia, "Malgun Gothic", serif'
    c.font = font.replace('@', 65)
    if (c.measureText(line).width <= safeWidth) {
      text(line, x, y, safeWidth, 65, font, color, align)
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
    const size = Math.min(58, Math.floor((65 * safeWidth) / widest))
    lines.forEach((s, i) => text(s, x, y - 38 + i * 66, safeWidth, size, font, color, align))
  }
}
// Small hand-drawn motifs for the detachable end of a souvenir ticket.
function drawSouvenir(c, band, x, y, ink) {
  const heart = 'M-4 44C-94 -19 -28 -85 1 -21C43 -89 88 -21 -6 51L-18 62'
  const gem =
    'M-59 -16L-32 -44L31 -44L58 -16L0 50Z M-59 -16H58M-34 -40L-20 -15L1 -41L21 -15L33 -40M-20 -15L0 50L21 -15'
  const butterfly =
    'M0 -2C-60 -93 -83 -42 -37 2C-69 20 -29 80 0 11C29 80 69 20 37 2C83 -42 60 -93 0 -2ZM0 15V-13L-11 -30M0 -13L11 -30'
  const orbit = 'M39 -17A43 43 0 1 1 17 -39M-41 2C-110 87 97 -1 44 -40L30 -32'
  const compass =
    'M2 -57L14 -12L52 -2L13 11L-4 57L-15 13L-52 3L-14 -11ZM-39 -14Q-31 -31 -13 -36M14 38Q34 29 38 13'
  const motifs = {
    SEVENTEEN: gem,
    TREASURE: gem,
    SHINee: gem,
    aespa: butterfly,
    ILLIT: butterfly,
    'LE SSERAFIM': butterfly,
    'Stray Kids': compass,
    ATEEZ: compass,
    NMIXX: compass,
    TXT: compass,
    EXO: orbit,
    IVE: orbit,
    '&TEAM': orbit,
    RIIZE: orbit,
  }
  c.save()
  c.translate(x, y)
  c.rotate(-0.24)
  c.lineWidth = 6
  c.lineCap = c.lineJoin = 'round'
  c.strokeStyle = ink
  c.stroke(new Path2D(motifs[band] || heart))
  c.restore()
}
// Track contacts in print coordinates. The first finger selects a frame, even when
// the second finger lands on the other photo. Rebase whenever a finger lifts.
function bindPhotoGestures(surface, layers, paint) {
  const points = new Map()
  let active, start
  function rawPoint(event) {
    const r = surface.getBoundingClientRect()
    if (surface.classList.contains('turned') && matchMedia('(orientation: portrait)').matches)
      return {
        x: ((event.clientY - r.top) * 2022) / r.height,
        y: ((r.right - event.clientX) * 1275) / r.width,
      }
    return { x: ((event.clientX - r.left) * 2022) / r.width, y: ((event.clientY - r.top) * 1275) / r.height }
  }
  function point(event) {
    const p = rawPoint(event)
    if (!active.box.tilt) return p
    const { x, y, w, h, tilt } = active.box
    const angle = (-tilt * Math.PI) / 180,
      dx = p.x - x - w / 2,
      dy = p.y - y - h / 2
    return {
      x: x + w / 2 + dx * Math.cos(angle) - dy * Math.sin(angle),
      y: y + h / 2 + dx * Math.sin(angle) + dy * Math.cos(angle),
    }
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
    if (box.round && fit.checked && !start.distance) return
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
    const { zone } = layer
    layer.reframe = (box) => {
      if (+layer.y.value === (layer.box.horizon ?? 50)) layer.y.value = box.horizon ?? 50
      layer.box = box
      Object.assign(zone.style, {
        borderRadius: box.round ? '50%' : '0',
        transform: 'rotate(' + (box.tilt || 0) + 'deg)',
        left: (box.x / 2022) * 100 + '%',
        top: (box.y / 1275) * 100 + '%',
        width: (box.w / 2022) * 100 + '%',
        height: (box.h / 1275) * 100 + '%',
      })
      layer.zoom.min = layer.image ? Math.ceil(fitZoom(box, layer.image)) : 100
    }
    layer.reframe(layer.box)
    layer.reset = (image) => {
      if (active === layer) {
        points.clear()
        active = null
        surface.classList.remove('dragging')
      }
      layer.image = image
      layer.zone.classList.toggle('movable', !!image)
      layer.zoom.min = image ? Math.ceil(fitZoom(layer.box, image)) : 100
      layer.zoom.value = 100
      layer.x.value = 50
      layer.y.value = layer.box.horizon ?? 50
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
        <button class="icon" id="enlargePass" type="button" aria-haspopup="dialog" aria-label="Lihat layar penuh">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/></svg>
        </button>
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
          <legend>Desain kartu</legend>
          <div class="editions">
            <label><input type="radio" name="edition" value="encore" checked><span lang="en" translate="no">
              <svg viewBox="0 0 32 22" aria-hidden="true"><rect x="1" y="1" width="30" height="20" rx="2"/><path d="M24 2v18M5 6l8-1 1 11-8 1zM17 14h4m-4 3h4"/></svg>Encore</span></label>
            <label><input type="radio" name="edition" value="cinema"><span lang="en" translate="no">
              <svg viewBox="0 0 32 22" aria-hidden="true"><rect x="1" y="1" width="30" height="20" rx="2"/><path d="M1 5h30M1 17h30M1 13l8-5 7 6 6-4 9 6"/></svg>Cinema</span></label>
            <label><input type="radio" name="edition" value="vinyl"><span lang="en" translate="no">
              <svg viewBox="0 0 32 22" aria-hidden="true"><rect x="1" y="1" width="30" height="20" rx="2"/><circle cx="11" cy="11" r="8"/><circle cx="11" cy="11" r="3"/><path d="M21 12h7m-7 4h5"/></svg>Vinyl</span></label>
            <label><input type="radio" name="edition" value="film"><span lang="en" translate="no">
              <svg viewBox="0 0 32 22" aria-hidden="true"><rect x="1" y="1" width="30" height="20" rx="2"/><path d="M3 5h26M3 14h26M21 5v9M4 18h11"/></svg>35 mm</span></label>
          </div>
        </fieldset>
        <fieldset class="finishes">
          <legend>Warna cetak</legend>
          <div>
            <label><input type="radio" name="finish" value="noir" checked><span lang="fr" translate="no">Noir</span></label>
            <label><input type="radio" name="finish" value="silver"><span lang="en" translate="no">Silver</span></label>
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
    box: editions.encore[0],
    x: el.panX,
    y: el.panY,
    zoom: el.zoom,
    fit: el.fitPhoto,
  }
  const stage = {
    zone: $('#stageZone'),
    box: editions.encore[1],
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
    el.panX.disabled = el.panY.disabled = !face.image || (face.box.round && el.fitPhoto.checked)
    refreshLevels()
    drawPass(canvas, Object.fromEntries(new FormData(form)), face.image, stage.image)
  }
  function paint() {
    if (!frame) frame = requestAnimationFrame(renderProof)
  }
  bindPhotoGestures($('.passSurface'), [face, stage], paint)
  keepProofVisible(form)
  $('#enlargePass').onclick = () => {
    const surface = canvas.parentElement
    const home = surface.parentElement
    dialog.classList.add('screening')
    dialog.setAttribute('aria-label', translate('Pratinjau Fan Card'))
    modal(`<canvas width="32" height="20" aria-hidden="true"></canvas>
       <button id="turnPass" type="button" aria-pressed="false">
         <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 0 1 15.7-6L21 9m0-5v5h-5M21 12a9 9 0 0 1-15.7 6L3 15m0 5v-5h5"/></svg>
         Putar tampilan
       </button>`)
    const turn = $('#turnPass')
    turn.onclick = () => turn.setAttribute('aria-pressed', surface.classList.toggle('turned'))
    const glow = $('article canvas', dialog)
    glow.getContext('2d').drawImage(canvas, 0, 0, glow.width, glow.height)
    $('article', dialog).append(surface)
    // Keep the exact same canvas, crop controls and pointer capture targets.
    function restore() {
      surface.classList.remove('turned')
      home.prepend(surface)
      dialog.classList.remove('screening')
      dialog.removeAttribute('aria-label')
      glow.remove()
      turn.remove()
      window.removeEventListener('beforeprint', restoreForPrint)
    }
    function restoreForPrint() {
      dialog.close()
      dialog.removeEventListener('close', restore)
      restore()
    }
    window.addEventListener('beforeprint', restoreForPrint)
    dialog.addEventListener('close', restore, { once: true })
  }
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
    const shouldPlay =
      read('autoMusic', true) && (!player || !player.paused || !!player.error || needsGesture)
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
      const [line, url, category] = lines[index]
      el.quote.value = line
      $('#quoteType').innerHTML = external(
        url,
        category + ' · ' + new URL(url).hostname.replace(/^www\./, ''),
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
    if (ev.target.name === 'edition') {
      const [faceBox, stageBox] = editions[el.edition.value]
      face.reframe(faceBox)
      stage.reframe(stageBox)
    }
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
  Promise.all([
    document.fonts.load('600 177px "Card Serif"'),
    document.fonts.load('232px Poster'),
    document.fonts.load('190px Tour'),
    document.fonts.load('122px "Fan Ink"'),
  ]).then(paint, paint)
  face.reset(null)
  loadBand()
}
