'use strict'
const $ = (s, root = document) => root.querySelector(s),
  $$ = (s, root = document) => [...root.querySelectorAll(s)]
const main = $('main'),
  dialog = $('dialog'),
  cover = originalCover,
  enc = encodeURIComponent
const esc = (v) =>
  String(v ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
const external = (u, label, cls = 'under') =>
  /^https:\/\/[^\s]+$/i.test(u)
    ? `<a class="${cls}" target="_blank" rel="noopener noreferrer" href="${esc(u)}">${esc(label)}</a>`
    : ''
const img = (url, alt = '', cls = 'thumb') =>
  /^https:\/\//.test(url) || /^\/[\w]+\.webp$/.test(url)
    ? `<img class="${cls}" loading="lazy" width="160" height="160" src="${esc(url)}" alt="${esc(alt)}">`
    : ''
const read = (key, def = []) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? def
  } catch {
    return def
  }
}
function put(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    toast('Penyimpanan browser penuh. Kosongkan ruang untuk menyimpan.')
    return false
  }
}
const actions = {},
  pages = {},
  feeds = {},
  busy = {},
  handlers = {}
let groups = [],
  page = '',
  arg = '',
  region = '',
  query = '',
  limit = 25,
  rows = [],
  timer,
  slideNo = 0,
  visit = read('visit', 0)
let likes = read('likes'),
  saved = read('saved'),
  zone = read('zone', 'WITA')
const zones = { WIB: 7, WITA: 8, WIT: 9, KST: 9 },
  day = 86400000
const iso = (t) => new Date(t).toISOString().slice(0, 10)
const today = () => iso(Date.now() + zones[zone] * 3600000)
const dateText = (v, style = 'medium') =>
  isFinite(Date.parse(v))
    ? new Date(v.length === 10 ? v + 'T12:00' : v).toLocaleDateString(locale, { dateStyle: style })
    : 'Tanggal belum tersedia'
const num = (n) => Number(n).toLocaleString(locale, { maximumFractionDigits: 2 })
const money = (n) => 'Rp' + num(Math.round(n))
const match = (x, q) => String(x).toLowerCase().includes(String(q).trim().toLowerCase())
const group = (n) => groups.find((x) => x.name === n || x.full === n)
const eventText = (e, k) => ((language === 'ko' && e?.[k + '_ko']) || e?.[k] || '').replaceAll(' — ', ' · ')
const members = (g) => g.members.filter((m) => !m.past)
const artistURL = (n) => '#artist/' + enc(n)
const empty = (t) => `<p class="empty">${t}</p>`
const btn = (label, action, value = '', cls = 'under') =>
  `<button type="button" data-do="${action}" data-v="${esc(value)}" class="${cls}">${esc(label)}</button>`
const opts = (items, v) =>
  items
    .map((x) => {
      const [id, label] = Array.isArray(x) ? x : [x, x]
      return `<option value="${esc(id)}" ${String(id) === String(v) ? 'selected' : ''}>${esc(label)}</option>`
    })
    .join('')
const field = (label, name, v = '', extra = '') =>
  `<label>${label}<input name="${name}" value="${esc(v)}" ${extra}></label>`
const selectBox = (label, name, items, v) =>
  `<label class="picker">${label}<select name="${name}">${opts(items, v)}</select><span class="picked" aria-hidden="true"></span></label>`
function uploadField(label, name, accept = 'image/jpeg,image/png,image/webp') {
  return `<label class="filePick full">${label}<input type="file" name="${name}" id="${name}" accept="${accept}">
    <span class="filePrompt" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 14v6h16v-6M12 16V3M6 9l6-6 6 6"/></svg><span>${accept.startsWith('audio') ? 'Pilih file audio' : 'Pilih foto'}</span></span></label>`
}
// Keep the native system picker and mirror its selection in a wrapping line on small screens.
function syncPicker(select) {
  const view = select.nextElementSibling
  if (!view?.matches('.picked')) return
  const label = select.selectedOptions[0]?.dataset.caption || select.selectedOptions[0]?.textContent || ''
  if (view.textContent !== label) view.textContent = label
}
function syncUpload(input) {
  const name = input.nextElementSibling.querySelector('span')
  name.translate = !input.files.length
  name.textContent =
    input.files[0]?.name || (input.accept.startsWith('audio') ? 'Pilih file audio' : 'Pilih foto')
}
document.addEventListener(
  'change',
  ({ target }) => {
    if (target.matches('select')) syncPicker(target)
    if (target.matches('.filePick input')) syncUpload(target)
  },
  true,
)
new MutationObserver((records) => {
  const selects = new Set()
  for (const record of records) {
    if (record.target.nodeName === 'OPTION') selects.add(record.target.parentElement)
    for (const element of record.addedNodes) {
      if (element.nodeType !== 1 || !element.isConnected) continue
      if (element.matches('.picker')) selects.add(element.querySelector('select'))
      for (const select of element.querySelectorAll('.picker select')) selects.add(select)
    }
  }
  for (const select of selects) if (select) syncPicker(select)
}).observe(document.body, { childList: true, subtree: true })
const heading = (t, href = '', cta = 'Lihat semua') =>
  `<div class="bar"><h2>${esc(t)}</h2>${href ? `<a class="under" href="${href}">${cta}</a>` : ''}</div>`
const inner = (t, extra = '') =>
  `<div class="wrap"><div class="headline"><h1>${esc(t)}</h1>${extra}</div><div id="content"></div></div>`
const detail = (t, body) => `<details><summary>${esc(t)}</summary>${body}</details>`
const titleMap = {
  home: 'Fan Zone',
  agenda: 'Jadwal',
  artists: 'Direktori artis',
  artist: 'Profil artis',
  news: 'Berita',
  charts: 'Chart',
  fans: 'Fan Space',
  mine: 'My Universe',
  concert: 'Konser',
  trip: 'Rencana konser',
  binder: 'Koleksi',
  journal: 'Paspor fandom',
  play: 'Permainan',
  radar: 'Radar & voting',
  shared: 'Binder bersama',
}
titleMap.card = 'Fan Card'
const clubnav = () =>
  `<div class="tabs">${['mine', 'radar', 'fans', 'journal', 'card', 'play'].map((p) => `<a class="${p === page ? 'selected' : ''}" href="#${p}">${titleMap[p]}</a>`).join('')}</div>`
function toast(t) {
  const target = dialog.open ? $('#feedback') : $('#toast')
  if (!target) return
  target.textContent = t
  clearTimeout(timer)
  timer = setTimeout(() => (target.textContent = ''), 3500)
}
function modal(html) {
  $('article').innerHTML = html + '<p id="feedback" role="status"></p>'
  dialog.showModal()
  dialog.scrollTop = 0
}
function toggle(key, id) {
  const a = read(key)
  const out = a.includes(id) ? a.filter((x) => x !== id) : [id, ...a]
  put(key, out)
  return out
}
function download(blob, file) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = file
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 3000)
}
async function shareLink(url) {
  try {
    await navigator.clipboard.writeText(url)
    toast('Tautan disalin')
  } catch {
    modal(field('Salin tautan', 'copy', url, 'readonly'))
  }
}
function mediaDB(key, blob) {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('ksyncode', 1)
    req.onupgradeneeded = () => req.result.createObjectStore('files')
    req.onerror = () => reject(req.error)
    req.onsuccess = () => {
      const db = req.result,
        tx = db.transaction('files', blob === undefined ? 'readonly' : 'readwrite'),
        store = tx.objectStore('files')
      const r = blob === undefined ? store.get(key) : blob === null ? store.delete(key) : store.put(blob, key)
      tx.oncomplete = () => {
        db.close()
        resolve(r.result)
      }
      tx.onabort = () => {
        db.close()
        reject(tx.error)
      }
    }
  })
}
async function api(path) {
  const response = await fetch('/api/' + path, { signal: AbortSignal.timeout(19500) })
  if (!response.ok) throw Error('HTTP ' + response.status)
  return response.json()
}
function fetchFeed(k, force = false) {
  if (busy[k]) return busy[k]
  if (!force && feeds[k] && Date.now() - feeds[k].at < (k === 'fans' ? 60000 : 1800000))
    return Promise.resolve(feeds[k])
  busy[k] = api('feed?kind=' + k)
    .then((f) => {
      feeds[k] = { ...f, at: Date.now() }
      if (['agenda', 'news', 'kr', 'id'].includes(k))
        try {
          localStorage.setItem('cache' + k, JSON.stringify(f))
        } catch {}
      return feeds[k]
    })
    .catch(
      () =>
        (feeds[k] = {
          ...(feeds[k] || read('cache' + k, { data: [] })),
          failed: true,
          at: Date.now() - 1795000,
        }),
    )
    .finally(() => delete busy[k])
  return busy[k]
}
const list = (k) => feeds[k]?.data || []
function status(k) {
  const f = feeds[k]
  if (!f) return '<p role="status">Memuat data…</p>'
  return `<div class="status">${f.failed ? 'Pembaruan gagal. ' + btn('Coba lagi', 'retry', k) + ' ' : ''}${f.updated ? esc(f.source) + ' · ' + new Date(f.updated).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' }) : ''}</div>`
}
const types = {
  tour: 'Konser',
  ticketing: 'Tiket',
  musicshow: 'Music show',
  birthday: 'Hari spesial',
  awards: 'Penghargaan',
  release: 'Rilis',
  comeback: 'Comeback',
  festival: 'Festival',
  other: 'Lainnya',
  premiere: 'Premiere',
}
function events() {
  const all = list('agenda').map((e) => ({ ...e, rawDate: e.date }))
  for (const g of groups) {
    for (const x of [
      ...g.members.filter((m) => m.birth),
      ...(/-/.test(g.debut) ? [{ name: 'Debut', birth: g.debut.slice(5).replace('-', '') }] : []),
    ]) {
      const md = '-' + x.birth.slice(0, 2) + '-' + x.birth.slice(2)
      let d = today().slice(0, 4) + md
      if (d < today()) d = Number(d.slice(0, 4)) + 1 + md
      all.push({
        id: g.name + x.name + d,
        title: x.name === 'Debut' ? 'Anniversary ' + g.name : 'Ulang tahun ' + x.name + ' · ' + g.name,
        date: d,
        type: 'birthday',
        artist_slug: { name: g.name },
        source: g.official || x.url || g.wiki,
        local: true,
      })
    }
  }
  for (const e of all)
    if (/^\d\d:\d\d/.test(e.time_kst)) {
      const t = Date.parse(e.date + 'T' + e.time_kst.slice(0, 5) + ':00+09:00')
      if (isFinite(t)) {
        e.utc = new Date(t).toISOString()
        const time = new Date(t + zones[zone] * 36e5).toISOString()
        e.date = time.slice(0, 10)
        e.clock = time.slice(11, 16) + ' ' + zone
      }
    }
  return all.sort((a, b) => (a.date + (a.clock || '')).localeCompare(b.date + (b.clock || '')))
}
const upcoming = (e) =>
  (e.end_date || e.date) >= today() && (!e.utc || Date.parse(e.utc) > Date.now() || e.end_date >= today())
const belongs = (x, n) =>
  x.artist_slug?.name === n ||
  x.artist === n ||
  x.artistName === n ||
  new RegExp('(^|[^\\p{L}\\d])' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=$|[^\\p{L}\\d])', 'iu').test(
    x.title || '',
  )
const isConcert = (e) => ['tour', 'festival'].includes(e.type)
const heartIcon =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3 12C-3 4 7-1 12 6 17-1 27 4 21 12Z"/></svg>'
const key = (x) => x.url || x.id || x.title + (x.utc || x.date)
function heart(x) {
  const yes = saved.some((y) => key(y) === key(x))
  return `<button class="icon heart" data-do="save" data-v="${rows.push(x) - 1}" aria-pressed="${yes}" aria-label="${yes ? 'Hapus dari simpanan' : 'Simpan'}">${heartIcon}</button>`
}
function countdown(t) {
  const m = Math.ceil((Date.parse(t) - Date.now()) / 60000)
  return m > 0
    ? (m >= 1440 ? Math.floor(m / 1440) + ' hari ' : '') +
        Math.floor((m % 1440) / 60) +
        ' jam ' +
        (m % 60) +
        ' menit lagi'
    : ''
}
function calendar(e) {
  const format = (d) => new Date(d).toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'
  const range = e.utc
    ? format(e.utc) + '/' + format(Date.parse(e.utc) + 36e5)
    : e.date.replaceAll('-', '') + '/' + iso(Date.parse(e.end_date || e.date) + day).replaceAll('-', '')
  return (
    'https://calendar.google.com/calendar/render?' +
    new URLSearchParams({
      action: 'TEMPLATE',
      dates: range,
      text: e.title,
      details: e.source || 'ksyncode',
      location: e.location || '',
    })
  )
}
function eventRow(e) {
  const d = new Date(e.date + 'T12:00'),
    id = rows.push(e) - 1
  const name = e.artist_slug?.name || groups.find((g) => belongs(e, g.name))?.name
  return `<div class="event row">
 <div class="date">${d.getDate()}<span>${d.toLocaleDateString(locale, { month: 'short' })}</span></div>
 ${page === 'concert' && group(name) ? img(group(name).img, name, 'showpic') : ''}
 <div class="grow"><small>${esc([types[e.type], d.getFullYear(), e.clock || (!e.local ? 'Jam menyusul' : ''), e.confirmed === false ? 'Tentatif' : ''].filter(Boolean).join(' · '))}</small>
 <button class="story" data-do="detail" data-v="${id}">${esc(eventText(e, 'title'))}</button>
 <small>${esc(eventText(e, 'location'))} ${e.end_date ? 'sampai ' + dateText(e.end_date) : ''}</small>
 ${e.utc ? `<time datetime="${esc(e.utc)}">${countdown(e.utc)}</time>` : ''}
 <div class="inline">${external(calendar(e), '+ Kalender')}${isConcert(e) ? `<a class="under" href="#trip/${enc(key(e))}">Hitung biaya</a>` : external(e.source, 'Sumber')}</div></div>${heart(e)}</div>`
}
function news() {
  return list('news').filter(
    (x) =>
      groups.some((g) => belongs(x, g.name)) ||
      /k-pop|comeback|mv\b|album|singer|idol|boy group|girl group|billboard|performances|gayo|music|agency|chart|debut/i.test(
        x.title,
      ),
  )
}
function story(x, i = 0) {
  const artist = groups.find((g) => belongs(x, g.name))
  const tour = artist && /tour|concert|fan meeting|festival/i.test(x.title)
  const links = tour ? events().filter((e) => upcoming(e) && isConcert(e) && belongs(e, artist.name)) : []
  const destination =
    links.find((e) => e.source === x.url) || links.find((e) => /jakarta/i.test(e.location)) || links[0]
  const planner = destination
    ? `<a class="under" href="#trip/${enc(key(destination))}">Hitung biaya · ${dateText(destination.date)} · ${esc(eventText(destination, 'location'))}</a>`
    : ''
  return `<div class="row report">${img(x.img || artist?.img, artist?.name || '', 'press')}<div class="grow"><small>${esc(x.user || x.tags?.[0] || new URL(x.url).hostname)} · ${dateText(x.date)}</small>${external(x.url, x.title, 'story')}${planner}</div>${heart(x)}</div>`
}
function song(x, i) {
  return `<div class="row">${i != null ? `<span class="rank">${String(i + 1).padStart(2, '0')}</span>` : ''}${img(x.artworkUrl100)}<div class="grow">${external(x.url, x.name, 'story')}<small>${esc(x.artistName)} ${esc(x.releaseDate?.slice(0, 10))}</small></div>${heart(x)}</div>`
}
function tabs(labels, active) {
  return `<div class="tabs">${labels.map((t) => btn(t, 'filter', t, t === active ? 'selected' : '')).join('')}</div>`
}
const searchField = (label) =>
  `<label class="searchbox">${label}<input type="search" id="query" value="${esc(query)}" autocomplete="off"></label>`
function renderIndex() {
  const config = {
    news: [['K-pop', 'Semua berita'], 'Cari berita'],
    charts: [['Korea', 'Indonesia'], 'Cari lagu atau artis'],
    artists: [['Semua', 'Diikuti'], 'Cari grup atau member'],
    agenda: [
      ['Mendatang', 'Comeback', 'Konser', 'Tiket', 'Indonesia', 'Music show', 'Hari spesial', 'Arsip'],
      'Cari acara atau kota',
    ],
    concert: [['Semua', 'Indonesia', 'Diikuti', 'Penjualan', 'Arsip'], 'Cari negara, kota, atau artis'],
  }
  const [filters, label] = config[page]
  region = region || filters[0]
  main.innerHTML = inner(
    titleMap[page],
    page === 'concert'
      ? '<a class="pill" href="#trip">Hitung biaya</a>'
      : page === 'agenda'
        ? selectBox('Zona waktu', 'zone', Object.keys(zones), zone)
        : '',
  )
  $('#content').innerHTML =
    `<div class="filterline">${tabs(filters, region)}${searchField(label)}</div>${page === 'concert' ? '<div id="plans"></div>' : ''}<div id="results"></div>`
  if (page === 'concert') $('#plans').innerHTML = planLinks()
  drawList()
}
function drawList() {
  rows = []
  let data,
    view,
    src = 'agenda',
    note = ''
  if (page === 'artists') {
    data = groups
      .filter(
        (g) =>
          (region !== 'Diikuti' || likes.includes(g.name)) &&
          match([g.name, g.full, g.fandom, g.ko, ...g.members.map((m) => m.name)].join(' '), query),
      )
      .sort((a, b) => a.name.localeCompare(b.name))
    view = artistLine
    src = null
  } else if (page === 'news') {
    src = 'news'
    data = (region === 'K-pop' ? news() : list('news')).filter((x) => match(x.title, query))
    view = story
  } else if (page === 'charts') {
    src = region === 'Korea' ? 'kr' : 'id'
    data = list(src).filter((x) => match(x.name + ' ' + x.artistName, query))
    view = (x) => song(x, list(src).indexOf(x))
    note = '<p>Apple Music · Paling sering diputar di negara ini, semua genre.</p>'
  } else {
    data = events().filter((e) => {
      if (page === 'concert' && !(region === 'Penjualan' ? e.type === 'ticketing' : isConcert(e)))
        return false
      if (
        !match([e.title, e.title_ko, e.location, e.location_ko, e.date, e.artist_slug?.name].join(' '), query)
      )
        return false
      if (region === 'Arsip') return !upcoming(e)
      if (!upcoming(e)) return false
      if (region === 'Indonesia')
        return /indonesia|jakarta|tangerang|surabaya|bali|bandung/i.test(e.title + e.location)
      if (region === 'Diikuti') return likes.some((n) => belongs(e, n))
      if (region === 'Konser') return isConcert(e)
      return (
        ['Mendatang', 'Semua', 'Penjualan'].includes(region) ||
        types[e.type] === region ||
        (region === 'Comeback' && e.type === 'release')
      )
    })
    if (region === 'Arsip') data.reverse()
    view = eventRow
    note = detail(
      'Bagaimana membaca jadwal?',
      `<p>Acara tanpa jam resmi mengikuti tanggal Korea. Salinan Google Calendar tidak mengikuti revisi. Cek kembali sumber sebelum memesan. ${external('https://www.kpopcal.com/data', 'K-Pop Calendar')} · ${external('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0')}</p>`,
    )
  }
  $('#results').innerHTML =
    note +
    (src ? status(src) : '') +
    `<div class="${page} list">${data.slice(0, limit).map(view).join('') || empty('Tidak ada hasil untuk pilihan ini. Coba filter lain atau hapus pencarian.')}</div>` +
    (data.length > limit ? btn('Lihat lagi', 'more', '', 'pill') : '')
}
const covers = [
  ['cover', 'Fan Zone', 'artists', 'Pilih bias kamu', 'Grup fiktif berlatar merah'],
  ['boys', 'Top Chart', 'charts', 'Cek peringkat', 'Grup fiktif berlatar biru'],
  ['stage', 'On Stage', 'concert', 'Cari konser', 'Lightstick di arena konser'],
  ['binder', 'Photocard', 'binder', 'Buka koleksi', 'Binder photocard merah'],
]
function slide(n) {
  slideNo = (slideNo + Number(n) + covers.length) % covers.length
  const [file, title, dest, label, alt] = covers[slideNo]
  const image = $('.hero img')
  image.src = '/' + file + '.webp'
  image.alt = alt
  $('.hero h1').textContent = title
  $('.caption a').href = '#' + dest
  $('.caption a').textContent = label
  $('.count').innerHTML = `0${slideNo + 1} <i style="--progress:${25 * (slideNo + 1)}%"></i> 04`
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
    image.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 350 })
}
function home() {
  if (!$('#cover')) main.innerHTML = cover
  slideNo = 0
  let start
  const hero = $('.hero')
  hero.addEventListener(
    'touchstart',
    (e) => {
      start = e.touches.length === 1 ? e.touches[0] : null
    },
    { passive: true },
  )
  hero.addEventListener(
    'touchend',
    (e) => {
      if (!start) return
      const dx = e.changedTouches[0].clientX - start.clientX,
        dy = e.changedTouches[0].clientY - start.clientY
      if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.6) slide(dx < 0 ? 1 : -1)
      start = null
    },
    { passive: true },
  )
  main.insertAdjacentHTML(
    'beforeend',
    `<div class="strip">${groups
      .slice(0, 12)
      .map((g) => `<a href="${artistURL(g.name)}">${esc(g.name)}</a>`)
      .join('')}</div>
 <div class="wrap" id="front"></div><section class="dark" id="top"></section>
 <a class="feature" href="#card">${img('/binder.webp', 'Binder merah', 'wide')}<span>Buat Fan Card ↗</span></a>`,
  )
  homeFeeds()
}
function homeFeeds() {
  rows = []
  const selected = likes.length > 0
  const schedule = events()
    .filter(upcoming)
    .filter((e) => !selected || likes.some((n) => belongs(e, n)))
  $('#front').innerHTML =
    `${selected ? `<div class="welcome"><a href="#mine">My Universe · ${likes.map(esc).join(', ')}</a><a href="#radar">Radar & voting</a></div>` : ''}
 <div class="columns"><section>${heading(selected ? 'Agenda bias' : 'Agenda terdekat', '#agenda')}${schedule.slice(0, 4).map(eventRow).join('') || empty('Belum ada jadwal terdekat.')}${status('agenda')}</section>
 <section>${heading('Kabar K-pop', '#news')}${news().slice(0, 5).map(story).join('')}${status('news')}</section></div>`
  $('#top').innerHTML =
    heading('Top 5 Korea', '#charts', 'Chart lengkap') +
    list('kr').slice(0, 5).map(song).join('') +
    status('kr')
}
function searchAll() {
  modal(
    '<h2>Pencarian</h2>' + searchField('Grup, member, kota, berita, atau lagu') + '<div id="found"></div>',
  )
  $('article input').value = ''
  $('article input').focus()
  findAll('')
  Promise.all(['agenda', 'news', 'kr', 'id'].map((k) => fetchFeed(k))).then(() => {
    if ($('#found')) findAll($('article input').value)
  })
}
function findAll(q) {
  const result = groups
    .filter((g) => match([g.name, g.full, g.ko, g.fandom, ...g.members.map((m) => m.name)].join(' '), q))
    .slice(0, 7)
    .map((g) => `<a class="row story" href="${artistURL(g.name)}">${esc(g.name)}</a>`)
  if (q.trim())
    result.push(
      ...events()
        .filter((e) => upcoming(e) && match(e.title + ' ' + e.location, q))
        .slice(0, 6)
        .map(eventRow),
      ...news()
        .filter((x) => match(x.title, q))
        .slice(0, 4)
        .map(story),
      ...['kr', 'id'].flatMap((k) =>
        list(k)
          .filter((x) => match(x.name + ' ' + x.artistName, q))
          .slice(0, 4)
          .map((x) => song(x)),
      ),
    )
  $('#found').innerHTML = result.join('') || empty('Belum ada hasil. Coba kata kunci lain.')
}
function help() {
  modal(`<h2>Panduan fans</h2><p>Ikuti grup lewat ikon hati. My Bias menyatukan kabar dan agenda. ${external('https://www.kpopcal.com/data', 'K-Pop Calendar')} menyediakan jadwal (adaptasi CC BY 4.0). Berita berasal dari Soompi atau Google News. Katalog dan foto artis dari Deezer, Apple, dan Wikipedia.</p>
 <p>Data diperiksa saat dibuka dan berkala selama tab aktif. Tanggal, tiket, dan tarif dapat berubah. Periksa penjual resmi.</p>
 <p>Preferensi, file pribadi, dan jurnal tersimpan di browser ini. Menghapus data situs menghapusnya. Forum GitHub bersifat publik. Tautan binder hanya memuat daftar yang Anda pilih untuk dibagikan.</p>${clubnav()}`)
}
Object.assign(actions, {
  search: searchAll,
  help,
  slide,
  close: () => dialog.close(),
  menu: () => $('.menu').setAttribute('aria-expanded', $('nav').classList.toggle('open')),
  more: () => {
    limit += 25
    drawList()
  },
  filter: (v) => {
    region = v
    limit = 25
    renderIndex()
  },
  retry: async (k) => {
    await fetchFeed(k, true)
    route(false)
  },
  detail: (v) => showEvent(rows[v]),
  save: (v, b) => {
    const x = rows[v],
      has = saved.some((y) => key(y) === key(x))
    saved = has ? saved.filter((y) => key(y) !== key(x)) : [x, ...saved]
    if (put('saved', saved)) toast(has ? 'Dihapus dari simpanan' : 'Tersimpan di My Bias')
    b.outerHTML = heart(x)
    if (page === 'mine' && !dialog.open) pages.mine()
  },
})
let revision = 0
async function route(reset = true) {
  const token = ++revision
  if (reset) {
    dialog.close()
    rows = []
    query = region = ''
    limit = 25
    stopMusic()
    const [path, id = ''] = location.hash.slice(1).split('/')
    page = Object.hasOwn(titleMap, path) ? path : 'home'
    try {
      arg = decodeURIComponent(id)
    } catch {
      arg = ''
    }
    $('nav').classList.remove('open')
    $('.menu').setAttribute('aria-expanded', 'false')
    $$('nav a').forEach((a) =>
      a.classList.toggle(
        'active',
        a.hash ===
          '#' +
            ({ artist: 'artists', trip: 'concert', play: 'fans', radar: 'fans', journal: 'fans' }[page] ||
              page),
      ),
    )
    document.body.dataset.page = page
    document.title = translate(titleMap[page]) + ' · ksyncode'
    resetPageScroll()
  }
  const feedsByPage = {
    home: ['agenda', 'news', 'kr'],
    artist: ['agenda', 'news', 'kr', 'id', 'history'],
    agenda: ['agenda'],
    news: ['news'],
    charts: ['kr', 'id'],
    mine: ['agenda', 'news', 'kr'],
    concert: ['agenda'],
    trip: ['agenda'],
    fans: ['fans'],
    radar: ['news', 'agenda'],
    play: ['fans'],
    binder: ['fans'],
  }
  const needed = feedsByPage[page] || []
  if (page === 'fans' && arg && !topics.includes(arg)) needed.push('agenda')
  if (page === 'home' && reset) home()
  else if (reset && needed.some((k) => !feeds[k]))
    main.innerHTML = inner(titleMap[page], '<p role="status">Memuat…</p>')
  if (page === 'artist' && reset) startMusic(group(arg) || groups[arg])
  await Promise.all(needed.map((k) => fetchFeed(k)))
  if (token !== revision) return
  if (page === 'home') homeFeeds()
  else if (pages[page]) await pages[page]()
  else renderIndex()
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-do]')
  if (e.target.closest('a[href^="#"]')) {
    dialog.close()
    $('nav').classList.remove('open')
    $('.menu').setAttribute('aria-expanded', 'false')
  }
  if (e.target === dialog) dialog.close()
  if (b && Object.hasOwn(actions, b.dataset.do)) {
    try {
      await actions[b.dataset.do](b.dataset.v, b, e)
    } catch (err) {
      console.error(err)
      toast('Tidak berhasil. Coba sekali lagi.')
    }
  }
})
document.addEventListener('input', (e) => {
  if (e.target.id === 'query') {
    if ($('#found')) findAll(e.target.value)
    else {
      query = e.target.value
      limit = 25
      drawList()
    }
  }
})
document.addEventListener('change', (e) => {
  if (e.target.name === 'zone') {
    zone = e.target.value
    put('zone', zone)
    drawList()
  }
})
document.addEventListener('submit', async (e) => {
  e.preventDefault()
  const formId = e.target.getAttribute('id')
  if (!Object.hasOwn(handlers, formId)) return
  try {
    await handlers[formId](Object.fromEntries(new FormData(e.target)), e.target)
  } catch (err) {
    console.error(err)
    toast('Periksa isian atau penyimpanan browser, lalu coba lagi.')
  }
})
document.addEventListener(
  'error',
  (e) => {
    if (e.target.tagName === 'IMG') e.target.hidden = true
  },
  true,
)
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('nav').classList.contains('open')) actions.menu()
})
window.addEventListener('DOMContentLoaded', async () => {
  try {
    const [catalog, channels] = await Promise.all(
      ['groups', 'channels'].map((n) => fetch('/' + n + '.json').then((r) => r.json())),
    )
    groups = catalog.map((g) =>
      channels[g.name] ? { ...g, handle: channels[g.name][0], channel: channels[g.name][1] } : g,
    )
  } catch {
    main.innerHTML = '<p>Direktori tidak dapat dimuat. Muat ulang halaman.</p>'
    return
  }
  put('visit', Date.now())
  window.onhashchange = () => route()
  await route()
  setInterval(() => $$('time[datetime]').forEach((el) => (el.textContent = countdown(el.dateTime))), 30000)
  setInterval(() => {
    if (
      !document.hidden &&
      !dialog.open &&
      ['home', 'agenda', 'news', 'charts', 'concert', 'mine', 'radar'].includes(page)
    )
      route(false)
  }, 1800000)
  initAlerts()
})
