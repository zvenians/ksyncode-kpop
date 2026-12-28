'use strict'
// Short spoken greetings only. Fan-written lines below are labelled separately in the editor.
const greetings = {
  BTS: 'Bang! Tan!',
  TWICE: 'One in a million!',
  SEVENTEEN: 'Say the name!',
  ITZY: 'All in us!',
  'Red Velvet': 'Happiness!',
  'Stray Kids': 'Step out!',
  EXO: 'We are one!',
  IVE: 'Dive into IVE!',
  ENHYPEN: 'Connect!',
  TXT: 'One dream!',
  ATEEZ: '8 makes 1 team!',
  CRAVITY: 'Get closer!',
  'NCT 127': 'To the world, here is NCT!',
  'NCT DREAM': 'To the world, here is NCT!',
  'NCT WISH': 'To the world, here is NCT!',
  ZEROBASEONE: 'D-1, be the one!',
  BOYNEXTDOOR: 'Who’s there?',
  MAMAMOO: 'I say Mama, Mamamoo!',
}
const memberQuotes = {
  BTS: [
    'We purple you.',
    'V',
    'https://www.soompi.com/article/1269035wpp/kim-joon-ho-shares-sweet-text-messages-exchanged-btss-v-2-days-1-night',
  ],
  BLACKPINK: [
    'I’m Jisoo, I’m okay.',
    'Jisoo',
    'https://kmagazine.mx/k-pop/frases-que-blackpink-si-dijo-divertidas-iconic-lines/',
  ],
}
const fanLines = {
  BLACKPINK: 'Four girls. A whole sky of pink lights.',
  aespa: 'Meet me in Kwangya.',
  'LE SSERAFIM': 'Fearless looks good on us.',
  NMIXX: 'Found my answer in the mix.',
  '&TEAM': 'Same moon, same team.',
  'ALLDAY PROJECT': 'Been here since day one.',
  BABYMONSTER: 'Tiny voice? Never heard of her.',
  BIGBANG: 'Look for my yellow crown.',
  CORTIS: 'See you outside the lines.',
  Hearts2Hearts: 'From my heart to yours.',
  ILLIT: 'A little bit of glitter goes everywhere.',
  JO1: 'One stage, a stadium full of JAM.',
  KATSEYE: 'All eyes on six.',
  'KISS OF LIFE': 'Kissy on the guest list.',
  MAMAMOO: 'Radish in hand. Ready to sing.',
  MEOVV: 'Five lives on one stage.',
  'MONSTA X': 'Monbebe, save me a seat.',
  P1Harmony: 'My favorite I.D. is P1ece.',
  RIIZE: 'Growing up with BRIIZE.',
  SHINee: 'Pearl aqua all the way home.',
  STAYC: 'Found my people in the crowd.',
  'THE BOYZ': 'The B is for backstage dreams.',
  TREASURE: 'Found my treasure in the front row.',
  TWS: 'First song, friends for life.',
  'Xdinary Heroes': 'A Villain in the pit.',
  'i-dle': 'Meet me in Neverland.',
  izna: 'Now feels like our moment.',
  oftheblue: 'Blue looks good on this crowd.',
  xikers: 'On the road with roadY.',
}
const inks = {
  BTS: '#c8a0ff',
  BLACKPINK: '#ff9bc7',
  TWICE: '#ffae8f',
  SEVENTEEN: '#ffbdcd',
  SHINee: '#6ee9de',
  BIGBANG: '#ffd941',
  aespa: '#adbeff',
  ENHYPEN: '#ff807c',
  'NCT DREAM': '#ccff33',
  'NCT 127': '#ccff33',
  'NCT WISH': '#ccff33',
}
const cropSlider = (label, name, v = 50, min = 0, max = 100) =>
  field(label, name, v, `type="range" min="${min}" max="${max}"`)
function drawPass(canvas, f, portrait, background) {
  const c = canvas.getContext('2d'),
    g = group(f.band),
    ink = f.tint || inks[g.name] || '#9de5fe'
  function fill(color, x, y, w, h) {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  function text(s, x, y, w, size, font = 'bold @px Arial', color = '#fff') {
    c.fillStyle = color
    c.font = font.replace('@', size)
    const width = c.measureText(s).width
    if (width > w) c.font = font.replace('@', Math.floor((size * w) / width))
    c.fillText(s, x, y, w)
  }
  function crop(pic, x, y, w, h, px, py, scale = 100) {
    const ratio = (Math.max(w / pic.width, h / pic.height) * scale) / 100
    const sw = w / ratio,
      sh = h / ratio
    c.drawImage(pic, ((pic.width - sw) * px) / 100, ((pic.height - sh) * py) / 100, sw, sh, x, y, w, h)
  }
  fill('#0a0a10', 0, 0, 2022, 1275)
  if (background) crop(background, 624, 0, 1398, 880, 50, +f.horizon)
  const shade = c.createLinearGradient(0, 455, 0, 882)
  shade.addColorStop(0, '#0a0a1000')
  shade.addColorStop(1, '#0a0a10')
  fill(shade, 535, 455, 1487, 445)
  const edge = c.createLinearGradient(624, 0, 744, 0)
  edge.addColorStop(0, '#0a0a10')
  edge.addColorStop(1, '#0a0a1000')
  fill(edge, 535, 0, 273, 880)
  c.save()
  c.translate(116, 112)
  c.fillStyle = ink
  for (let i = 0; i < 4; i++) {
    c.fillRect(-10, -54, 20, 108)
    c.rotate(Math.PI / 4)
  }
  c.restore()
  text('ksyncode', 199, 140, 338, 72)
  fill(ink, 79, 225, 525, 679)
  if (portrait) crop(portrait, 87, 233, 509, 663, +f.panX, +f.panY, +f.zoom)
  else {
    fill('#201e29', 87, 233, 509, 663)
    text('YOUR', 140, 546, 427, 162, '@px Poster', ink)
    text('PHOTO', 140, 688, 427, 162, '@px Poster', ink)
  }
  text('STAN SINCE   /   ' + (f.year || 'ALWAYS'), 82, 990, 530, 39, 'bold @px monospace', ink)
  text('BIAS   /   ' + (f.bias.trim() || 'ALL MEMBERS'), 82, 1065, 530, 40)
  text(g.name.toUpperCase(), 682, 803, 1265, 175, '@px Poster', ink)
  text(f.display.trim() || 'Your name', 677, 971, 1250, 145)
  text(f.quote.trim(), 686, 1068, 1240, 58, '@px Arial')
  fill(ink, 0, 1138, 2022, 137)
  text((g.fandom || g.name).toUpperCase() + '   /   FAN CLUB', 80, 1227, 922, 62, 'bold @px Arial', '#0a0a10')
  text('FAN MADE     •     NO ENTRY ACCESS', 1115, 1224, 822, 45, 'bold @px monospace', '#0a0a10')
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
  main.innerHTML = inner('Fan Card', '<a class="under" href="#journal">Paspor fandom</a>')
  $('#content').innerHTML = `<div class="studio">
 <section class="proof"><canvas id="proof" width="2022" height="1275" role="img" aria-label="Pratinjau Fan Card"></canvas>
 <div id="artState" role="status"></div>
 <div class="inline" id="exports"><button class="pill" type="button" data-format="pdf">Unduh PDF</button><button class="under" type="button" data-format="png">Unduh PNG</button><button class="under" type="button" data-format="print">Cetak</button></div>
 <small>85,60 × 53,98 mm · 2022 × 1275 px</small>
 <p>Cetak pada skala 100% atau pilih ukuran asli. Matikan opsi sesuaikan halaman.</p>
 </section>
 <form id="passEditor">
 ${selectBox('Grup di latar', 'band', groups.map((x) => x.name).sort(), g.name)}
 ${field('Nama di kartu', 'display', p.alias || '', 'required maxlength="30" autocomplete="off"')}
 <div class="formgrid"><label>Bias<input name="bias" list="biasChoices" maxlength="18"><datalist id="biasChoices"></datalist></label>
 ${field('Jadi fans sejak', 'year', p.start?.slice(0, 4) || today().slice(0, 4), 'type="number" min="1900" max="' + today().slice(0, 4) + '"')}</div>
 <label>Foto kamu<input type="file" accept="image/jpeg,image/png,image/webp" name="portrait"></label>
 <small>Foto diproses di perangkatmu dan hilang saat kamu keluar dari editor.</small>
 ${detail(
   'Atur foto dan latar',
   cropSlider('Perbesar foto', 'zoom', 100, 100, 300) +
     cropSlider('Kiri dan kanan', 'panX') +
     cropSlider('Atas dan bawah', 'panY') +
     cropSlider('Posisi latar', 'horizon', 40) +
     '<label>Ganti foto latar<input type="file" name="wallpaper" accept="image/jpeg,image/png,image/webp"></label>' +
     selectBox('Warna aksen', 'tint', [
       ['', 'Otomatis'],
       ['#ffd1e4', 'Rose'],
       ['#99f3e0', 'Mint'],
       ['#cdc0ff', 'Lilac'],
       ['#f9ff88', 'Lime'],
       ['#ffffff', 'White'],
     ]),
 )}
 <div id="quoteChoices" class="inline"></div>
 ${field('Kalimat di kartu', 'quote', '', 'maxlength="52"')}<small id="quoteType"></small>
 <div id="photoCredit"></div>
 </form></div>`
  const form = $('#passEditor'),
    el = form.elements,
    canvas = $('#proof'),
    state = $('#artState')
  let portrait,
    background,
    loadId = 0,
    pictureId = 0
  const paint = () => drawPass(canvas, Object.fromEntries(new FormData(form)), portrait, background)
  function ready(note = '') {
    state.textContent = note
    for (const b of $$('#exports button')) b.disabled = !background
    paint()
  }
  async function loadBand() {
    const token = ++loadId,
      band = group(el.band.value)
    const member = memberQuotes[band.name]
    const lines = [
      member && [member[0], member[1], external(member[2], member[1] + ' · ' + band.name)],
      greetings[band.name] && [greetings[band.name], 'Sapaan grup', 'Sapaan grup. Boleh diganti.'],
      [
        fanLines[band.name] || 'Save me a seat, ' + (band.fandom || band.name) + '!',
        'Slogan fans',
        'Slogan buatan fans. Boleh diganti.',
      ],
    ].filter(Boolean)
    const choices = $('#quoteChoices')
    choices.innerHTML =
      lines.length > 1
        ? lines
            .map((line, i) => `<button type="button" class="under" data-line="${i}">${esc(line[1])}</button>`)
            .join('')
        : ''
    function chooseLine(index) {
      el.quote.value = lines[index][0]
      $('#quoteType').innerHTML = lines[index][2]
      for (const b of $$('button', choices)) b.setAttribute('aria-pressed', Number(b.dataset.line) === index)
      paint()
    }
    choices.onclick = (event) => {
      if (event.target.dataset.line) chooseLine(Number(event.target.dataset.line))
    }
    el.quote.oninput = () => {
      $('#quoteType').textContent = 'Kalimat sendiri'
      for (const b of $$('button', choices)) b.setAttribute('aria-pressed', 'false')
    }
    chooseLine(0)
    el.bias.value = read('bias' + band.name, '')
    el.wallpaper.value = ''
    el.horizon.value = 50
    $('#biasChoices').innerHTML = opts(members(band).map((m) => m.name))
    $('#photoCredit').innerHTML = external(
      'https://www.deezer.com/artist/' + band.deezer,
      'Foto grup · Deezer',
    )
    background = null
    ready('Memuat foto grup…')
    for (const size of ['1200x1200', '500x500']) {
      try {
        const image = new Image()
        image.crossOrigin = 'anonymous'
        image.src = band.img.replace('500x500', size)
        await Promise.race([image.decode(), new Promise((_, reject) => setTimeout(reject, 9000))])
        if (token !== loadId) return
        background = image
        ready()
        return
      } catch {
        if (token !== loadId) return
      }
    }
    ready('Foto grup gagal dimuat. Gunakan foto latarmu sendiri.')
  }
  form.oninput = (ev) => {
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
        if (token !== (isPhoto ? pictureId : loadId)) {
          result.close()
          return
        }
        if (isPhoto) {
          portrait?.close()
          portrait = result
        } else {
          background = result
          $('#photoCredit').textContent = 'Latar pribadi'
        }
        ready()
      } catch {
        input.value = ''
        ready('Pilih JPG, PNG, atau WebP di bawah 20 MB.')
      }
    }
  $('#exports').onclick = async (ev) => {
    const type = ev.target.dataset.format
    if (!type || !form.reportValidity() || !background) return
    if (!portrait) {
      el.portrait.focus()
      return ready('Pilih foto kamu dulu.')
    }
    await document.fonts.ready
    paint()
    if (type === 'print') return window.print()
    const data =
      type === 'pdf' ? await passPdf(canvas) : await new Promise((resolve) => canvas.toBlob(resolve))
    if (data) download(data, 'ksyncode-' + el.band.value + '.' + type)
  }
  document.fonts.load('160px Poster').then(paint)
  loadBand()
}
