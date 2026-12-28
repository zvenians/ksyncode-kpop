'use strict'
// This snapshot only contains titles. No lookup sends a visitor's music or tags off the device.
let chartsPromise,
  scanning = false,
  libraryMessage = ''
function getCharts() {
  return (chartsPromise ??= fetch('/top-tracks.json')
    .then((r) => r.json())
    .catch(() => ({})))
}
function loadTagReader() {
  if (window.jsmediatags) return
  return new Promise((resolve) => {
    const library = document.createElement('script')
    library.src = '/vendor/jsmediatags/jsmediatags.min.js'
    library.onload = library.onerror = resolve
    document.head.append(library)
  })
}
function localTags(file) {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve({}), 2500)
    function done(result) {
      clearTimeout(timer)
      resolve(result?.tags || {})
    }
    try {
      new window.jsmediatags.Reader(file).setTagsToRead(['artist', 'title']).read({
        onSuccess: done,
        onError: () => done(),
      })
    } catch {
      done()
    }
  })
}
const musicSlug = (value) =>
  value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}&]/gu, '')
function trackMatcher(charts) {
  const artists = new Map()
  const ranks = new Map()
  for (const g of groups) {
    for (const alias of [g.name, g.full, g.ko]) if (alias) artists.set(musicSlug(alias), g.name)
    ranks.set(g.name, (charts[g.name] || []).map(musicSlug))
  }
  artists.set('gidle', 'i-dle')
  return async (file) => {
    const tags = await localTags(file)
    const path = (file.webkitRelativePath || '').split('/').slice(0, -1).reverse()
    const base = file.name
      .replace(/\.[^.]+$/, '')
      .replace(/^\d{1,3}(?:[. -]+|_)(?=\D)/, '')
      .trim()
    const parts = base.split(/\s*[-–—_]\s*/)
    let artist,
      title = base
    for (let i = 1; i < parts.length; i++) {
      const left = parts.slice(0, i).join('-'),
        right = parts.slice(i).join('-')
      const first = artists.get(musicSlug(left)),
        last = artists.get(musicSlug(right))
      if (first || last) {
        artist = first || last
        title = first ? right : left
        break
      }
    }
    // An explicit, unfamiliar artist must never be reassigned based on a folder name.
    if (tags.artist) artist = artists.get(musicSlug(String(tags.artist)))
    else artist ||= path.map((folder) => artists.get(musicSlug(folder))).find(Boolean)
    if (!artist) return
    title = String(tags.title || title)
      .replace(/\s+/g, ' ')
      .trim()
    if (!title || /\b(cover|karaoke|tribute|instrumental)\b/i.test(title)) return
    const rank = ranks.get(artist).indexOf(musicSlug(title))
    return { artist, title, rank: rank < 0 ? Infinity : rank, file }
  }
}
function showCollection() {
  if (!$('#collectionStatus')) return
  const count = read('musicGroups', []).length
  $('#forgetMusic').hidden = !count
  for (const button of ['#connectMusic', '#forgetMusic', '#removeTrack']) $(button).disabled = scanning
  $('#collectionStatus').textContent = libraryMessage
    ? translate(libraryMessage)
    : count
      ? translate('Grup dengan lagu') + ' · ' + count
      : ''
}
async function connectMusic(files) {
  if (scanning) return
  scanning = true
  libraryMessage = 'Mencocokkan lagu…'
  showCollection()
  const selected = new Map()
  const connected = new Set(read('musicGroups', []))
  let failed = false
  try {
    const [charts] = await Promise.all([getCharts(), loadTagReader()])
    const match = trackMatcher(charts)
    const audio = new Audio()
    const playable = files.filter(
      (f) =>
        f.size &&
        /\.(mp3|wav|m4a|aac|flac|ogg|opus|oga|webm)$/i.test(f.name) &&
        (!f.type || audio.canPlayType(f.type)),
    )
    for (let i = 0; i < playable.length; i += 6) {
      for (const track of await Promise.all(playable.slice(i, i + 6).map(match))) {
        if (track && (!selected.has(track.artist) || track.rank < selected.get(track.artist).rank))
          selected.set(track.artist, track)
      }
    }
    for (const [name, { file, title }] of selected) {
      try {
        // A File from a picker can become unreadable when the source file is moved.
        const copy = await new Response(file).blob()
        await mediaDB('autoTrack/' + name, { file: copy, title })
        connected.add(name)
        put('musicGroups', [...connected])
        if (name === playingFor) startMusic(group(name))
      } catch {
        failed = true
      }
    }
  } finally {
    scanning = false
    libraryMessage = failed
      ? 'Sebagian lagu gagal disimpan. Cek ruang penyimpanan browser.'
      : selected.size
        ? ''
        : 'Tidak ada yang cocok. Cek nama artis di file atau folder.'
    showCollection()
  }
}
async function forgetMusic() {
  if (scanning) return
  const names = read('musicGroups', [])
  await Promise.all(names.map((name) => mediaDB('autoTrack/' + name, null)))
  put('musicGroups', [])
  libraryMessage = 'Koleksi lokal dihapus.'
  if (names.includes(playingFor)) startMusic(group(playingFor))
  showCollection()
}
let player,
  musicURL,
  musicKey = 0
let musicEvents,
  playingFor,
  needsGesture = false
function stopMusic() {
  musicKey++
  musicEvents?.abort()
  needsGesture = false
  playingFor = null
  $('#sound')?.replaceChildren()
  if (player) {
    player.pause()
    player.removeAttribute('src')
    player.load()
    player.remove()
  }
  if (musicURL) URL.revokeObjectURL(musicURL)
  musicURL = null
  player = null
}

function updateSound() {
  const toggle = $('#soundToggle')
  if (!toggle) return
  const label = !player ? 'Koleksi musik' : player.paused ? 'Putar musik' : 'Jeda musik'
  toggle.dataset.empty = String(!player)
  toggle.dataset.playing = String(!!player && !player.paused)
  toggle.removeAttribute('aria-label')
  toggle.setAttribute('aria-label', translate(label))
  toggle.title = translate(label)
  const title = $('#scoreTitle')
  title.textContent = player ? player.title : translate('Koleksi musik')
  const note = $('#audioNote')
  note.translate = !player || !!player.error || needsGesture
  note.textContent = !player
    ? 'Belum ada lagu yang cocok untuk grup ini.'
    : player.error
      ? 'Musik belum bisa diputar.'
      : needsGesture
        ? 'Tekan putar untuk memulai.'
        : player.title + ' · ' + playingFor
}

async function requestPlayback() {
  const current = player
  if (!current) return
  needsGesture = false
  try {
    await current.play()
  } catch (error) {
    if (current !== player || error.name === 'AbortError') return
    needsGesture = error.name === 'NotAllowedError'
  }
  updateSound()
}

async function startMusic(g, autoplay = read('autoMusic', true)) {
  if (!g?.name) return
  stopMusic()
  playingFor = g.name
  const token = musicKey
  attachPlayer()
  const track = await mediaDB('autoTrack/' + g.name).catch(() => null)
  const file = track?.file || (await mediaDB('music/' + g.name).catch(() => null))
  if (token !== musicKey || !(file instanceof Blob)) return
  musicEvents = new AbortController()
  const options = { signal: musicEvents.signal }
  const audio = (player = new Audio())
  audio.controls = true
  audio.loop = true
  audio.preload = autoplay ? 'auto' : 'metadata'
  audio.volume = Math.min(1, Math.max(0, Number(read('volume', 0.38)) || 0))
  audio.muted = read('musicMuted', false)
  audio.addEventListener(
    'volumechange',
    () => {
      put('volume', audio.volume)
      put('musicMuted', audio.muted)
    },
    options,
  )
  audio.addEventListener(
    'play',
    () => {
      needsGesture = false
      updateSound()
    },
    options,
  )
  audio.addEventListener('pause', updateSound, options)
  audio.addEventListener('error', updateSound, options)
  function retryOnInteraction(event) {
    if (!needsGesture || !read('autoMusic', true) || !event.isTrusted) return
    if (event.target.closest?.('.score, #musicPanel,a[href^="#"]')) return
    if (
      event.type === 'keydown' &&
      (event.ctrlKey || event.metaKey || ['Tab', 'Escape', 'Shift'].includes(event.key))
    )
      return
    requestPlayback()
  }
  document.addEventListener('click', retryOnInteraction, options)
  document.addEventListener('keydown', retryOnInteraction, options)
  musicURL = URL.createObjectURL(file)
  audio.src = musicURL
  audio.title = track?.title || file.name || g.name
  audio.setAttribute('aria-label', g.name + ' · ' + audio.title)
  attachPlayer()
  if (autoplay) requestPlayback()
}
function attachPlayer() {
  const sound = $('#sound')
  if (!sound) return
  if (player && player.parentNode !== sound) sound.replaceChildren(player)
  $('#removeTrack').hidden = !player
  updateSound()
  showCollection()
  const name = playingFor
  getCharts().then((charts) => {
    const link = $('#popularSong')
    if (!link || playingFor !== name) return
    const pick = charts[name]?.[0]
    link.hidden = !pick
    if (pick) {
      link.href = 'https://www.deezer.com/artist/' + group(name).deezer
      link.textContent = name + ' · ' + pick + ' ↗'
    }
  })
}
function musicControls() {
  return `<div class="score">
    <button type="button" class="icon" id="soundToggle" aria-label="Koleksi musik" data-empty="true">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path class="notes" d="M9 5l12-3v14a4 3.5 0 1 1-2-3V7l-8 2v9a4 3.5 0 1 1-2-3z"/><path class="play" d="M7 4l13 8-13 8z"/><path class="pause" d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>
    </button>
    <button type="button" id="musicSettings" aria-label="Pengaturan musik" aria-controls="musicPanel" aria-expanded="false">
      <span translate="no" id="scoreTitle"></span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h5m4 0h9M3 17h10m4 0h4"/><circle cx="10" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/></svg>
    </button>
  </div>`
}
function musicPanel() {
  return `<section id="musicPanel" aria-label="Musik" hidden>
    <small id="audioNote" role="status"></small><div id="sound"></div>
    <label><input type="checkbox" id="autoplay" ${read('autoMusic', true) ? 'checked' : ''}>Putar otomatis</label>
    <div class="library">
      <small id="chartTip"><span>Populer di Deezer</span> <a id="popularSong" href="#" target="_blank" rel="noopener" translate="no" hidden></a></small>
      <p>Pilih folder sekali. Satu lagu per grup disimpan di browser ini. File tidak diunggah.</p>
      <input type="file" id="musicFolder" multiple webkitdirectory accept="audio/*" hidden>
      <div class="inline"><button type="button" class="pill" id="connectMusic">Hubungkan koleksi</button>
      <button type="button" class="under" id="removeTrack" data-do="removeTrack" hidden>Hapus lagu lokal</button>
      <button type="button" class="under" id="forgetMusic" data-do="forgetMusic" hidden>Hapus koleksi lokal</button></div>
      <small id="collectionStatus" translate="no" role="status"></small>
    </div>
  </section>`
}
document.addEventListener('click', (event) => {
  if (event.target.closest('#connectMusic')) $('#musicFolder').click()
  if (event.target.closest('#musicSettings') || (!player && event.target.closest('#soundToggle'))) {
    const panel = $('#musicPanel')
    panel.hidden = !panel.hidden
    $('#musicSettings').setAttribute('aria-expanded', String(!panel.hidden))
  }
  if (event.target.closest('#soundToggle') && player) {
    if (player.paused) requestPlayback()
    else player.pause()
  }
})
document.addEventListener('change', (event) => {
  if (event.target.id === 'musicFolder') {
    const files = Array.from(event.target.files)
    event.target.value = ''
    if (files.length) connectMusic(files)
  }
  if (event.target.id !== 'autoplay') return
  put('autoMusic', event.target.checked)
  if (event.target.checked) requestPlayback()
  else {
    needsGesture = false
    player?.pause()
  }
})
actions.forgetMusic = forgetMusic
actions.removeTrack = async () => {
  const name = playingFor
  await mediaDB('music/' + name, null)
  await mediaDB('autoTrack/' + name, null)
  put(
    'musicGroups',
    read('musicGroups', []).filter((x) => x !== name),
  )
  libraryMessage = ''
  if (name === playingFor) startMusic(group(name))
}
