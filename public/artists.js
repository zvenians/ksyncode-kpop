'use strict'
let player,
  activeGroup,
  musicURL,
  musicKey = 0
const artistCache = new Map()
actions.copyCalendar = (v) => shareLink(location.origin + '/api/calendar?group=' + enc(v))
function artistData(g, force = false) {
  const old = artistCache.get(g.name)
  if (!force && old && Date.now() - old.at < 900000) return old.promise
  const promise = api('artist?name=' + enc(g.name) + '&handle=' + (g.handle || '')).catch(() => ({
    video: [],
    failed: true,
  }))
  artistCache.set(g.name, { at: Date.now(), promise })
  return promise
}
function stopMusic() {
  musicKey++
  player?.pause()
  if (musicURL) URL.revokeObjectURL(musicURL)
  player = null
  musicURL = null
}
async function startMusic(g) {
  if (!g) return
  stopMusic()
  const token = musicKey
  const track = await mediaDB('music/' + g.name).catch(() => null)
  if (token !== musicKey || !track) return
  player = new Audio()
  player.controls = true
  player.volume = read('volume', 0.65)
  player.onvolumechange = () => put('volume', player.volume)
  player.onerror = () => toast('Format audio tidak didukung. Pilih file lain.')
  musicURL = URL.createObjectURL(track)
  player.src = musicURL
  player.title = track.name
  player.onplay = () => {
    if ($('#audioNote')) $('#audioNote').textContent = player.title
  }
  attachPlayer()
  if (read('autoMusic', true))
    try {
      await player.play()
    } catch {
      if (token === musicKey && $('#audioNote'))
        $('#audioNote').textContent = track.name + ' · Tekan putar untuk memulai.'
    }
}
function attachPlayer() {
  if (!$('#sound') || !player) return
  $('#sound').replaceChildren(player)
  $('#audioNote').textContent = player.title + (player.paused ? ' · Tekan putar untuk memulai.' : '')
  $('#removeTrack').hidden = false
}
function musicControls(g) {
  return `<div class="ticket"><h3>Musik ${esc(g.name)}</h3><div id="sound"></div>
 <small id="audioNote">Pilih audio milikmu sekali. Lagu tersimpan hanya di browser ini dan diputar saat profil dibuka jika diizinkan.</small>
 <label><input type="checkbox" id="autoplay" ${read('autoMusic', true) ? 'checked' : ''}>Putar otomatis</label>
 ${uploadField('File audio untuk grup ini', 'track', 'audio/*')}
 <div id="removeTrack" hidden>${btn('Hapus lagu lokal', 'removeTrack')}</div></div>`
}
document.addEventListener('change', async (e) => {
  const el = e.target
  if (el.id === 'autoplay') {
    put('autoMusic', el.checked)
    if (!el.checked) player?.pause()
  }
  if (el.id === 'track' && el.files.length) {
    const g = activeGroup,
      file = el.files[0]
    if (!file.type.startsWith('audio/')) return toast('Pilih file audio')
    try {
      await mediaDB('music/' + g.name, file)
      if (page === 'artist' && activeGroup === g) startMusic(g)
    } catch {
      toast('File tidak dapat disimpan di perangkat ini.')
    }
  }
})
actions.removeTrack = async () => {
  stopMusic()
  $('#sound').replaceChildren()
  $('#track').value = ''
  $('#track').dispatchEvent(new Event('change', { bubbles: true }))
  $('#audioNote').textContent = 'Lagu lokal dihapus.'
  $('#removeTrack').hidden = true
  await mediaDB('music/' + activeGroup.name, null)
}
const followBtn = (g) =>
  `<button class="icon heart" aria-label="Ikuti atau lepas ${esc(g.name)}" data-do="follow" data-v="${esc(g.name)}" aria-pressed="${likes.includes(g.name)}">${heartIcon}</button>`
function artistLine(g) {
  return `<div class="row artistline"><a class="grow" href="${artistURL(g.name)}">${img(g.img, '', 'portrait')}<span class="story">${esc(g.name)}</span><small>${esc([g.fandom, g.debut.slice(0, 4)].filter(Boolean).join(' · '))}</small><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21 21 3M5 3h16v16"/></svg></a>${followBtn(g)}</div>`
}
actions.follow = (v, b) => {
  likes = toggle('likes', v)
  if (page === 'mine') pages.mine()
  else if (page === 'artists') drawList()
  else b.outerHTML = followBtn(group(v))
  toast(likes.includes(v) ? 'Ditambahkan ke My Bias' : 'Dilepas dari My Bias')
}
const facts = {
  BTS: [
    '09 Juli 2013',
    'ARMY Bomb',
    'https://ibighit.com/en/bts/',
    'SUGA · Pengumuman akhir masa tugas',
    'https://weverse.io/bts/notice/27861',
  ],
  SEVENTEEN: [
    '14 Februari 2016',
    'Carat Bong · Rose Quartz dan Serenity',
    'https://www.pledis.co.kr/',
    'Jeonghan · Pengumuman masa tugas',
    'https://weverse.io/seventeen/notice/22334',
  ],
  BLACKPINK: ['14 Januari 2017', 'Bbyongbong', 'https://ygfamily.com/en/artists/blackpink/profile'],
  TWICE: ['04 November 2015', 'Candybong · Apricot dan Neon Magenta', 'https://twice.jype.com/'],
  'Stray Kids': ['01 Agustus 2018', 'Nachimbong', 'https://straykids.jype.com/'],
  TXT: ['22 Agustus 2019', 'MOA Bong', 'https://ibighit.com/en/txt/'],
}
function profileInfo(g) {
  const base = g.wiki,
    ref = facts[g.name]
  const source = (section, label, key) => external(g[key] || (base ? base + '#' + section : ''), label)
  const service = read('service' + g.name, null)
  return `<div id="bio"><small>Memuat profil…</small></div>
 <div class="inline">${source('History', 'Karier')}${source('Discography', 'Diskografi', 'discography')}${source('Filmography', 'Film & variety show', 'filmography')}${source('Awards_and_nominations', 'Penghargaan', 'awards')}${source('Concerts_and_tours', 'Tur dunia')}</div>
 ${detail('Fandom dan lightstick', `<p>${esc(g.fandom || 'Nama fandom belum dikonfirmasi')}${ref ? ' · ' + esc(ref[0]) + '<br>' + esc(ref[1]) + '<br>' + external(ref[2], 'Situs artis') : ''}</p>${external('https://www.google.com/search?q=' + enc(g.full + ' official fandom color lightstick anniversary'), 'Telusuri warna dan lightstick resmi')}`)}
 ${detail(
   'Pengumuman wajib militer',
   `${ref?.[4] ? external(ref[4], ref[3]) : '<p>Belum ada pengumuman terkurasi untuk grup ini.</p>'}
 ${service ? `<p>${esc(service.member)} · ${dateText(service.end)} · ${Math.ceil((Date.parse(service.end) - Date.parse(today())) / day) > 0 ? Math.ceil((Date.parse(service.end) - Date.parse(today())) / day) + ' hari lagi' : 'Tanggal telah lewat'}</p>${external(service.url, 'Sumber catatan pribadi')}` : ''}
 <form id="duty">${field('Member', 'member', '', 'required maxlength="60"')}${field('Tanggal selesai sesuai pengumuman', 'end', '', 'type="date" required')}${field('URL pengumuman resmi', 'url', '', 'type="url" required pattern="https://.+"')}<button class="submit">Simpan hitung mundur pribadi</button></form>`,
 )}`
}
handlers.duty = (f) => {
  put('service' + activeGroup.name, f)
  pages.artist()
  toast('Catatan pribadi disimpan')
}
actions.member = async (v) => {
  const g = activeGroup,
    m = g.members[v]
  modal(`<h2>${esc(m.name)}</h2><p>${esc(g.name)} · ${m.past ? 'Alumni' : esc(g.fandom)}${m.birth ? ' · ' + new Date('2000-' + m.birth.slice(0, 2) + '-' + m.birth.slice(2) + 'T12:00').toLocaleDateString(locale, { month: 'long', day: 'numeric' }) : ''}</p>
 <div id="memberBio"></div><div class="inline">${btn('Jadikan bias', 'pick', v, 'pill')}${external(m.url || g.official || g.wiki, 'Profil dan karier')}${external('https://www.youtube.com/results?search_query=' + enc(g.name + ' ' + m.name + ' variety show'), 'Variety show')}</div>`)
  if (m.url) {
    const target = $('#memberBio')
    target.textContent = 'Memuat biodata…'
    try {
      const d = await (
        await fetch(m.url.replace('/wiki/', '/api/rest_v1/page/summary/'), {
          signal: AbortSignal.timeout(8000),
        })
      ).json()
      target.innerHTML =
        img(d.thumbnail?.source, m.name, 'portrait') +
        '<p>' +
        esc(d.extract) +
        '</p>' +
        external(m.url, 'Wikipedia · CC BY-SA')
    } catch {
      target.textContent = 'Biodata belum termuat. Buka profil sumber.'
    }
  }
}
actions.pick = (v) => {
  const g = activeGroup
  put('bias' + g.name, g.members[v].name)
  if (!likes.includes(g.name)) likes = toggle('likes', g.name)
  dialog.close()
  pages.artist()
  toast('Bias disimpan')
}
const videoURL = (id) => 'https://www.youtube.com/watch?v=' + enc(id)
function videoRow(v) {
  const seen = read('seen').includes(v.id)
  return `<div class="row">${img('https://i.ytimg.com/vi/' + v.id + '/mqdefault.jpg', '', 'press')}<div class="grow">
 <small>${v.live === 'live' ? 'Sedang live · ' : ''}${dateText(v.date)}${v.views ? ' · ' + num(v.views) + ' tayangan' : ''}${v.idSub ? ' · Subtitle Indonesia' : ''}</small>
 ${external(videoURL(v.id), v.title, 'story')}${btn(seen ? 'Sudah ditonton' : 'Tandai ditonton', 'watch', v.id)}</div></div>`
}
actions.watch = (v, b) => {
  const seen = toggle('seen', v)
  if (seen.includes(v)) logActivity('video', v)
  b.textContent = seen.includes(v) ? 'Sudah ditonton' : 'Tandai ditonton'
}
pages.artist = async () => {
  const g = group(arg) || groups[arg]
  if (!g?.name) {
    main.innerHTML = inner('Artis tidak ditemukan', '<a href="#artists">Buka direktori</a>')
    return
  }
  activeGroup = g
  const timeline = events().filter((e) => belongs(e, g.name))
  const hits = ['kr', 'id'].flatMap((k) =>
    list(k)
      .map((x, i) => ({ ...x, rank: i + 1, market: k }))
      .filter((x) => belongs({ ...x, title: x.artistName }, g.name)),
  )
  const eraList = [...new Set(timeline.map((e) => e.date.slice(0, 4)))].sort()
  const channel = g.handle
    ? 'https://www.youtube.com/@' + g.handle
    : 'https://www.youtube.com/results?search_query=' + enc(g.full + ' official')
  main.innerHTML = `<div class="wrap"><div class="profile">${img(g.img, g.name, 'frame')}<div class="grow">
 <a class="under" href="#artists">Semua artis</a> · <a class="under" href="#card/${enc(g.name)}">Buat Fan Card</a><h1>${esc(g.name)}</h1>
 <p>${esc([g.ko, g.agency, g.fandom, 'Debut ' + (g.debut.length === 10 ? dateText(g.debut) : g.debut)].filter(Boolean).join(' · '))}</p>
 <div class="inline">${followBtn(g)}${external(channel, 'YouTube')}${external('https://www.deezer.com/artist/' + g.deezer, 'Deezer')}${external('https://open.spotify.com/search/' + enc(g.full), 'Spotify')}${external('https://music.apple.com/id/search?term=' + enc(g.full), 'Apple Music')}</div>
 <div class="tilelist">${g.members.map((m, i) => btn(m.name + (m.past ? ' · alumni' : ''), 'member', i, read('bias' + g.name, '') === m.name ? 'selected' : '')).join('')}</div>
 </div></div><div class="split"><section>${heading('Profil')}${profileInfo(g)}
 ${musicControls(g)}
 ${heading('Agenda', '#agenda')}
 ${detail('Langganan kalender ' + g.name, `<p>Salin URL lalu tambahkan melalui opsi langganan kalender dari URL di aplikasi kalendermu. Frekuensi pembaruan mengikuti aplikasi tersebut.</p>${btn('Salin URL kalender', 'copyCalendar', g.name)}`)}
 ${timeline.filter(upcoming).slice(0, 8).map(eventRow).join('') || empty('Belum ada agenda mendatang.')}
 ${heading('Kabar terbaru', '#news')}${
   news()
     .filter((x) => belongs(x, g.name))
     .map(story)
     .join('') || empty('Belum ada kabar di edisi terbaru.')
 }
 ${heading('Pencapaian')}
 ${hits.map((x) => `<p>${x.market.toUpperCase()} #${x.rank} · ${external(x.url, x.name)}</p>`).join('') || '<small>Belum muncul di 50 besar Indonesia atau Korea saat diperiksa.</small>'}
 ${list('history')
   .filter((x) => belongs(x, g.name))
   .slice(0, 8)
   .map(story)
   .join('')}
 ${detail(
   'Perbandingan era dan tur',
   eraList
     .map((y) => {
       const a = timeline.filter((e) => !e.local && e.date.startsWith(y))
       return `<p>${y} · ${a.filter(isConcert).length} konser dan festival · ${a.filter((e) => ['release', 'comeback'].includes(e.type)).length} agenda rilisan</p>`
     })
     .join('') +
     '<small>Hanya entri dalam cakupan K-Pop Calendar.</small>' +
     timeline
       .filter(isConcert)
       .map((e) => `<p>${dateText(e.date)} · ${esc(e.location)} ${external(e.source, 'Sumber')}</p>`)
       .join(''),
 )}
 </section><section>${heading('Album & single')}<div id="disc">Memuat katalog…</div><h3>Video resmi</h3><div id="videos">Memuat kanal…</div></section></div></div>`
  attachPlayer()
  const target = $('#disc'),
    k = 'albums&artist=' + enc(g.name)
  fetchFeed(k).then(() => {
    const albums = list(k)
    target.innerHTML =
      status(k) +
      albums
        .slice(0, 6)
        .map((x) => song(x))
        .join('') +
      (albums.length > 6
        ? detail(
            'Rilisan lainnya (' + (albums.length - 6) + ')',
            albums
              .slice(6)
              .map((x) => song(x))
              .join(''),
          )
        : '') +
      (!albums.length
        ? external('https://www.deezer.com/artist/' + g.deezer + '/albums', 'Buka katalog di Deezer')
        : '')
  })
  const a = await artistData(g)
  if (!target.isConnected) return
  $('#bio').innerHTML = a.profile
    ? `<p>${esc(a.profile.summary)}</p>${external(a.profile.url, 'Wikipedia · CC BY-SA')}`
    : g.official
      ? external(g.official, 'Situs artis')
      : external(g.wiki, 'Baca profil di Wikipedia')
  $('#videos').innerHTML = a.video.map(videoRow).join('') || external(channel, 'Lihat video di YouTube')
  const collabs = a.video.filter((x) => /\b(feat|ft|with|collab)\b| × /i.test(x.title))
  target.insertAdjacentHTML(
    'beforebegin',
    detail(
      'Kolaborasi',
      collabs.map(videoRow).join('') +
        external(
          'https://www.youtube.com/results?search_query=' + enc(g.full + ' collaboration official'),
          'Telusuri penampilan kolaborasi',
        ),
    ),
  )
}
