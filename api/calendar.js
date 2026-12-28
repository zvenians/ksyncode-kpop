const groups = require('../public/groups.json')
const day = 86400000
const stamp = (d) => new Date(d).toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'
const text = (value) =>
  String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/[,;]/g, '\\$&')
function fold(value) {
  let out = '',
    line = ''
  for (const ch of value) {
    if (Buffer.byteLength(line + ch) > 73) {
      out += line + '\r\n '
      line = ''
    }
    line += ch
  }
  return out + line
}
function event(e) {
  const fields = [
    'BEGIN:VEVENT',
    'UID:' + text(e.id) + '@ksyncode-kpop.vercel.app',
    'DTSTAMP:' + stamp(Date.now()),
    'SUMMARY:' + text(e.title),
    'LOCATION:' + text(e.location),
  ]
  if (e.source_url?.startsWith('https://')) fields.push('DESCRIPTION:' + text(e.source_url))
  if (/^\d\d:\d\d/.test(e.time_kst)) {
    const t = Date.parse(e.date + 'T' + e.time_kst.slice(0, 5) + ':00+09:00')
    fields.push('DTSTART:' + stamp(t), 'DTEND:' + stamp(t + 3600000))
  } else
    fields.push(
      'DTSTART;VALUE=DATE:' + e.date.replaceAll('-', ''),
      'DTEND;VALUE=DATE:' + stamp(Date.parse(e.end_date || e.date) + day).slice(0, 8),
    )
  if (e.confirmed === false) fields.push('STATUS:TENTATIVE')
  if (e.type === 'ticketing')
    fields.push(
      'BEGIN:VALARM',
      'TRIGGER:-PT30M',
      'ACTION:DISPLAY',
      'DESCRIPTION:Penjualan tiket',
      'END:VALARM',
    )
  fields.push('END:VEVENT')
  return fields
}
module.exports = async (req, res) => {
  const g = groups.find((x) => x.name === req.query.group)
  if (!g) return res.status(400).json({ error: 'Grup tidak ditemukan' })
  try {
    const r = await fetch('https://www.kpopcal.com/api/events.json', {
      signal: AbortSignal.timeout(9000),
      headers: { 'User-Agent': 'Ksyncode/2.0 (+https://github.com/zvenians/ksyncode-kpop)' },
    })
    if (!r.ok) throw Error()
    const rows = require('../lib/schedule')(await r.json()).filter((e) => e.artist?.name === g.full)
    const data = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//ksyncode//KPop Calendar ID//ID',
      'X-WR-CALNAME:' + text(g.name) + ' · ksyncode',
      'X-WR-CALDESC:Adaptasi K-Pop Calendar (CC BY 4.0) https://www.kpopcal.com/data',
      ...rows.flatMap(event),
      'END:VCALENDAR',
      '',
    ]
    res.setHeader('Content-Type', 'text/calendar; charset=utf-8')
    res.setHeader('Cache-Control', 'public, s-maxage=1800')
    res.setHeader('Content-Disposition', 'inline; filename="ksyncode.ics"')
    res.end(data.map(fold).join('\r\n'))
  } catch {
    res.status(503).json({ error: 'Jadwal tidak dapat diperbarui' })
  }
}
