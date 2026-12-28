'use strict'
const github = 'https://github.com/zvenians/ksyncode-kpop/issues'
const topics = [
  'Obrolan',
  'Teman nonton',
  'Tukar',
  'Fan art',
  'Fan project',
  'Ulang tahun',
  'Cupsleeve',
  'Polling',
  'Surat',
  'Watch party',
  'Skor',
]
const githubUser = (user) => 'https://github.com/' + enc(user)
const composeURL = (type, subject, body) =>
  github + '/new?' + new URLSearchParams({ title: '[Fan] [' + type + '] ' + subject, body })
const categories = ['Semua', 'Mengikuti', ...topics]
let community = read('community', {}),
  postFilter = {},
  feedVideos = []
const interest = (x) => likes.some((n) => belongs(x, n))
function allowedPost(x) {
  if (read('blocked').includes(x.user)) return false
  const text = x.title + ' ' + x.body
  if (community.spoiler && /spoiler/i.test(text)) return false
  if (community.calm && /fanwar|flop|trash|bubar|disband|sampah|boycott/i.test(text)) return false
  return !(community.mute || '').split(',').some((k) => k.trim() && match(text, k))
}
function thread(x) {
  const art = x.title.startsWith('[Fan art]')
    ? x.body.match(
        /https:\/\/user-images\.githubusercontent\.com\/[\w./-]+|https:\/\/github\.com\/user-attachments\/assets\/[\w-]+/,
      )?.[0]
    : null
  const poll = x.title.startsWith('[Polling]')
  return `<div class="row"><div class="grow"><small>${esc(x.user)} · ${dateText(x.date)} · ${x.comments} balasan</small>
 ${external(x.url, x.title, 'story')}${art ? img(art, 'Karya ' + x.user, 'frame') : ''}<p translate="no">${esc(x.body.slice(0, 380))}</p>
 ${poll ? `<p>Setuju ${x.votes[0]} · Tidak ${x.votes[1]} · Gunakan reaksi jempol di GitHub.</p>` : ''}
 <div class="inline">${external(githubUser(x.user), 'Profil')}${btn(read('followingFans').includes(x.user) ? 'Lepas' : 'Ikuti', 'followFan', x.user)}${btn('Blokir', 'blockFan', x.user)}${external('https://github.com/contact/report-abuse?report=' + enc(x.url), 'Laporkan')}</div></div></div>`
}
function threads() {
  const { kind, fandom, city } = postFilter
  const xs = list('fans')
    .filter(allowedPost)
    .filter(
      (x) =>
        (kind === 'Semua' ||
          (kind === 'Mengikuti'
            ? read('followingFans').includes(x.user)
            : x.title.startsWith('[' + kind + ']'))) &&
        match(x.title + ' ' + x.body, fandom || '') &&
        match(x.title + ' ' + x.body, city || ''),
    )
  $('#threads').innerHTML =
    status('fans') +
    (xs.map(thread).join('') || empty('Belum ada topik yang cocok. Pilih fandom lain atau mulai obrolan.'))
}
actions.followFan = (v) => {
  toggle('followingFans', v)
  threads()
}
actions.blockFan = (v) => {
  toggle('blocked', v)
  pages.fans()
}
actions.writePost = (v) => {
  modal(`<h2>Topik publik</h2><p>Gunakan akun GitHub untuk memeriksa dan menerbitkan tulisan. Jangan bagikan nomor telepon, alamat, bukti pembayaran, atau kode tiket.</p>
 <form id="post">${selectBox('Jenis', 'kind', topics.slice(0, -1), topics.includes(v) ? v : 'Obrolan')}
 ${selectBox('Fandom', 'group', [['', 'Lintas fandom'], ...groups.map((g) => g.name)], postFilter.fandom || likes[0])}
 ${field('Kota (opsional)', 'city', postFilter.city, 'maxlength="55"')}
 ${field('Judul atau pertanyaan ya/tidak', 'title', '', 'required maxlength="100"')}
 <label>Isi topik<textarea name="body" maxlength="900" required rows="5"></textarea></label>
 <label><input type="checkbox" name="spoiler">Mengandung spoiler</label>
 <small>Untuk fan art, unggah karya sendiri di GitHub. Untuk watch party, gunakan tautan siaran resmi. Polling menggunakan reaksi jempol.</small>
 <button class="submit">Tinjau sebelum ke GitHub</button></form>`)
}
handlers.post = (f) => {
  const subject = [f.spoiler ? '[Spoiler]' : '', f.group, f.city, f.title].filter(Boolean).join(' · ')
  modal(
    `<h2>Pratinjau</h2><b>${esc(subject)}</b><p>${esc(f.body)}</p>${external(composeURL(f.kind, subject, f.body), 'Lanjutkan di GitHub', 'pill')}<p>Topik baru muncul setelah diterbitkan di GitHub dengan awalan [Fan].</p>`,
  )
}
handlers.prefs = (f) => {
  community = f
  put('community', f)
  threads()
  toast('Filter diterapkan')
}
pages.fans = () => {
  const event = events().find((e) => key(e) === arg)
  postFilter = {
    kind: event ? 'Teman nonton' : topics.includes(arg) ? arg : 'Semua',
    city:
      event?.location?.match(/Jakarta|Bandung|Surabaya|Seoul|Tokyo|Singapore|Kuala Lumpur|Bangkok/i)?.[0] ||
      '',
    fandom: group(event?.artist_slug?.name)?.name || '',
  }
  main.innerHTML = inner('Fan Space', btn('Tulis topik', 'writePost', postFilter.kind, 'pill'))
  $('#content').innerHTML =
    clubnav() +
    `<div class="split section"><section><h2>Forum fandom</h2>
 <div class="formgrid section" id="postFilter">${selectBox('Topik', 'kind', categories, postFilter.kind)}${selectBox('Grup', 'fandom', [['', 'Semua'], ...groups.map((g) => g.name)], postFilter.fandom)}${field('Kota', 'city', postFilter.city)}</div>
 <div id="threads"></div>${external(github, 'Semua diskusi di GitHub')}</section>
 <aside><h3>Akun dan profil</h3><p>Forum memakai identitas publik GitHub. Gunakan nama samaran dan jaga data pribadi. Kiriman dapat dikunci atau ditutup oleh moderator.</p>
 <div class="inline">${external('https://github.com/login?return_to=' + enc(github), 'Masuk GitHub')}${external('https://github.com/settings/profile', 'Ubah profil publik')}</div>
 <form id="prefs"><label><input type="checkbox" name="spoiler" ${community.spoiler ? 'checked' : ''}>Sembunyikan spoiler</label>
 <label><input type="checkbox" name="calm" ${community.calm ? 'checked' : ''}>Saring kata pemicu fanwar</label>${field('Bisukan kata, pisahkan dengan koma', 'mute', community.mute)}
 <button class="submit">Terapkan filter</button></form>
 ${read('blocked')
   .map((v) => btn('Buka blokir ' + v, 'blockFan', v))
   .join(' ')}
 ${detail('Kamus fandom', '<p>Bias adalah member favorit. Comeback adalah masa promosi rilisan baru. Fanchant adalah seruan bersama saat pertunjukan. Cupsleeve adalah pertemuan penggemar di kafe untuk merayakan momen tertentu.</p>')}
 </aside></div>`
  $('#postFilter').oninput = (e) => {
    postFilter[e.target.name] = e.target.value
    $('[data-do=writePost]').dataset.v = postFilter.kind
    threads()
  }
  threads()
}
const favEvents = () => events().filter(interest)
const eventSig = (e) => [e.rawDate || e.date, e.end_date, e.utc, e.title, e.location, e.confirmed].join('|')
const snapshot = () => Object.fromEntries(events().map((e) => [key(e), eventSig(e)]))
const previous = read('scheduleSnapshot', {})
function digest() {
  const articles = news().filter((x) => interest(x) && Date.parse(x.date) > visit)
  const changed = favEvents().filter((e) => !e.local && previous[key(e)] !== eventSig(e) && upcoming(e))
  return `<h3>Sejak kunjungan terakhir</h3>${!visit || !Object.keys(previous).length ? '<p>Kunjungan pertama. Lihat agenda dan kabar pilihanmu di bawah.</p>' : `<small>Sejak ${new Date(visit).toLocaleString(locale)}</small>${articles.map(story).join('')}${changed.map(eventRow).join('')}${!articles.length && !changed.length ? empty('Belum ada perubahan jadwal atau berita baru dari sumber yang dipantau.') : ''}`}`
}
pages.mine = () => {
  main.innerHTML = inner('My Universe', '<a class="pill" href="#artists">Pilih bias</a>')
  $('#content').innerHTML =
    clubnav() +
    `<div class="section split"><section>${
      !likes.length
        ? empty('Ikuti grup di direktori untuk mendapatkan jadwal dan kabar pilihanmu.')
        : likes
            .map(group)
            .filter(Boolean)
            .map(
              (g) =>
                artistLine(g) +
                (read('bias' + g.name, '') ? '<p>Bias · ' + esc(read('bias' + g.name, '')) + '</p>' : ''),
            )
            .join('') + digest()
    }
 <h3>Agenda favorit</h3>${favEvents().filter(upcoming).slice(0, 10).map(eventRow).join('') || empty('Belum ada agenda favorit.')}
 <h3>Kabar favorit</h3>${news().filter(interest).map(story).join('') || empty('Belum ada kabar terbaru.')}
 </section><aside>${heading('Simpanan')}<small>Tersimpan di browser ini.</small>
 ${saved.map((x) => (x.name ? song(x) : x.url ? story(x) : eventRow(events().find((e) => key(e) === key(x)) || x))).join('') || empty('Tekan ikon hati pada lagu, berita, atau jadwal untuk menyimpannya.')}
 ${planLinks()}<h3>Bias Alert</h3>${alertControls()}<h3>Unggahan baru</h3><div id="uploads"></div></aside></div>`
  showVideos($('#uploads'), true)
}
const alertTypes = [
  'Perubahan jadwal',
  'Konser baru',
  'Agenda baru',
  'Unggahan baru',
  'Subtitle Indonesia tersedia',
  'Stok kembali',
]
document.addEventListener('change', (event) => {
  if (event.target.dataset.muteAlert) toggle('mutedAlerts', event.target.dataset.muteAlert)
})
function notifyUser(title, body, artist) {
  const muted = read('mutedAlerts')
  if (muted.includes(title) || (artist && muted.includes(artist))) return
  const id = title + body
  if (read('sent').includes(id)) return
  title = translate(title)
  put('sent', [id, ...read('sent')].slice(0, 120))
  put('inbox', [{ title, body, date: new Date().toISOString() }, ...read('inbox')].slice(0, 60))
  if (read('alert', false) && window.Notification?.permission === 'granted') {
    if (navigator.serviceWorker?.controller)
      navigator.serviceWorker.ready
        .then((r) => r.showNotification(title, { body, icon: '/star.svg' }))
        .catch(() => toast(body))
    else
      try {
        new Notification(title, { body })
      } catch {
        toast(body)
      }
  } else toast(body)
}
const alertControls =
  () => `<p>Kabar grup yang diikuti, konser, stok, dan subtitle diperiksa selama situs aktif. Gunakan kalender untuk pengingat saat situs tertutup.</p>
 ${btn(read('alert', false) ? 'Matikan notifikasi' : 'Aktifkan notifikasi', 'alert', '', 'pill')}
 ${detail('Pilih notifikasi', [...alertTypes, ...likes].map((k) => `<label><input type="checkbox" data-mute-alert="${esc(k)}" ${read('mutedAlerts').includes(k) ? '' : 'checked'}>${esc(k)}</label>`).join(''))}
 ${detail(
   'Pemberitahuan tersimpan',
   read('inbox')
     .map((x) => `<p>${esc(x.title)} · ${esc(x.body)}</p>`)
     .join('') || '<p>Belum ada pemberitahuan.</p>',
 )}`
actions.alert = async (v, b) => {
  if (read('alert', false)) {
    put('alert', false)
    b.textContent = 'Aktifkan notifikasi'
    return
  }
  if (!window.Notification || (await Notification.requestPermission()) !== 'granted')
    return toast('Notifikasi perangkat belum diizinkan. Cek pengaturan browser.')
  put('alert', true)
  b.textContent = 'Matikan notifikasi'
  toast('Notifikasi aktif')
  checkAlerts()
}
async function checkAlerts() {
  const old = read('scheduleSnapshot', {})
  await fetchFeed('agenda')
  if (!feeds.agenda.failed) {
    const now = snapshot()
    if (Object.keys(old).length)
      for (const e of favEvents().filter(upcoming)) {
        if (!e.local && now[key(e)] !== old[key(e)])
          notifyUser(
            old[key(e)] ? 'Perubahan jadwal' : isConcert(e) ? 'Konser baru' : 'Agenda baru',
            eventText(e, 'title') + ' · ' + dateText(e.date),
            e.artist_slug?.name,
          )
      }
    put('scheduleSnapshot', now)
  }
  if (likes.length) await showVideos(null, false)
}
async function showVideos(target, newOnly) {
  const watched = likes.map(group).filter((g) => g?.channel)
  if (target)
    target.innerHTML = watched.length
      ? '<p>Memeriksa kanal…</p>'
      : '<p>Ikuti grup dengan kanal terhubung. Buka direktori artis untuk memilih.</p>'
  const results = await Promise.all(watched.map((g) => artistData(g)))
  const videos = results
    .flatMap((a, i) => a.video.map((v) => ({ ...v, group: watched[i].name })))
    .sort((a, b) => b.date.localeCompare(a.date))
  const last = read('videos', {})
  for (const v of videos) {
    if (last[v.id] === false && v.idSub) notifyUser('Subtitle Indonesia tersedia', v.title, v.group)
    if (last[v.id] === undefined && Date.parse(v.date) > visit && visit)
      notifyUser('Unggahan baru', v.title, v.group)
    last[v.id] = !!v.idSub
  }
  put('videos', Object.fromEntries(Object.entries(last).slice(-600)))
  if (!target?.isConnected || !watched.length) return
  const lives = videos.filter((x) => x.live === 'live')
  feedVideos = videos
  target.innerHTML =
    (newOnly
      ? ''
      : `${lives.map(videoRow).join('') || empty('Belum ada siaran langsung yang terkonfirmasi.')}<div class="inline">${watched.map((g) => external('https://www.youtube.com/@' + g.handle + '/live', 'Kanal ' + g.name)).join('')}</div><h3>Riwayat tontonan</h3>
 ${selectBox('Tampilkan', 'viewVideos', ['Semua', 'Belum ditonton', 'Sudah ditonton', 'Subtitle Indonesia'])}`) +
    '<div id="videoList"></div>'
  const fill = (mode) => {
    const xs = videos.filter((x) =>
      newOnly
        ? Date.parse(x.date) > visit
        : mode === 'Subtitle Indonesia'
          ? x.idSub
          : mode === 'Belum ditonton'
            ? !read('seen').includes(x.id)
            : mode === 'Sudah ditonton'
              ? read('seen').includes(x.id)
              : true,
    )
    $('#videoList', target).innerHTML =
      xs.map(videoRow).join('') || empty('Belum ada video yang cocok. Cek kanal resmi grup.')
  }
  fill('Semua')
  const control = $('select', target)
  if (control) control.onchange = () => fill(control.value)
}
function initAlerts() {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {})
  const remind = () => {
    for (const r of read('reminders'))
      if (Date.parse(r.utc) <= Date.now() && Date.parse(r.utc) > Date.now() - day) notifyUser(r.type, r.title)
  }
  const poll = () => {
    checkAlerts()
    if (cards.some((x) => x.url && isWish(x))) checkStock()
  }
  remind()
  poll()
  setInterval(remind, 30000)
  setInterval(poll, 15 * 60000)
}
actions.dropReminder = (v) => {
  put(
    'reminders',
    read('reminders').filter((x) => x.id !== v),
  )
  pages.radar()
}
pages.radar = () => {
  const personal = read('reminders').sort((a, b) => a.utc.localeCompare(b.utc))
  const shows = events().filter((e) => ['musicshow', 'awards'].includes(e.type) && upcoming(e))
  const comebacks = events().filter(
    (e) => ['comeback', 'release', 'premiere'].includes(e.type) && (!likes.length || interest(e)),
  )
  const reports = news().filter((x) => /win[s ]|nominee|nominat|music show|vote|#1|winner/i.test(x.title))
  main.innerHTML = inner('Radar & voting', btn('Buat pengingat', 'remind', '', 'pill'))
  $('#content').innerHTML =
    clubnav() +
    `<div class="split section"><section><h2>Pengingat saya</h2>
 ${personal.map((r) => `<div class="ticket"><b>${esc(r.type)} · ${esc(r.title)}</b><p>${new Date(r.utc).toLocaleString(locale)}</p><time datetime="${esc(r.utc)}">${countdown(r.utc)}</time><div class="inline">${external(calendar(r), '+ Kalender')}${external(r.url, 'Sumber')}${btn('Hapus', 'dropReminder', r.id)}</div></div>`).join('') || empty('Tambahkan waktu presale, membership, atau batas voting.')}
 <h3>Voting Center</h3><p>Cek periode dan nominasi pada penyelenggara. Login di platform resmi, pilih nominasi, lalu konfirmasi. Centang di sini hanya untuk catatanmu hari ini.</p>
 <div class="inline">${external('https://www.mnetplus.world/', 'Mnet Plus')}${external('https://www.mubeat.tv/', 'Mubeat')}${external('https://weverse.io/', 'Weverse')}</div>
 ${['Cek pengumuman dan nominasi', 'Ikuti voting', 'Bagikan fan project'].map((t, i) => `<label><input type="checkbox" data-daily="${i}" ${read('daily' + i, '') === today() ? 'checked' : ''}>${t}</label>`).join('')}
 <h3>Music show dan penghargaan</h3>${shows.slice(0, 8).map(eventRow).join('') || empty('Belum ada jadwal.')}
 <h3>Nominasi dan hasil</h3>
 ${selectBox('Sumber acara', 'shows', [
   ['music-bank', 'Music Bank'],
   ['music-core', 'Music Core'],
   ['inkigayo', 'Inkigayo'],
   ['m-countdown', 'M Countdown'],
   ['awards', 'Nominasi dan voting'],
 ])}
 <div id="showResults"></div>
 <h3>Comeback Tracker</h3>${news()
   .filter((x) => /teaser|comeback|trailer/i.test(x.title) && (!likes.length || interest(x)))
   .map(story)
   .join('')}
 ${comebacks.filter(upcoming).slice(0, 10).map(eventRow).join('') || empty('Tidak ada rilisan mendatang untuk pilihanmu.')}
 ${detail(
   'Riwayat perilisan',
   comebacks
     .filter((e) => !upcoming(e))
     .reverse()
     .slice(0, 20)
     .map(eventRow)
     .join(''),
 )}
 </section><aside><h2>Live Radar</h2>${alertControls()}<small>Status live dan subtitle Indonesia hanya ditampilkan jika penyedia mengonfirmasi.</small><div id="uploads"></div></aside></div>`
  $$('[data-daily]').forEach(
    (b) => (b.onchange = () => put('daily' + b.dataset.daily, b.checked ? today() : '')),
  )
  const showSelect = $('[name=shows]'),
    output = $('#showResults')
  showSelect.onchange = async () => {
    const selected = showSelect.value
    output.textContent = 'Memuat laporan acara…'
    await fetchFeed(selected)
    if (selected !== showSelect.value || !output.isConnected) return
    const xs = list(selected).filter((x) =>
      /win[s ]|nominee|nominat|music show|vot(e|ing)|#1|winner|not air|award/i.test(x.title),
    )
    output.innerHTML =
      status(selected) +
      ((xs.length ? xs : reports).slice(0, 6).map(story).join('') ||
        external('https://www.soompi.com/category/music', 'Baca laporan acara musik'))
  }
  showSelect.onchange()
  showVideos($('#uploads'), false)
}
