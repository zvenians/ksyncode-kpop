// Only fixed publisher pages can be requested. No visitor URLs or identifying data.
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
}
const refs = {
  BPNCGK: ['BPN.CGK', 2119800],
  SUBCGK: ['SUB.CGK', 1607300],
  KNOCGK: ['KNO.JKTA', 2453900],
  UPGCGK: ['UPG.CGK', 2608800],
  CGKICN: ['CGK.ICN', 4577000],
  CGKBKK: ['CGK.BKK', 3201100],
  CGKKUL: ['JKTA.KUL', 1694784],
  CGKSIN: ['JKTA.SIN', 2167700],
}
const landmarks = {
  GBK: ['gelora-bung-karno-91750701158794', 64398],
  JIS: ['jakarta-international-stadium-91706847954861', 57403],
  ICE: ['indonesia-convention-exhibition-ice-900000001521', 50029],
}
const abroad = {
  ICN: ['KSPO Dome', 'south-korea/landmark/kspo-dome-91729752085797', 300177],
  KUL: ['Bukit Jalil', 'malaysia/area/bukit-jalil-108169', 326544],
  SIN: ['National Stadium', 'singapore/landmark/singapore-national-stadium-6082514', 267141],
  BKK: ['Rajamangala', 'thailand/landmark/rajamangala-stadium-6067846', 56149],
  NRT: ['Tokyo Dome', 'japan/landmark/tokyo-dome-6003112', 230890],
}
const reference = '2026-12-28'
const idr = (s) => Number(s?.replace(/[., ]/g, '')) || 0
async function quote(kind, provider, url, pattern, fallback, scale = 1) {
  let amount = fallback,
    checked = reference,
    live = false
  try {
    const r = await fetch(url, {
      signal: AbortSignal.timeout(5000),
      headers: { 'User-Agent': 'Ksyncode/2.0 (+https://github.com/zvenians/ksyncode-kpop)' },
    })
    if (r.ok) {
      const text = (await r.text())
        .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
        .replace(/<[^>]*>/g, ' ')
        .replace(/&nbsp;|\s+/g, ' ')
      const x = idr(text.match(pattern)?.[1]) * scale
      if (x >= 10000 && x <= 90000000) {
        amount = x
        checked = new Date().toISOString()
        live = true
      }
    }
  } catch {}
  return { kind, provider, url, amount: amount || null, checked: amount ? checked : null, live }
}
async function pair(name, go, back) {
  const [a, b] = await Promise.all([go, back])
  return {
    kind: 'flight',
    provider: name,
    url: a.url,
    returnUrl: b.url,
    amount: a.amount && b.amount ? a.amount + b.amount : null,
    checked: a.checked && b.checked ? [a.checked, b.checked].sort()[0] : null,
    live: a.live && b.live,
    parts: [a.amount, b.amount],
  }
}
function route(from, to) {
  if (!Object.hasOwn(airports, from) || !Object.hasOwn(airports, to) || from === to) return []
  const city = (i) => airports[i].replaceAll(' ', '-'),
    slug = (i) => city(i).toLowerCase()
  const [codes, base] = refs[from + to] || [from + '.' + to, null]
  const air = (a, b) =>
    quote(
      'one',
      'AirAsia',
      'https://www.airasia.com/flights/from-' +
        slug(a) +
        '-' +
        a.toLowerCase() +
        '-to-' +
        slug(b) +
        '-' +
        b.toLowerCase() +
        '/',
      /from IDR\s*([\d.,]{6,})/i,
      a === 'BPN' && b === 'CGK' ? 1307831 : null,
    )
  const tiket = (a, b) =>
    quote(
      'one',
      'tiket.com',
      'https://www.tiket.com/id-id/flights/route/' + slug(a) + '-to-' + slug(b),
      /(?:Mulai dari|Harga termurah|Harga tiket pesawat termurah|Starting from)\s*(?:IDR|Rp)\s*([\d.,]{6,})/i,
      { BPNCGK: 1094340, CGKBPN: 1025340 }[a + b],
    )
  return [
    quote(
      'flight',
      'Traveloka',
      'https://www.traveloka.com/id-id/flight/route/' + city(from) + '-' + city(to) + '.' + codes,
      /Tiket pulang pergi termurah\s*Rp\s*([\d.]{6,})/i,
      base,
    ),
    pair('tiket.com', tiket(from, to), tiket(to, from)),
    pair('AirAsia MOVE', air(from, to), air(to, from)),
  ]
}
module.exports = async (req, res) => {
  const { from, to, place, currency } = req.query
  if (![to, from].every((x) => typeof x === 'string' && (x === 'other' || Object.hasOwn(airports, x))))
    return res.status(400).json({ error: 'Bandara tidak dikenal' })
  const jobs = route(from, to)
  if (abroad[to]) {
    const [area, path, price] = abroad[to]
    jobs.push(
      quote(
        'hotel',
        'Traveloka · ' + area,
        'https://www.traveloka.com/id-id/hotel/' + path,
        /(?:harga mulai|mulai dari)\s*Rp\s*([\d.]{5,})/i,
        price,
      ),
    )
  }
  if (to === 'CGK') {
    if (Object.hasOwn(landmarks, place)) {
      const [slug, base] = landmarks[place]
      jobs.push(
        quote(
          'hotel',
          'Traveloka · ' + place,
          'https://www.traveloka.com/id-id/hotel/indonesia/landmark/' + slug,
          /(?:harga mulai|mulai dari)\s*Rp\s*([\d.]{5,})/i,
          base,
        ),
      )
      if (place === 'GBK')
        jobs.push(
          quote(
            'hotel',
            'tiket.com · Gelora',
            'https://www.tiket.com/id-id/hotel/indonesia/area/gelora-405001620189066718',
            /Mulai Rp\s*(\d+)rb/i,
            200000,
            1000,
          ),
        )
    }
    jobs.push(
      quote(
        'car',
        'Traveloka · Avanza',
        'https://www.traveloka.com/id-id/car-rental/region/jakarta',
        /Avanza\s*Mini MPV\s*Rp\s*([\d.]+)/i,
        300500,
      ),
      quote(
        'car',
        'tiket.com',
        'https://www.tiket.com/id-id/sewa-mobil/daerah/jakarta?currency=IDR',
        /IDR\s*([\d.]{6,})\s*\/hari/i,
        278000,
      ),
    )
  }
  const fx =
    currency !== 'IDR' && /^[A-Z]{3}$/.test(currency)
      ? fetch('https://api.frankfurter.dev/v1/latest?base=' + currency + '&symbols=IDR', {
          signal: AbortSignal.timeout(5500),
        })
          .then((r) => r.json())
          .catch(() => null)
      : null
  const [quotes, conversion] = await Promise.all([Promise.all(jobs), fx])
  res.setHeader('Cache-Control', 'public, s-maxage=21600, stale-while-revalidate=3600')
  res.json({ quotes, fx: conversion?.rates?.IDR || null, fxDate: conversion?.date, checked: new Date() })
}
