module.exports = async (req, res) => {
  try {
    const { hostname, pathname } = new URL(req.query.url)
    const handle = pathname.match(/^\/(?:[a-z]{2}\/)?products\/([\w-]+)\/?$/)?.[1]
    if (
      !handle ||
      !['www.musicplaza.com', 'musicplaza.com', 'choicemusicla.com', 'www.choicemusicla.com'].includes(
        hostname,
      )
    )
      return res.status(400).json({ error: 'Toko belum didukung' })
    const r = await fetch('https://' + hostname + '/products/' + handle + '.js', {
      redirect: 'error',
      signal: AbortSignal.timeout(6000),
    })
    if (!r.ok) throw Error()
    const data = await r.json()
    if (typeof data.available !== 'boolean') throw Error()
    res.setHeader('Cache-Control', 'public, s-maxage=1200')
    res.json({ available: data.available, checked: new Date() })
  } catch {
    res.status(503).json({ error: 'Stok tidak tersedia' })
  }
}
