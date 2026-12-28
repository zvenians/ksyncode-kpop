const http = require('node:http'),
  fs = require('node:fs'),
  path = require('node:path')
const root = path.resolve(__dirname, '../public')
const cache = new Map()
http
  .createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost')
    req.query = Object.fromEntries(url.searchParams)
    res.status = (s) => {
      res.statusCode = s
      return res
    }
    res.json = (o) => {
      res.setHeader('content-type', 'application/json')
      const raw = JSON.stringify(o)
      if (res.statusCode === 200) cache.set(req.url, raw)
      res.end(raw)
    }
    try {
      if (/^\/api\/(artist|prices|feed|stock|calendar|alerts)$/.test(url.pathname)) {
        if (cache.has(req.url)) {
          res.setHeader('content-type', 'application/json')
          return res.end(cache.get(req.url))
        }
        return await require('..' + url.pathname + '.js')(req, res)
      }
      const file = path.resolve(root, '.' + (url.pathname === '/' ? '/index.html' : url.pathname))
      if (!file.startsWith(root + path.sep) || !fs.statSync(file).isFile()) return res.status(404).end()
      res.setHeader(
        'content-type',
        {
          js: 'text/javascript',
          css: 'text/css',
          html: 'text/html',
          webp: 'image/webp',
          svg: 'image/svg+xml',
          json: 'application/json',
          ttf: 'font/ttf',
        }[file.split('.').pop()] || 'application/octet-stream',
      )
      res.end(fs.readFileSync(file))
    } catch (e) {
      console.log(url.pathname, e.message)
      res.status(404).end()
    }
  })
  .listen(process.env.PORT || 4178, '127.0.0.1', function () {
    console.log('http://127.0.0.1:' + this.address().port)
  })
