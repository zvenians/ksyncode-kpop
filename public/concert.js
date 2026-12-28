'use strict'
const airports = {
  BPN: 'Balikpapan',
  CGK: 'Jakarta',
  SUB: 'Surabaya',
  UPG: 'Makassar',
  KNO: 'Medan',
  DPS: 'Bali',
  ICN: 'Seoul',
  SIN: 'Singapore',
  KUL: 'Kuala Lumpur',
  BKK: 'Bangkok',
  NRT: 'Tokyo',
  HKG: 'Hong Kong',
  MNL: 'Manila',
  SYD: 'Sydney',
  MEL: 'Melbourne',
  TPE: 'Taipei',
  KIX: 'Osaka',
  YIA: 'Yogyakarta',
  PDG: 'Padang',
  PKU: 'Pekanbaru',
  PLM: 'Palembang',
  BDJ: 'Banjarmasin',
  LOP: 'Lombok',
  SRG: 'Semarang',
  other: 'Kota lain',
}
const currencies = {
  ICN: 'KRW',
  SIN: 'SGD',
  KUL: 'MYR',
  BKK: 'THB',
  NRT: 'JPY',
  HKG: 'HKD',
  MNL: 'PHP',
  MEL: 'AUD',
  SYD: 'AUD',
  TPE: 'TWD',
  KIX: 'JPY',
  other: 'USD',
}
const reminderTypes = ['Membership', 'Presale', 'Penjualan umum', 'Voting', 'Konser', 'Rilis']
const labels = {
  ticket: 'Tiket konser',
  fee: 'Pajak dan admin',
  flight: 'Pesawat PP',
  hotel: 'Kamar per malam',
  car: 'Mobil per hari',
  transit: 'Angkutan per perjalanan',
  ride: 'Ojek atau taksi per perjalanan',
  airport: 'Transfer bandara PP',
  food: 'Konsumsi',
  merch: 'Merchandise',
}
const mapUrl = (place) => 'https://www.google.com/maps/search/?api=1&query=' + enc(place)
const searchWeb = (s) => 'https://www.google.com/search?q=' + enc(s)
const seatTypes = ['VIP', 'Platinum', 'CAT 1', 'CAT 2', 'CAT 3']
function ticketGuide(e) {
  if (!e || !/jakarta/i.test(e.location)) return
  if (belongs(e, 'BTS') && /^2026-12-2[679]/.test(e.date))
    return {
      url: 'https://www.tiket.com/id-id/stories/top-facts/harga-tiket-bts',
      credit: 'tiket.com',
      seats: seatTypes,
      values: [4500, 3650, 2800, 2300, 1800],
      vip: 'Soundcheck, lanyard, dan kartu VIP.',
    }
  if (belongs(e, 'BIGBANG') && e.date === '2027-01-16')
    return {
      url: 'https://tirto.id/link-war-tiket-konser-bigbang-jakarta-2027-daftar-harga-hCQR',
      credit: 'Tirto',
      seats: [
        'Ultimate VIP · Standing',
        'Diamond VIP · Seated',
        'Gold VIP · Seated',
        'CAT 1 A/B',
        'CAT 2',
        'CAT 3',
        'CAT 4',
        'CAT 5 A/B',
        'CAT 6 A/B · Restricted',
        'CAT 7 A/B · Restricted',
      ],
      values: [6500, 6000, 5500, 4750, 3750, 2850, 2550, 2250, 1850, 1550],
    }
  if (belongs(e, 'ENHYPEN') && e.date === '2027-01-23')
    return {
      url: 'https://www.detik.com/pop/korean-wave/d-8566717/daftar-harga-benefit-jadwal-war-tiket-konser-enhypen-jakarta-2027/amp',
      credit: 'detikPop',
      seats: [
        'VIP A/B · Standing',
        'CAT 1',
        'CAT 2 A/B/C',
        'CAT 3',
        'CAT 4',
        'CAT 5',
        'CAT 6 A/B',
        'CAT 7 A/B',
      ],
      values: [3650, 3450, 3250, 2950, 2750, 2250, 1850, 1450],
      fee: 0.16,
      vip: 'Soundcheck, hadiah, lanyard, dan jalur khusus.',
    }
}
function showEvent(e) {
  const n = e.artist_slug?.name
  modal(`<h2>${esc(types[e.type] || 'Agenda')}</h2><h4>${esc(eventText(e, 'title'))}</h4><p>${dateText(e.date, 'full')} ${esc(e.clock || '')} ${esc(eventText(e, 'location'))}</p>
 ${e.utc ? `<time datetime="${esc(e.utc)}">${countdown(e.utc)}</time>` : ''}
 <p translate="no">${esc(eventText(e, 'description'))}</p>${e.title_ko ? detail('Judul Korea dan terjemahan', `<p lang="ko">${esc(e.title_ko)}</p>${btn('Terjemahkan ke Indonesia', 'translate', e.title_ko)}`) : ''}
 <div class="inline">${group(n) ? `<a class="under" href="${artistURL(n)}">${esc(n)}</a>` : ''}${external(e.source, 'Sumber acara')}${external(calendar(e), 'Google Calendar')}${btn('Ingatkan saya', 'remind', rows.push(e) - 1)}${isConcert(e) ? `<a class="pill" href="#trip/${enc(key(e))}">Rencanakan konser</a>` : ''}</div>`)
}
actions.translate = async (v, b) => {
  const lang = language === 'en' ? 'en' : 'id'
  const p = document.createElement('p')
  b.replaceWith(p)
  p.textContent = 'Menerjemahkan…'
  try {
    const d = await (
      await fetch('https://api.mymemory.translated.net/get?langpair=ko%7C' + lang + '&q=' + enc(v), {
        signal: AbortSignal.timeout(7000),
      })
    ).json()
    if (Number(d.responseStatus) !== 200 || !d.responseData?.translatedText) throw Error()
    p.textContent = 'Terjemahan otomatis · ' + d.responseData.translatedText
  } catch {
    p.innerHTML = external(
      'https://translate.google.com/?sl=ko&tl=' + lang + '&text=' + enc(v) + '&op=translate',
      'Buka terjemahan Indonesia',
    )
  }
}
actions.remind = (v) => {
  const e = rows[v] || {}
  const d = e.utc
    ? new Date(Date.parse(e.utc) - new Date(e.utc).getTimezoneOffset() * 60000).toISOString().slice(0, 16)
    : ''
  modal(
    `<h2>Pengingat</h2><form id="reminder">${selectBox('Jenis', 'type', reminderTypes, e.type === 'ticketing' ? 'Presale' : isConcert(e) ? 'Konser' : 'Rilis')}${field('Acara', 'title', e.title, 'required maxlength="180"')}${field('Waktu pengingat di perangkat', 'date', d, 'required type="datetime-local"')}${field('Tautan resmi', 'url', e.source, 'type="url" pattern="https://.+"')}<button class="submit">Simpan pengingat</button></form>`,
  )
}
handlers.reminder = (f) => {
  const utc = new Date(f.date).toISOString()
  const e = { ...f, utc, source: f.url, date: f.date.slice(0, 10), id: crypto.randomUUID() }
  put('reminders', [e, ...read('reminders')])
  modal(
    `<h2>Pengingat tersimpan</h2><p>Jadwal pribadi ada di Radar. Tambahkan juga ke kalender perangkat agar tetap teringat ketika situs tertutup.</p>${external(calendar(e), 'Tambahkan ke Google Calendar')}`,
  )
  if (page === 'radar') pages.radar()
}
const planLinks = () =>
  read('trips').length
    ? detail(
        'Rencana tersimpan',
        read('trips')
          .map(
            (t) =>
              `<div class="between"><a class="under" href="#trip/${enc(t.id)}">${esc(t.name)} · ${dateText(t.show)}</a>${btn('Hapus', 'forgetTrip', t.id)}</div>`,
          )
          .join(''),
      )
    : ''
actions.forgetTrip = (v) => {
  put(
    'trips',
    read('trips').filter((t) => t.id !== v),
  )
  if (page === 'mine') pages.mine()
  else $('#plans').innerHTML = planLinks()
}
const amountField = (key, label = labels[key], def = '') =>
  field(
    label,
    key,
    plan[key] ?? def,
    'type="number" min="0" max="999999999999" step="any" inputmode="decimal"',
  )
let plan = {},
  currentEvent,
  quotes = [],
  fx,
  sequence = 0,
  priceTimer
function showItinerary() {
  const e = currentEvent
  $('.itinerary').innerHTML =
    `<strong>${dateText(plan.show, 'full')} ${e?.end_date ? ' / ' + dateText(e.end_date) : ''} ${esc(e?.clock)}</strong><p>${esc(eventText(e, 'location') || plan.venue || 'Venue menyusul')}</p>`
  const picker = $('[name=showPicker]')
  picker.selectedOptions[0].dataset.caption = eventText(e, 'title') || plan.name
  syncPicker(picker)
}
function zonesDiagram(seats) {
  const n = seats.length
  return detail(
    'Lihat kategori di denah',
    `<small>Ilustrasi zona untuk membandingkan harga. Cek posisi kursi di denah resmi.</small>
 <div class="seatmap"><strong>Panggung</strong>${seats.map((s, i) => `<button type="button" data-do="seat" data-v="${i}" aria-label="${esc(s)}" style="--pos:${i};--count:${n}">${esc(s.split(' · ')[0])}</button>`).join('')}</div>`,
  )
}
function estimate(v) {
  const n = Math.max(1, Number(v.people)),
    rooms = Number(v.rooms),
    nights = (Date.parse(v.back) - Date.parse(v.depart)) / day
  if (!isFinite(nights) || nights < 0 || nights > 365 || !n || !rooms) return null
  const items = ['ticket', 'fee', 'food', 'merch']
  if (v.from !== v.to || v.to === 'other') items.push('flight', 'airport')
  if (nights && v.stay === 'Hotel') items.push('hotel')
  if (v.mode !== 'walk') items.push(v.mode)
  const multiples = {
    hotel: (nights * rooms) / n,
    car: Math.max(nights, 1) / n,
    transit: +v.rides,
    ride: +v.rides,
  }
  const missing = items.filter((k) => v[k] === '' || v[k] == null)
  const lines = items.map((k) => [k, missing.includes(k) ? null : Number(v[k]) * (multiples[k] ?? 1)])
  const total = lines.reduce((sum, x) => sum + (x[1] || 0), 0)
  const left = Math.max(0, total - Number(v.fund || 0))
  const weeks = Math.ceil((Date.parse(v.show) - Date.parse(today())) / day / 7)
  return { lines, total, left, weeks, missing, nights, n }
}
function budget() {
  const form = $('#budget')
  if (!form) return
  const v = Object.fromEntries(new FormData(form))
  const result = estimate(v)
  for (const k of Object.keys(labels)) {
    const input = form.elements[k]
    input.parentElement.hidden = !result?.lines.some(([key]) => key === k) && !!result
  }
  $('#cost').innerHTML = !result
    ? '<p>Isi tanggal pergi dan pulang yang valid, maksimal 365 malam.</p>'
    : `<div class="ticket">
 <small>${result.nights} malam · ${result.n} orang · ${v.rooms} kamar</small>
 <h3>${result.missing.length ? 'Subtotal' : 'Estimasi'} per orang</h3><strong>${money(result.total)}</strong>
 ${result.lines.map(([k, val]) => `<div class="between"><span>${esc(labels[k].split(' per ')[0])}</span><b>${val == null ? 'Belum diisi' : money(val)}</b></div>`).join('')}
 <p>Rombongan · ${money(result.total * result.n)}</p>
 ${result.missing.length ? `<small>Belum termasuk ${result.missing.map((k) => labels[k]).join(', ')}. Isi 0 jika gratis.</small>` : ''}
 <h3>${result.weeks > 0 ? money(Math.ceil(result.left / result.weeks)) + ' / minggu' : money(result.left) + ' tersisa'}</h3><small>Target dari biaya yang sudah diisi. ${result.weeks > 0 ? result.weeks + ' minggu menuju konser.' : ''} Siapkan dana tiket sebelum presale.</small></div>`
  $('#conversion').textContent =
    v.localPrice && v.currency === 'IDR'
      ? money(+v.localPrice)
      : fx && v.localPrice
        ? money(+v.localPrice * fx)
        : ''
  if (v.to === 'CGK' && v.mode === 'ride' && v.distance > 0) {
    const low = Math.max(10200, v.distance * 2550),
      high = Math.max(11200, v.distance * 2800)
    $('#ojek').innerHTML =
      `<p>Acuan motor Jabodetabek · ${money(low)} sampai ${money(high)} per perjalanan. Biaya aplikasi dapat berbeda.</p>${external('https://jdih.kemenhub.go.id/api/media?data=Fho1967SU50KeVb6NRIJpK8Qie73hn1RX48Y95k6CcAp4p8JxYbTboQ48ZQxOhCLbC8W8rf5AHrkr4DsAcFFrTvw4uQoJe6rlGT8LTX0WiFEI9KwVh1owc3TJ95BkyO3sfI2BDS1bJu3pqd4lueqZfY74pKXlawH36Zsj73SV3tYveB83xCR3FYS4PFHPCgIwWnEs7BRh8iY4MWBnK5Mr9nlOB8S#page=7', 'Kemenhub · Zona II')} ${btn('Pakai batas atas', 'ojek', high)}`
  } else $('#ojek').replaceChildren()
  form.elements.distance.parentElement.hidden = v.to !== 'CGK' || v.mode !== 'ride'
  form.elements.place.parentElement.hidden = v.to !== 'CGK' || v.stay !== 'Hotel'
  form.elements.rooms.parentElement.hidden = v.stay !== 'Hotel'
  form.elements.rides.parentElement.hidden = !['ride', 'transit'].includes(v.mode)
}
function prices() {
  const target = $('#prices'),
    form = $('#budget')
  if (!target || !form) return
  const v = Object.fromEntries(new FormData(form))
  const available = quotes.filter(
    (x) =>
      (x.kind !== 'hotel' || v.stay === 'Hotel') &&
      (v.to !== v.from || !['flight', 'airport'].includes(x.kind)),
  )
  target.innerHTML =
    available
      .map(
        (x) => `<div class="row"><div class="grow"><small>${labels[x.kind]} · ${esc(x.provider)}</small>
 <b>${x.amount ? money(x.amount) : 'Cek di penyedia'}</b>
 <small>${x.live ? 'Harga publik dibaca ' + dateText(x.checked) : x.checked ? 'Referensi ' + dateText(x.checked) : 'Harga belum tersedia'}${x.parts ? ' · Pergi ' + (x.parts[0] ? money(x.parts[0]) : '?') + ' / pulang ' + (x.parts[1] ? money(x.parts[1]) : '?') : ''}</small>
 <div class="inline">${external(x.url, x.returnUrl ? 'Pergi' : 'Sumber')}${external(x.returnUrl, 'Pulang')}${x.amount ? btn('Pakai harga', 'usePrice', quotes.indexOf(x)) : ''}</div></div></div>`,
      )
      .join('') || '<p>Harga belum tersedia untuk pilihan ini. Masukkan tarif dari penyedia.</p>'
}
async function updateQuotes() {
  const id = ++sequence,
    form = $('#budget')
  if (!form) return
  const v = Object.fromEntries(new FormData(form)),
    place = v.place
  $('#prices').textContent = 'Mengecek harga publik…'
  fx = null
  quotes = []
  $('#fx').textContent = ''
  budget()
  const params = new URLSearchParams({ from: v.from, to: v.to, place, currency: v.currency })
  try {
    const d = await api('prices?' + params)
    if (id !== sequence || !form.isConnected) return
    quotes = d.quotes
    fx = d.fx
    if (v.currency !== 'IDR')
      $('#fx').innerHTML = fx
        ? `1 ${v.currency} = ${num(fx)} IDR · ${external('https://frankfurter.dev/', 'Frankfurter')} ${dateText(d.fxDate)}`
        : 'Kurs belum tersedia.'
  } catch {
    if (id !== sequence || !form.isConnected) return
    $('#fx').textContent = 'Tarif daring belum dapat dimuat.'
  }
  if (v.to === 'CGK')
    quotes.push(
      {
        kind: 'transit',
        amount: 10000,
        provider: 'Batas tarif integrasi Jakarta per perjalanan',
        url: 'https://www.jakarta.go.id/transjakarta',
        checked: '2026-12-28',
      },
      {
        kind: 'airport',
        amount: 140000,
        provider: 'KA Bandara eksekutif CGK ke Manggarai PP · acuan lama',
        url: 'https://www.railink.co.id/news-event/U2FsdGVkX18d2Yvj%2BRZQ69M7ysYuszCqO4NIm60k0%2Fs%3D',
        checked: '2026-12-28',
      },
      {
        kind: 'ride',
        provider: 'Gojek · tarif dinamis',
        url: 'https://www.gojek.com/id-id/help/gocar/penetapan-harga-dinamis-untuk-transportasi',
      },
    )
  if (v.to === 'ICN' && v.currency === 'KRW' && fx)
    quotes.push({
      kind: 'transit',
      amount: Math.round(1550 * fx),
      provider: 'Seoul Metro · tarif dasar 1.550 KRW',
      url: 'https://english.seoul.go.kr/policy/transportation/modes-of-transport/subway/',
      checked: '2026-12-28',
    })
  const sorted = quotes
    .filter((x) => x.amount)
    .sort((a, b) => Number(!!b.live) - Number(!!a.live) || a.amount - b.amount)
  let stale = false
  for (const k of ['flight', 'hotel', 'car', 'transit', 'airport']) {
    const input = form.elements[k],
      x = sorted.find((q) => q.kind === k)
    if (
      x &&
      (!input.value || input.dataset.auto === 'yes') &&
      (k !== 'hotel' || v.to === 'CGK' || match(v.venue, x.provider.split(' · ')[1]))
    ) {
      input.value = x.amount
      input.dataset.auto = 'yes'
      input.title = x.provider
    } else if (!x && input.value && input.dataset.auto === 'yes') {
      input.value = ''
      input.removeAttribute('title')
      stale = true
    }
  }
  if (stale) toast('Tarif terbaru belum tersedia. Angka otomatis sebelumnya dihapus.')
  prices()
  budget()
}
actions.usePrice = (v) => {
  const x = quotes[v],
    f = $('#budget').elements
  f[x.kind].value = x.amount
  f[x.kind].dataset.auto = 'no'
  if (['car', 'transit', 'ride'].includes(x.kind)) {
    f.mode.value = x.kind
    syncPicker(f.mode)
  }
  budget()
  toast('Harga diterapkan')
}
actions.priceRefresh = updateQuotes
actions.ojek = (v) => {
  $('#budget').elements.ride.value = v
  budget()
}
actions.seat = (v, b) => {
  const form = $('#budget'),
    i = Number(v),
    guide = ticketGuide(currentEvent)
  form.elements.category.value = (guide?.seats || seatTypes)[i]
  form.elements.ticket.value = guide ? guide.values[i] * 1000 : ''
  form.elements.benefit.value = i === 0 && guide?.vip ? guide.vip : ''
  if (guide?.fee) form.elements.fee.value = Math.round(form.elements.ticket.value * guide.fee)
  $$('#budget [data-do=seat]').forEach((el) => {
    el.classList.toggle('selected', el.dataset.v === String(i))
    el.setAttribute('aria-pressed', el.dataset.v === String(i))
  })
  $('#seatInfo').textContent = guide
    ? guide.fee
      ? 'Pajak 10% dan biaya platform 6% sudah dihitung.'
      : 'Belum termasuk pajak dan biaya layanan.'
    : 'Isi harga dan manfaat kategori sesuai denah promotor.'
  budget()
}
handlers.budget = (f, form) => {
  if (!estimate(f) || f.depart > f.show || f.back < f.show)
    return toast('Rentang perjalanan harus mencakup konser.')
  const record = {
    ...f,
    id: plan.id,
    source: currentEvent?.source || plan.source,
    auto: Object.keys(labels).filter((k) => form.elements[k].dataset.auto === 'yes'),
  }
  if (put('trips', [record, ...read('trips').filter((t) => t.id !== record.id)])) {
    toast('Rencana disimpan')
    location.hash = 'concert'
  }
}
// Keep the user's current budget draft across an upstream change. Never overwrite the saved trip on refresh.
async function checkTrip(manual = false) {
  const form = $('#budget'),
    event = currentEvent
  if (!form || !event) return
  const feed = await fetchFeed('agenda', manual)
  if (!form.isConnected) return
  if (feed.failed) {
    if (manual) toast('Jadwal belum bisa dicek. Coba lagi nanti.')
    return
  }
  const revised = events().find((e) => key(e) === key(event) && isConcert(e))
  if (!revised) {
    $('#tripUpdate').textContent = 'Jadwal tidak ditemukan. Periksa pengumuman sebelum memesan.'
    return
  }
  if (eventSig(revised) === eventSig(event)) {
    if (manual) toast('Jadwal sudah sesuai dengan sumber.')
    return
  }
  const draft = {
    ...Object.fromEntries(new FormData(form)),
    id: plan.id,
    source: event.source,
    auto: Object.keys(labels).filter((k) => form.elements[k].dataset.auto === 'yes'),
  }
  pages.trip(draft)
}
actions.checkTrip = () => checkTrip(true)
setInterval(() => {
  if (page === 'trip' && !document.hidden) checkTrip()
}, 1800000)
pages.trip = (draft) => {
  const shows = events().filter(isConcert)
  const savedPlan = draft || read('trips').find((t) => t.id === arg)
  const next = shows.filter(upcoming)
  const e =
    shows.find((e) => key(e) === (draft?.id || arg)) ||
    shows.find((e) => savedPlan?.source && e.source === savedPlan.source && e.title === savedPlan.name) ||
    (!arg && (next.find((e) => /indonesia|jakarta|bsd/i.test(e.location)) || next[0]))
  if (!e && !savedPlan) {
    main.innerHTML = inner('Rencana konser', '<a class="under" href="#concert">Kembali ke konser</a>')
    $('#content').innerHTML =
      empty('Jadwal tidak ditemukan. Pilih konser lain atau muat ulang.') + status('agenda')
    return
  }
  currentEvent = e
  const loc = e?.location || savedPlan?.venue || ''
  const to =
    Object.keys(airports).find((k) => match(loc, airports[k])) ||
    (/singapura/i.test(loc)
      ? 'SIN'
      : /tangerang|bsd/i.test(loc)
        ? 'CGK'
        : /bulacan/i.test(loc)
          ? 'MNL'
          : /incheon|goyang/i.test(loc)
            ? 'ICN'
            : 'other')
  const show = e?.date || savedPlan.show,
    id = savedPlan?.id || key(e),
    old = savedPlan || read('trips').find((t) => t.id === id)
  const moved = old && (old.venue !== loc || old.show !== show)
  plan = {
    from: to === 'CGK' ? 'BPN' : 'CGK',
    currency: currencies[to] || 'IDR',
    ...old,
    id,
    to,
    name: e?.title || old.name,
    show,
    venue: loc,
  }
  if (!old || moved) {
    Object.assign(plan, {
      depart: show,
      back: iso(Date.parse(e?.end_date || show) + day),
      place: /BSD/i.test(loc)
        ? 'ICE'
        : /jakarta international stadium/i.test(loc)
          ? 'JIS'
          : /gelora|gbk|senayan/i.test(loc)
            ? 'GBK'
            : '',
    })
    for (const k of old?.auto || []) delete plan[k]
  }
  const guide = ticketGuide(e)
  const promoter =
    guide &&
    {
      Tirto: 'https://bigbanginjakarta.com/',
      detikPop: 'https://enhypeninjakarta.com/',
      'tiket.com': 'https://weverse.io/bts/notice/36777',
    }[guide.credit]
  const choices = [...new Set([e, ...next])]
    .filter(Boolean)
    .map((x) => [key(x), dateText(x.date) + ' · ' + eventText(x, 'title') + ' · ' + eventText(x, 'location')])
  if (!e) choices.unshift([id, plan.name])
  const options = Object.entries(airports).map(([k, v]) => [k, v + (k === 'other' ? '' : ' · ' + k)])
  const boxes = [
    'Tiket dan identitas',
    'Membership atau bukti presale',
    'Cek barang yang diizinkan venue',
    'Cek rute pulang',
    'Siapkan lightstick',
    'Pelajari fanchant',
  ]
  main.innerHTML = inner('Rencana konser', '<a class="under" href="#concert">Kembali ke konser</a>')
  $('#content').innerHTML = `<div class="split"><section>
 ${selectBox('Pilih konser', 'showPicker', choices, e ? key(e) : id)}
 <div class="itinerary"></div>
 <p role="alert" id="tripUpdate">${moved || draft ? 'Jadwal berubah. Cek ulang perjalanan sebelum menyimpan.' : !e ? 'Acara tidak ada di jadwal terbaru. Ini salinan tersimpan.' : ''}</p>
 <div class="inline">${external(e?.source, 'Pengumuman acara')} ${btn('Pengingat presale', 'remind', rows.push({ ...e, type: 'ticketing', utc: null }) - 1)}${e ? btn('Periksa perubahan jadwal', 'checkTrip') : ''}</div>
 <form id="budget">
 ${['name', 'venue', 'show'].map((k) => `<input type="hidden" name="${k}" value="${esc(plan[k])}">`).join('')}
 <fieldset><legend>Perjalanan dan penginapan</legend>
 <div class="formgrid">
 ${selectBox('Asal', 'from', options, plan.from)}${to === 'other' ? selectBox('Bandara tujuan', 'to', options, old?.to || to) : `<input type="hidden" name="to" value="${to}">`}${amountField('fund', 'Tabungan pribadi (Rp)', 0)}
 ${field('Kota keberangkatan', 'otherFrom', plan.otherFrom, 'maxlength="100"')}
 ${field('Berangkat', 'depart', plan.depart, `type="date" max="${show}" required`)}${field('Pulang', 'back', plan.back, `type="date" min="${show}" required`)}
 ${field('Orang', 'people', plan.people || 1, 'type="number" min="1" max="100" required')}${field('Kamar bersama', 'rooms', plan.rooms || 1, 'type="number" min="1" max="100" required')}
 ${selectBox('Menginap', 'stay', ['Hotel', 'Tanpa hotel'], plan.stay)}${selectBox(
   'Area hotel Jakarta',
   'place',
   [
     ['', 'Pilih area'],
     ['GBK', 'Gelora Bung Karno'],
     ['JIS', 'JIS'],
     ['ICE', 'ICE BSD'],
   ],
   plan.place,
 )}
 </div>
 ${detail('Peta dan transportasi', '<div class="inline" id="travelLinks"></div>')}
 </fieldset><fieldset><legend>Tiket dan tempat duduk</legend>
 <small>${guide ? 'Cek denah dan ketersediaan tiket di sumber.' : 'Skema kategori untuk simulasi. Cocokkan letak kursi dengan denah resmi penyelenggara.'}</small>
 ${guide ? `<div class="inline">${external(guide.url, 'Harga tiket · ' + guide.credit)}${external(promoter, guide.credit === 'tiket.com' ? 'Weverse' : 'PK Entertainment')}</div>` : ''}
 ${zonesDiagram(guide?.seats || seatTypes)}
 <div class="seats">${(guide?.seats || seatTypes).map((t, i) => `<button type="button" data-do="seat" data-v="${i}" aria-pressed="${t === plan.category}" class="between ${t === plan.category ? 'selected' : ''}"><span>${esc(t)}</span>${guide ? '<span>' + money(guide.values[i] * 1000) + '</span>' : ''}</button>`).join('')}</div>
 <p id="seatInfo"></p><div class="formgrid">${field('Kategori', 'category', plan.category)}${field('Benefit', 'benefit', plan.benefit)}</div>
 </fieldset><fieldset><legend>Anggaran rupiah</legend>
 <p>Harga per orang, kecuali kamar dan sewa mobil yang dibagi rombongan. Pilih satu moda untuk perjalanan lokal.</p>
 <div class="formgrid">
 ${selectBox(
   'Moda lokal',
   'mode',
   [
     ['transit', 'Angkutan umum'],
     ['ride', 'Ojek / taksi'],
     ['car', 'Sewa mobil'],
     ['walk', 'Jalan kaki'],
   ],
   plan.mode,
 )}
 ${field('Jumlah perjalanan lokal', 'rides', plan.rides || 2, 'type="number" min="1" required')}
 ${field('Jarak motor sekali jalan (km)', 'distance', plan.distance, 'type="number" min="0" max="500" step="any"')}
 <div id="ojek" class="full"></div></div>
 <div class="ledger">
 ${Object.keys(labels)
   .map((k) => amountField(k, labels[k], ['food', 'merch'].includes(k) ? 0 : ''))
   .join('')}
 </div>
 ${detail('Konversi harga ke rupiah', `<div class="formgrid">${selectBox('Mata uang', 'currency', ['IDR', 'KRW', 'SGD', 'MYR', 'THB', 'JPY', 'HKD', 'PHP', 'AUD', 'USD', 'EUR', 'GBP', 'TWD'], plan.currency)}${amountField('localPrice', 'Harga lokal')}</div><span id="fx"></span><strong id="conversion"></strong>`)}
 </fieldset><button class="submit">Simpan rencana</button></form>
 <h3>Menjelang konser</h3>
 ${boxes.map((t, i) => `<label><input type="checkbox" data-check="${i}" ${read('prep' + plan.id).includes(String(i)) ? 'checked' : ''}>${t}</label>`).join('')}
 <div class="inline">${external('https://www.youtube.com/results?search_query=' + enc((e?.artist_slug?.name || plan.name) + ' official fanchant guide'), 'Panduan fanchant')}<a class="under" href="#fans/${enc(id)}">Cari teman nonton</a></div>
 ${detail('Barang bawaan dan keamanan tiket', '<p>Periksa batas ukuran tas, kebijakan kamera, baterai, dan minuman pada pengumuman venue. Konfirmasi penjual lewat kanal artis atau promotor. Hindari transfer ke rekening pribadi dan jangan unggah QR tiket.</p>')}
 </section><aside><div id="cost" aria-live="polite"></div><h2>Acuan harga</h2>
 <p>Harga umum untuk rute atau area, tanpa jaminan ketersediaan pada tanggalmu. Tarif otomatis mengutamakan data publik yang berhasil dibaca, lalu referensi tersimpan. Sesuaikan jika ada harga baru.</p>
 ${btn('Periksa tarif', 'priceRefresh')}<div id="prices"></div></aside></div>`
  const f = $('#budget')
  showItinerary()
  $('[name=showPicker]').onchange = (ev) => {
    location.hash = 'trip/' + enc(ev.target.value)
  }
  if (guide && !old) actions.seat(guide.seats.length - 1, $('.seats button:last-child'))
  function links() {
    const v = f.elements.venue.value || airports[f.elements.to.value]
    const custom = f.elements.from.value === 'other'
    f.elements.otherFrom.parentElement.hidden = !custom
    f.elements.otherFrom.required = custom
    const from = custom ? f.elements.otherFrom.value : airports[f.elements.from.value],
      to = f.elements.to.value
    const destination = to === 'other' ? v : airports[to]
    $('#travelLinks').innerHTML =
      external(mapUrl(v), 'Peta venue') +
      external(mapUrl('hotel near ' + v), 'Hotel sekitar') +
      external(
        promoter || searchWeb(f.elements.name.value + ' promotor official tickets seating plan'),
        'Promotor & tiket',
      ) +
      external('https://www.google.com/maps/dir/?api=1&destination=' + enc(v), 'Rute ke venue') +
      (f.elements.from.value !== to
        ? external(
            'https://www.google.com/travel/flights?q=' +
              enc(from + ' to ' + destination + ' ' + f.elements.depart.value + ' ' + f.elements.back.value),
            'Penerbangan sesuai tanggal',
          )
        : '')
  }
  for (const k of plan.auto || []) if (f.elements[k]) f.elements[k].dataset.auto = 'yes'
  f.oninput = (e) => {
    e.target.dataset.auto = 'no'
    budget()
    links()
  }
  f.onchange = (e) => {
    const k = e.target.name
    if (k === 'to') {
      f.elements.currency.value = currencies[e.target.value] || 'IDR'
      f.elements.place.value = ''
      syncPicker(f.elements.currency)
      syncPicker(f.elements.place)
    }
    if (['from', 'to', 'place', 'currency', 'depart', 'back'].includes(k)) {
      if (['from', 'to', 'place'].includes(k))
        for (const name of ['flight', 'hotel', 'transit', 'car', 'airport', 'ride']) {
          if (k === 'to' || (k === 'from' && name === 'flight') || (k === 'place' && name === 'hotel'))
            f.elements[name].value = ''
        }
      updateQuotes()
    } else {
      prices()
      budget()
    }
  }
  $$('[data-check]').forEach((b) => (b.onchange = () => toggle('prep' + plan.id, b.dataset.check)))
  links()
  updateQuotes()
  clearInterval(priceTimer)
  priceTimer = setInterval(() => {
    if (!f.isConnected) clearInterval(priceTimer)
    else if (!document.hidden) updateQuotes()
  }, 6 * 3600000)
}
