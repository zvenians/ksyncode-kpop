'use strict'
const nickname = () => read('passport', {}).alias || 'Penggemar K-Pop'
const journal = () => read('journey').sort((a, b) => b.date.localeCompare(a.date))
function wrapped(year) {
  const entries = journal().filter((x) => x.date.startsWith(year))
  const purchases = cards.flatMap((c) => c.history).filter((h) => h.date.startsWith(year))
  const activity = read('activity').filter((x) => x.date.startsWith(year))
  return `<div class="ticket"><h3>K-Pop Wrapped ${year}</h3>${[
    ['Konser didatangi', entries.filter((x) => x.kind === 'Konser').length],
    ['Kenangan ditulis', entries.length],
    ['Video ditandai', new Set(activity.filter((x) => x.kind === 'video').map((x) => x.item)).size],
    ['Hari bermain trivia', read('scores').filter((x) => x.when.startsWith(year)).length],
    ['Pembelian tercatat', purchases.length],
    ['Belanja koleksi', money(purchases.reduce((a, x) => a + x.price, 0))],
  ]
    .map(([key, n]) => `<div class="between"><span>${key}</span><b>${n}</b></div>`)
    .join('')}<small>Hanya aktivitas yang tercatat di perangkat ini.</small></div>`
}
function logActivity(kind, item) {
  put('activity', [{ kind, item, date: today() }, ...read('activity')].slice(0, 3000))
}
pages.journal = () => {
  const p = read('passport', {}),
    entries = journal(),
    year = today().slice(0, 4)
  const since = p.start ? Math.floor((Date.parse(today()) - Date.parse(p.start)) / day) : null
  main.innerHTML = inner('Paspor fandom', btn('Edit paspor', 'passport', '', 'pill'))
  $('#content').innerHTML =
    clubnav() +
    `<div class="columns section"><section>
 <div class="pass"><img src="/star.svg" width="60" height="60" alt=""><small>ksyncode · Fandom Passport</small>
 <div class="poster">${esc(nickname())}</div>
 <p>${p.start ? 'Stan since ' + dateText(p.start) + ' · ' + num(since) + ' hari' : 'Isi tanggal mulai menjadi penggemar.'}</p>
 ${likes.map((n) => `<span class="stamp">${esc(group(n)?.fandom || n)}</span>`).join('')}
 ${entries
   .filter((x) => x.kind === 'Konser')
   .map((x) => `<p>${dateText(x.date)} · ${esc(x.title)}</p>`)
   .join('')}
 </div><div class="inline">${btn('Kartu penggemar', 'makeCard', 'fan')}${btn('Kartu ulang tahun', 'makeCard', 'birthday')}${btn('Bagikan paspor', 'makeCard', 'passport')}</div>
 <h3>My K-Pop Journey</h3>
 <form id="memory"><div class="formgrid">${selectBox('Jenis kenangan', 'kind', ['Konser', 'Pertama jadi fans', 'Fan project', 'Rilisan', 'Momen lain'])}${field('Tanggal', 'date', today(), 'type="date" required max="' + today() + '"')}</div>
 ${field('Judul atau nama konser', 'title', '', 'required maxlength="120"')}<label>Cerita pribadi<textarea name="note" required maxlength="2500" rows="4"></textarea></label>
 <button class="submit">Simpan kenangan</button></form>
 </section><aside>
 ${selectBox('Tahun rekap', 'year', [...new Set([year, ...entries.map((x) => x.date.slice(0, 4)), ...cards.flatMap((c) => c.history.map((x) => x.date.slice(0, 4))), ...read('activity').map((x) => x.date.slice(0, 4)), ...read('scores').map((x) => x.when.slice(0, 4))])], year)}
 <div id="wrapped">${wrapped(year)}</div>
 <h3>Jurnal pribadi</h3>
 ${entries.map((x) => `<div class="ticket"><small>${dateText(x.date)} · ${esc(x.kind)}</small><h4 translate="no">${esc(x.title)}</h4><p translate="no">${esc(x.note)}</p>${btn('Hapus catatan', 'dropEntry', x.id)}</div>`).join('') || empty('Belum ada catatan. Ceritakan pengalaman konser pertamamu.')}
 </aside></div>`
  $('[name=year]').onchange = (e) => ($('#wrapped').innerHTML = wrapped(e.target.value))
}
actions.passport = () => {
  const p = read('passport', {})
  modal(
    `<h2>Paspor saya</h2><form id="passportForm">${field('Nama panggilan', 'alias', p.alias, 'required maxlength="32"')}${field('Mulai menjadi fans', 'start', p.start, 'type="date" required max="' + today() + '"')}<small>Fandom diambil dari grup yang kamu ikuti. Daftar konser diambil dari jurnal.</small><button class="submit">Simpan paspor</button></form>`,
  )
}
handlers.passportForm = (f) => {
  put('passport', f)
  dialog.close()
  pages.journal()
}
handlers.memory = (f) => {
  put('journey', [{ ...f, id: crypto.randomUUID() }, ...journal()])
  pages.journal()
  toast('Kenangan disimpan')
}
actions.dropEntry = (v) =>
  modal(
    `<h2>Hapus catatan ini?</h2>${btn('Hapus catatan', 'removeEntry', v, 'submit')} ${btn('Batal', 'close')}`,
  )
actions.removeEntry = (v) => {
  put(
    'journey',
    journal().filter((x) => x.id !== v),
  )
  dialog.close()
  pages.journal()
}
actions.makeCard = (type) => {
  const birthday = type === 'birthday',
    p = read('passport', {})
  const label = birthday ? 'Happy Birthday' : type === 'passport' ? 'Fandom Passport' : 'Fan Card'
  modal(`<h2>${label}</h2><div class="formgrid" id="cardForm">
 ${field(birthday ? 'Nama idol' : 'Nama kartu', 'recipient', birthday ? read('bias' + likes[0], '') : nickname(), 'maxlength="42"')}
 ${field(birthday ? 'Ucapan' : 'Fandom', 'tag', birthday ? translate('Selamat ulang tahun!') : likes.map((n) => group(n)?.fandom || n).join(' · '), 'maxlength="96"')}
 ${selectBox('Warna', 'tone', [
   ['#bf2016', 'Merah panggung'],
   ['#151515', 'Hitam'],
   ['#24388b', 'Biru konser'],
 ])}</div>
 <canvas width="1080" height="1350" id="card" aria-label="Pratinjau kartu"></canvas>
 <div class="inline">${btn('Unduh PNG', 'png', '', 'pill')}${btn('Bagikan gambar', 'sendCard')}</div><small>Gunakan gambar ini untuk unggahan Instagram.</small>`)
  function render() {
    const c = $('#card'),
      ctx = c.getContext('2d')
    ctx.fillStyle = $('[name=tone]').value
    ctx.fillRect(0, 0, 1080, 1350)
    ctx.fillStyle = '#fffaf4'
    const text = (s, y, font) => {
      ctx.font = font
      ctx.fillText(s, 74, y, 930)
    }
    text('ksyncode', 125, 'bold 64px Arial')
    text(label, 365, '160px Poster')
    ctx.fillRect(74, 423, 932, 5)
    text($('[name=recipient]').value, 655, '202px Poster')
    text($('[name=tag]').value, 765, 'bold 56px Arial')
    if (type === 'passport')
      journal()
        .filter((x) => x.kind === 'Konser')
        .slice(0, 4)
        .forEach((x, i) => text(dateText(x.date) + '    ' + x.title, 880 + i * 66, '42px Arial'))
    ctx.fillRect(74, 1180, 932, 5)
    text(
      birthday
        ? translate('Dari') + ' ' + nickname()
        : p.start
          ? 'Stan since ' + dateText(p.start)
          : 'K-Pop Fan Zone',
      1268,
      'bold 45px Arial',
    )
  }
  $('#cardForm').oninput = render
  render()
}
const cardBlob = () => new Promise((r) => $('#card').toBlob(r, 'image/png'))
actions.png = async () => download(await cardBlob(), 'ksyncode.png')
actions.sendCard = async () => {
  const file = new File([await cardBlob()], 'ksyncode.png', { type: 'image/png' })
  if (navigator.canShare?.({ files: [file] }))
    try {
      await navigator.share({ files: [file] })
    } catch {}
  else {
    download(file, file.name)
    toast('Gambar diunduh untuk dibagikan.')
  }
}
const games = ['Trivia harian', 'Tebak idol', 'Bias Battle', 'Bias Compatibility', 'Random Bias Picker']
let game = '',
  gameGroup,
  score = 0,
  step = 0,
  round = [],
  personality = []
const shuffle = (xs) => {
  const a = xs.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
pages.play = () => {
  const eligible = groups.filter((g) => members(g).length > 1)
  gameGroup = group(likes[0])?.members.length ? group(likes[0]) : eligible[0]
  main.innerHTML = inner('Permainan')
  $('#content').innerHTML =
    clubnav() +
    `<div class="section">${selectBox(
      'Grup untuk permainan bias',
      'band',
      eligible.map((g) => g.name),
      gameGroup.name,
    )}
 <div class="tabs">${games.map((n) => btn(n, 'game', n)).join('')}</div><div id="quiz" class="quiz"></div></div>`
  $('[name=band]').onchange = (e) => {
    gameGroup = group(e.target.value)
    actions.game(game)
  }
  actions.game(games[0])
}
const choices = (options, fn) =>
  `<div class="tilelist">${options.map((x, i) => btn(x, fn, i)).join('')}</div>`
function question() {
  const r = round[step]
  $('#quiz').innerHTML =
    `<small>${step + 1} / ${round.length} · Skor ${score}</small><h3>${esc(r.text)}</h3>${choices(r.options, 'answer')}`
}
actions.game = (v) => {
  game = v
  step = score = 0
  personality = []
  $$('.tabs [data-do=game]').forEach((b) => b.classList.toggle('selected', b.dataset.v === game))
  const pool = members(gameGroup)
  if (game === games[4]) {
    const picked = shuffle(pool)[0].name
    $('#quiz').innerHTML =
      `<small>${esc(gameGroup.name)}</small><h2 class="poster">${esc(picked)}</h2><div class="tilelist">${btn('Acak kembali', 'game', game, 'pill')}</div>`
  } else if (game === games[3]) compatibility()
  else if (game === games[2]) {
    round = shuffle(pool.map((x) => x.name))
    battle()
  } else {
    if (game === games[0] && read('scores').some((s) => s.when === today())) return leaderboard()
    const pool = groups.filter((g) => g.fandom && members(g).length)
    round = Array.from({ length: 5 }, (_, i) => {
      const g =
        game === games[0]
          ? pool[(Math.floor(Date.parse(today()) / day) + 7 * i) % pool.length]
          : shuffle(pool)[0]
      const member = shuffle(members(g))[0].name
      const field = game === games[0] ? 'fandom' : 'name'
      const others = shuffle(
        pool.filter(
          (x) =>
            x !== g &&
            (game === games[0] ? x.fandom !== g.fandom : !members(x).some((m) => m.name === member)),
        ),
      )
      const options = shuffle([g[field], ...others.slice(0, 3).map((x) => x[field])])
      return {
        text: game === games[0] ? 'Apa nama fandom ' + g.name + '?' : member + ' adalah anggota grup mana?',
        options,
        answer: g[field],
      }
    })
    question()
  }
}
actions.answer = (i) => {
  const r = round[step],
    correct = r.options[i] === r.answer
  if (correct) score++
  step++
  $('#quiz').innerHTML =
    `<h3>${correct ? 'Benar!' : 'Jawaban yang tepat'} ${esc(r.answer)}</h3>${btn(step === 5 ? 'Lihat skor' : 'Pertanyaan berikutnya', 'nextQuiz', '', 'pill')}`
}
actions.nextQuiz = () => {
  if (step < 5) return question()
  if (game === games[0]) {
    if (!read('scores').some((s) => s.when === today()))
      put('scores', [{ name: nickname(), when: today(), score }, ...read('scores')])
    leaderboard()
  } else $('#quiz').innerHTML = `<h2>${score} / 5</h2>${btn('Main lagi', 'game', game)}`
}
function leaderboard() {
  const scores = read('scores'),
    mine = scores.find((s) => s.when === today())
  const shared = list('fans')
    .filter(allowedPost)
    .map((x) => ({ name: x.user, score: x.title.match(/\[Skor\] (\d)\/5/)?.[1], when: x.date.slice(0, 10) }))
    .filter((x) => x.score && x.score <= 5 && x.when === today())
  $('#quiz').innerHTML =
    `<h2>${mine.score} / 5</h2><p>Trivia berikutnya tersedia besok.</p>${external(composeURL('Skor', mine.score + '/5 · ' + today(), 'Trivia harian ksyncode'), 'Bagikan skor di GitHub')}
 <h3>Papan peringkat</h3><small>Hasil di perangkat ini dan kiriman komunitas hari ini. Skor publik dilaporkan sendiri.</small>
 ${[...scores, ...shared]
   .sort((a, b) => b.score - a.score)
   .slice(0, 20)
   .map(
     (s, i) =>
       `<div class="row"><b>${i + 1}</b>${esc(s.name)}<small class="grow">${dateText(s.when)}</small>${s.score}/5</div>`,
   )
   .join('')}`
}
function battle() {
  $('#quiz').innerHTML =
    round.length > 1
      ? '<h3>Siapa pilihanmu?</h3>' + choices(round.slice(0, 2), 'battle')
      : `<h2>${esc(round[0])}</h2>${btn('Ulangi', 'game', game)}`
}
actions.battle = (i) => {
  const pair = round.splice(0, 2)
  round.push(pair[i])
  battle()
}
function compatibility() {
  const questions = [
    ['Tempat favorit saat konser?', 'Festival', 'Tribun', 'Dekat panggung'],
    ['Pilih satu aktivitas', 'Ngobrol', 'Dengarkan album', 'Belajar koreografi'],
    ['Pilih kenangan', 'Foto', 'Tiket', 'Tulisan'],
  ]
  const q = questions[personality.length]
  const pool = members(gameGroup)
  const result = pool[personality.reduce((sum, n) => sum * 3 + Number(n), 0) % pool.length]
  $('#quiz').innerHTML =
    '<small>Kuis hiburan, hasil berdasarkan kombinasi pilihanmu.</small>' +
    (q
      ? '<h3>' + q[0] + '</h3>' + choices(q.slice(1), 'compat')
      : `<h2>${esc(result.name)}</h2>${btn('Coba lagi', 'game', game)}`)
}
actions.compat = (i) => {
  personality.push(i)
  compatibility()
}
