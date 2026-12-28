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
  field(label, name, v, `type="range" min="${min}" max="${max}"`)
function drawPass(canvas, f, portrait, background) {
  const c = canvas.getContext('2d'),
    g = group(f.band),
    accent = f.tint || inks[g.name] || '#a6deff',
    black = '#0e0e13'
  const sans = 'bold @px Arial, "Malgun Gothic", sans-serif'
  const condensed = '@px Poster, Impact, sans-serif'
  function rect(color, x, y, w, h) {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  function text(label, x, y, w, size, font = sans, color = black, align = 'left') {
    c.fillStyle = color
    c.textAlign = align
    c.font = font.replace('@', size)
    const width = c.measureText(label).width
    if (width > w) c.font = font.replace('@', Math.floor((size * w) / width))
    c.fillText(label, x, y, w)
  }
  function crop(pic, x, y, w, h, px, py, scale = 100, fit = false) {
    if (fit) {
      const factor = Math.min(w / pic.width, h / pic.height)
      const dw = pic.width * factor,
        dh = pic.height * factor
      c.drawImage(pic, x + ((w - dw) * px) / 100, y + ((h - dh) * py) / 100, dw, dh)
      return
    }
    const ratio = (Math.max(w / pic.width, h / pic.height) * scale) / 100
    const sw = w / ratio,
      sh = h / ratio
    c.drawImage(pic, ((pic.width - sw) * px) / 100, ((pic.height - sh) * py) / 100, sw, sh, x, y, w, h)
  }
  function star(x, y, r, ink) {
    c.save()
    c.translate(x, y)
    c.beginPath()
    for (let i = 0; i < 16; i++) {
      const radius = i % 2 ? r * 0.42 : r,
        angle = (i * Math.PI) / 8
      c.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius)
    }
    c.closePath()
    c.fillStyle = ink
    c.fill()
    c.restore()
  }
  // The same foil, portrait aperture and safe area are used by the screen, PDF and print paths.
  const foil = c.createLinearGradient(0, 0, 1830, 1390)
  ;[accent, '#f8f4ff', accent, '#eaf8ff', accent, '#fff7eb', accent].forEach((v, i) =>
    foil.addColorStop(i / 6, v),
  )
  rect(foil, 0, 0, 2022, 1275)
  star(121, 104, 65, black)
  text('ksyncode', 207, 135, 396, 85)
  text((g.fandom || g.name).toUpperCase() + '  /  FAN CLUB', 670, 130, 907, 67)
  rect(black, 1618, 62, 3, 80)
  text('FAN MADE', 1952, 96, 280, 42, sans, black, 'right')
  text('MEMBER CARD', 1952, 142, 280, 34, sans, black, 'right')
  rect(black, 61, 196, 524, 1017)
  if (portrait) crop(portrait, 61, 196, 524, 681, +f.panX, +f.panY, +f.zoom, f.fitPhoto)
  else {
    rect('#24232b', 61, 196, 524, 681)
    c.save()
    c.beginPath()
    c.arc(323, 455, 102, 0, Math.PI * 2)
    c.moveTo(116, 760)
    c.bezierCurveTo(116, 534, 530, 534, 530, 760)
    c.lineWidth = 5
    c.strokeStyle = accent
    c.stroke()
    c.restore()
    text('YOUR PHOTO', 323, 823, 445, 44, sans, accent, 'center')
  }
  text('BIAS', 98, 947, 440, 35, sans, accent)
  text(f.bias.trim() || 'All members', 97, 1016, 448, 62, sans, '#fff')
  rect('#ffffff47', 98, 1055, 447, 2)
  text('FAN SINCE', 98, 1150, 265, 39, sans, accent)
  text(f.year || '∞', 546, 1156, 162, 58, sans, '#fff', 'right')
  const x = 611,
    w = 1350
  rect(black, x, 196, w, 1017)
  if (background)
    crop(background, x, 196, w, f.fitGroup ? 595 : 795, +f.wallX, +f.horizon, +f.wallZoom, f.fitGroup)
  const shade = c.createLinearGradient(0, 655, 0, 991)
  shade.addColorStop(0, '#0e0e1300')
  shade.addColorStop(0.65, '#0e0e13b0')
  shade.addColorStop(1, black)
  rect(shade, x, 655, w, 337)
  // The band name sits on a solid ink strip even on light artist photos.
  const band = g.name.toUpperCase()
  c.font = '91px Poster'
  const tab = Math.min(960, Math.ceil(c.measureText(band).width) + 72)
  rect(accent, x, 796, tab, 104)
  text(band, x + 33, 877, tab - 66, 91, condensed)
  text(f.display.trim() || 'Your name', x + 42, 1044, w - 95, 135, sans, '#fff')
  if (!f.quote.trim()) return
  const line = '“' + f.quote.trim() + '”',
    quoteFont = 'italic @px Georgia, serif',
    safeWidth = w - 95
  c.font = quoteFont.replace('@', 63)
  if (c.measureText(line).width <= safeWidth) {
    text(line, x + 45, 1151, safeWidth, 63, quoteFont, accent)
    return
  }
  // Balance a long excerpt across two lines, keeping whole words when possible.
  const words = line.split(/\s+/)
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
  const size = Math.min(56, Math.floor((63 * safeWidth) / widest))
  lines.forEach((line, i) => text(line, x + 45, 1115 + i * 64, safeWidth, size, quoteFont, accent))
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
pages.card = () => {
  const g = group(arg) || group(likes[0]) || groups[0],
    p = read('passport', {})
  main.innerHTML = `<div class="wrap studioWrap">
   <div class="bar"><h1>Fan Card</h1><a class="under" href="#journal">Paspor fandom</a></div>
   <div class="studio">
    <section class="proof">
      <canvas id="proof" width="2022" height="1275" role="img" aria-label="Pratinjau Fan Card"></canvas>
      <div id="artState" role="status"></div>
      <div class="printTools">
        <div class="inline" id="exports">
          <button class="pill" type="button" data-format="pdf"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15v5h16v-5M12 3v13m-6-6 6 6 6-6"/></svg>Unduh PDF</button>
          <button class="under" type="button" data-format="png">Unduh PNG</button>
          <button class="under" type="button" data-format="print">Cetak</button>
        </div>
        <small>85,60 × 53,98 mm · 2022 × 1275 px</small>
        <p>Cetak pada skala 100% atau pilih ukuran asli. Matikan opsi sesuaikan halaman.</p>
      </div>
    </section>
    <form id="passEditor">
      <div class="bandChooser"><img width="64" height="64" id="groupPhoto" src="${esc(g.img)}" alt="">
        ${selectBox('Grup di latar', 'band', groups.map((x) => x.name).sort(), g.name)}
      </div>
      ${field('Nama di kartu', 'display', p.alias || '', 'required maxlength="30" autocomplete="off"')}
      <div class="formgrid">
        <label>Bias<input name="bias" list="biasChoices" maxlength="18"><datalist id="biasChoices"></datalist></label>
        ${field('Jadi fans sejak', 'year', p.start?.slice(0, 4) || today().slice(0, 4), 'type="number" min="1900" max="' + today().slice(0, 4) + '"')}
      </div>
      ${uploadField('Foto kamu', 'portrait')}
      <small>Foto diproses di perangkatmu dan hilang saat kamu keluar dari editor.</small>
      ${detail(
        'Atur foto dan latar',
        `<div class="formgrid adjustment">
        <label><input type="checkbox" name="fitPhoto">Foto utuh</label>
        <label><input type="checkbox" name="fitGroup">Latar utuh</label>
        ${cropSlider('Perbesar foto', 'zoom', 100, 100, 300)}
        ${cropSlider('Perbesar latar', 'wallZoom', 100, 100, 240)}
        ${cropSlider('Kiri dan kanan', 'panX')}
        ${cropSlider('Geser latar', 'wallX')}
        ${cropSlider('Atas dan bawah', 'panY')}
        ${cropSlider('Posisi latar', 'horizon')}
        ${uploadField('Ganti foto latar', 'wallpaper')}
        ${selectBox('Warna aksen', 'tint', [
          ['', 'Otomatis'],
          ['#ffd1e4', 'Rose'],
          ['#99f3e0', 'Mint'],
          ['#cdc0ff', 'Lilac'],
          ['#f9ff88', 'Lime'],
          ['#ffffff', 'White'],
        ])}
        <div id="photoCredit"></div></div>`,
      )}
      <fieldset class="sayings"><legend>Pilih kutipan</legend>
        <div id="quoteChoices"></div><div id="quoteType"></div>
        ${field('Tulis sendiri', 'quote', '', 'maxlength="72" autocomplete="off"')}
      </fieldset>
      <button id="viewProof" class="submit" type="button">Lihat kartu</button>
    </form></div></div>`
  const form = $('#passEditor'),
    el = form.elements,
    canvas = $('#proof'),
    state = $('#artState')
  let portrait,
    background,
    loadId = 0,
    pictureId = 0
  let frame = 0
  function renderProof() {
    frame = 0
    if (canvas.isConnected) drawPass(canvas, Object.fromEntries(new FormData(form)), portrait, background)
  }
  function paint() {
    if (!frame) frame = requestAnimationFrame(renderProof)
  }
  $('#viewProof').onclick = () => {
    canvas.tabIndex = -1
    canvas.focus({ preventScroll: true })
    canvas.scrollIntoView({ block: 'start', behavior: 'instant' })
  }
  function ready(note = '') {
    if (!form.isConnected) return
    state.textContent = note
    for (const b of $$('#exports button')) b.disabled = !background
    paint()
  }
  async function loadBand() {
    const token = ++loadId,
      band = group(el.band.value)
    const lines = cardQuotes[band.name]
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
    el.wallZoom.value = 100
    el.wallX.value = 50
    el.bias.value = read('bias' + band.name, '')
    el.wallpaper.value = ''
    syncUpload(el.wallpaper)
    el.horizon.value = 50
    $('#biasChoices').innerHTML = opts(members(band).map((m) => m.name))
    $('#photoCredit').innerHTML = external(
      'https://www.deezer.com/artist/' + band.deezer,
      'Foto grup · Deezer',
    )
    background?.close?.()
    background = null
    ready('Memuat foto grup…')
    for (const size of ['1200x1200', '500x500']) {
      try {
        const image = new Image()
        image.crossOrigin = 'anonymous'
        image.src = band.img.replace('500x500', size)
        await Promise.race([image.decode(), new Promise((_, reject) => setTimeout(reject, 9000))])
        if (token !== loadId || !form.isConnected) return
        background = image
        ready()
        return
      } catch {
        if (token !== loadId || !form.isConnected) return
      }
    }
    ready('Foto grup gagal dimuat. Gunakan foto latarmu sendiri.')
  }
  form.oninput = (ev) => {
    el.zoom.disabled = el.fitPhoto.checked
    el.wallZoom.disabled = el.fitGroup.checked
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
          portrait?.close()
          portrait = result
        } else {
          background?.close?.()
          background = result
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
    if (!type || !form.reportValidity() || !background) return
    if (!portrait) {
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
  document.fonts.load('160px Poster').then(paint)
  loadBand()
}
