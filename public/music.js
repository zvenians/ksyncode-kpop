'use strict'

// The public index only lists recordings bundled in this deployment.
const publishedTracks = fetch('/soundtracks.json')
  .then((r) => r.json())
  .catch(() => ({}))
const popularTitles = fetch('/top-tracks.json')
  .then((r) => r.json())
  .catch(() => ({}))
let player,
  musicURL,
  musicKey = 0,
  recommendedTitle
let musicEvents,
  playingFor,
  needsGesture = false
function stopMusic() {
  musicKey++
  musicEvents?.abort()
  needsGesture = false
  playingFor = null
  recommendedTitle = null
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
  const label = !player ? 'Lagu populer' : player.paused ? 'Putar musik' : 'Jeda musik'
  toggle.dataset.empty = String(!player)
  toggle.dataset.playing = String(!!player && !player.paused)
  toggle.removeAttribute('aria-label')
  toggle.setAttribute('aria-label', translate(label))
  toggle.title = translate(label)
  const title = $('#scoreTitle')
  title.textContent = player ? player.title : recommendedTitle || translate('Lagu populer')
  const note = $('#audioNote')
  note.translate = !player || !!player.error || needsGesture
  note.textContent = !player
    ? 'Rekaman belum tersedia di sini.'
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
  const catalogue = await publishedTracks
  if (token !== musicKey) return
  const tracks = (catalogue[g.name] || []).filter((t) => /^[^/\\]+\.(mp3|m4a|wav|ogg)$/i.test(t.file))
  // Keep earlier, device-only choices on devices that already have them.
  if (!tracks.length) {
    const track = await mediaDB('autoTrack/' + g.name).catch(() => null)
    const file = track?.file || (await mediaDB('music/' + g.name).catch(() => null))
    if (token !== musicKey || !(file instanceof Blob)) return
    musicURL = URL.createObjectURL(file)
    tracks.push({ title: track?.title || file.name || g.name })
  }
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
  audio.addEventListener(
    'error',
    () => {
      if (tracks.length) playNext()
      else updateSound()
    },
    options,
  )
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
  function playNext() {
    const track = tracks.shift()
    audio.title = track.title
    audio.src = musicURL || '/soundtracks/' + g.deezer + '/' + encodeURIComponent(track.file)
    audio.setAttribute('aria-label', g.name + ' · ' + audio.title)
    attachPlayer()
    if (autoplay && read('autoMusic', true)) requestPlayback()
  }
  playNext()
}
function attachPlayer() {
  const sound = $('#sound')
  if (!sound) return
  if (player && player.parentNode !== sound) sound.replaceChildren(player)
  $('#forgetMusic').hidden = !musicURL && !read('musicGroups', []).length
  updateSound()
  const name = playingFor
  const link = $('#popularSong')
  link.hidden = true
  popularTitles.then((charts) => {
    if (!link.isConnected || playingFor !== name) return
    recommendedTitle = charts[name]?.[0]
    if (recommendedTitle) {
      link.hidden = false
      link.href = 'https://www.deezer.com/artist/' + group(name).deezer
      link.textContent = name + ' · ' + recommendedTitle + ' ↗'
    }
    updateSound()
  })
}
function musicControls() {
  return `<div class="score">
    <button type="button" class="icon" id="soundToggle" aria-label="Lagu populer" data-empty="true">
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
    <div><a id="popularSong" target="_blank" rel="noopener" translate="no" hidden></a></div>
    <button type="button" class="under" id="forgetMusic" data-do="forgetMusic" hidden>Hapus koleksi lokal</button>
  </section>`
}
document.addEventListener('click', (event) => {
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
  if (event.target.id !== 'autoplay') return
  put('autoMusic', event.target.checked)
  if (event.target.checked) requestPlayback()
  else {
    needsGesture = false
    player?.pause()
  }
})
actions.forgetMusic = async () => {
  const current = playingFor
  for (const name of new Set([...read('musicGroups', []), current])) {
    await mediaDB('autoTrack/' + name, null)
    if (name === current && musicURL) await mediaDB('music/' + name, null)
  }
  put('musicGroups', [])
  if (playingFor === current) {
    if (musicURL) startMusic(group(current))
    else attachPlayer()
  }
  toast('Koleksi lokal dihapus.')
}
