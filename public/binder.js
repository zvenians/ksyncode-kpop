'use strict'
const kinds = ['Photocard', 'Lightstick', 'Merchandise']
let cards = read('binder'),
  cardPage = 0,
  filters = {},
  photoUrls = [],
  sharedCards = []
const cardName = (x) => [x.group, x.member, x.album, x.era, x.variant].filter(Boolean).join(' · ')
const stockLabel = (x) => (x.stock === true ? 'Tersedia' : x.stock === false ? 'Habis' : 'Belum diketahui')
const isDupe = (c) => c.qty > 1
const isWish = (c) => c.qty === 0
const sameItem = (a, b) =>
  ['kind', 'group', 'member', 'album', 'era', 'variant'].every(
    (k) =>
      String(a[k] || '')
        .trim()
        .toLowerCase() ===
      String(b[k] || '')
        .trim()
        .toLowerCase(),
  )
const statusLabel = (c) => (isWish(c) ? 'Dicari' : isDupe(c) ? 'Duplikat × ' + c.qty : 'Dimiliki')
function editCard(id) {
  const x = cards.find((c) => c.id === id) || {}
  modal(`<h2>${x.id ? 'Edit koleksi' : 'Tambah koleksi'}</h2><form id="cardEdit">
 <input type="hidden" name="recordId" value="${esc(x.id)}">
 <div class="collectionIntro">${uploadField('Foto koleksi di perangkat', 'photo')}
 <div>${selectBox('Jenis', 'kind', kinds, x.kind)}${field('Grup', 'group', x.group || likes[0], 'maxlength="45" required list="bands"')}</div></div>
 <div class="formgrid">
 ${field('Member', 'member', x.member, 'maxlength="60"')}${field('Album', 'album', x.album, 'maxlength="80"')}
 ${field('Era', 'era', x.era, 'maxlength="50"')}${field('Versi / nama barang', 'variant', x.variant, 'required maxlength="70"')}
 ${field('Jumlah (0 untuk wishlist)', 'qty', x.qty ?? 1, 'type="number" min="0" max="999" required')}
 ${field('Harga beli tambahan (Rp)', 'price', '', 'type="number" min="0" max="9999999999"')}
 <div class="full">${field('Tautan produk untuk pantauan stok', 'url', x.url, 'type="url" pattern="https://.+" maxlength="400"')}<small>Produk Music Plaza dan Choice Music LA dapat diperiksa jika toko membuka data stok.</small></div></div>
 <datalist id="bands">${opts(groups.map((g) => g.name))}</datalist>
 <div class="inline"><button class="submit">Simpan koleksi</button>${x.id ? btn('Hapus barang', 'deleteCard', id) : ''}</div></form>
 ${x.history?.map((h) => `<p>${dateText(h.date)} · ${money(h.price)}</p>`).join('') || ''}`)
  const fieldPhoto = $('#cardEdit [name=photo]')
  const preview = (file) => {
    if (!file || !fieldPhoto.isConnected) return
    const image = new Image(110, 144)
    const url = URL.createObjectURL(file)
    image.alt = ''
    image.onload = image.onerror = () => URL.revokeObjectURL(url)
    image.src = url
    fieldPhoto.parentElement.querySelector('img')?.remove()
    fieldPhoto.before(image)
  }
  if (x.id)
    mediaDB('photo/' + x.id)
      .then((file) => {
        if (!fieldPhoto.files.length) preview(file)
      })
      .catch(() => {})
  fieldPhoto.onchange = () => preview(fieldPhoto.files[0])
}
handlers.cardEdit = async (f) => {
  const duplicate = cards.find((c) => c.id !== f.recordId && sameItem(c, f))
  if (duplicate && f.recordId) return toast('Barang ini sudah ada. Ubah jumlah di catatan sebelumnya.')
  const existing = duplicate || cards.find((c) => c.id === f.recordId),
    id = existing?.id || crypto.randomUUID()
  const { photo, price, recordId, ...fields } = f
  if (duplicate && !fields.url) fields.url = duplicate.url
  const record = {
    ...fields,
    id,
    qty: +f.qty + (duplicate?.qty || 0),
    history: existing?.history || [],
    stock: fields.url === existing?.url ? existing?.stock : null,
  }
  if (price) record.history = [...record.history, { price: Number(price), date: today() }]
  if (photo.size) {
    if (!['image/webp', 'image/jpeg', 'image/png'].includes(photo.type) || photo.size > 12e6)
      return toast('Pilih foto JPG, PNG atau WebP sampai 12 MB.')
    await mediaDB('photo/' + id, photo)
  }
  const result = [record, ...cards.filter((c) => c.id !== id)]
  if (put('binder', result)) {
    cards = result
    dialog.close()
    filters = {}
    cardPage = 0
    pages.binder()
    toast('Koleksi disimpan')
  }
}
actions.editCard = editCard
actions.deleteCard = (v) =>
  modal(
    `<h2>Hapus barang?</h2><p>Foto lokal dan riwayat pembelian barang ini juga akan dihapus.</p>${btn('Ya, hapus', 'deleteConfirmed', v, 'submit')} ${btn('Batal', 'editCard', v)}`,
  )
actions.deleteConfirmed = async (v) => {
  cards = cards.filter((x) => x.id !== v)
  put('binder', cards)
  dialog.close()
  pages.binder()
  await mediaDB('photo/' + v, null)
}
actions.albumPage = (v) => {
  cardPage += Number(v)
  renderAlbum()
}
actions.shareAlbum = () => {
  const selected = filterCards()
  const entries = selected.map((c) => [c.kind, c.group, c.member, c.album, c.era, c.variant, c.qty])
  const hash = btoa(
    Array.from(new TextEncoder().encode(JSON.stringify(entries)), (n) => String.fromCharCode(n)).join(''),
  )
    .replaceAll('/', '_')
    .replaceAll('+', '-')
  if (hash.length > 7500) return toast('Pilih album lebih kecil dengan filter.')
  modal(
    `<h2>Bagikan daftar</h2><p>Siapa pun dengan tautan bisa membaca salinan ${entries.length} barang sesuai filter, termasuk jumlah dan wishlist. Foto, harga, serta tautan toko tetap privat.</p>${btn('Salin tautan publik', 'copyAlbum', hash, 'submit')}`,
  )
}
actions.copyAlbum = (v) => shareLink(location.origin + '/#shared/' + v)
pages.shared = () => {
  main.innerHTML = inner('Binder bersama', '<a class="under" href="#binder">Binder saya</a>')
  try {
    if (arg.length > 7500) throw Error()
    const data = JSON.parse(
      new TextDecoder().decode(
        Uint8Array.from(atob(arg.replaceAll('_', '/').replaceAll('-', '+')), (c) => c.charCodeAt(0)),
      ),
    )
    if (
      !Array.isArray(data) ||
      !data.every(
        (x) =>
          Array.isArray(x) &&
          x.length === 7 &&
          x.slice(0, 6).every((v) => typeof v === 'string') &&
          Number.isInteger(x[6]),
      )
    )
      throw Error()
    sharedCards = data.map(([kind, group, member, album, era, variant, qty]) => ({
      kind,
      group,
      member,
      album,
      era,
      variant,
      qty,
    }))
    $('#content').innerHTML = sharedCards
      .map((c) => {
        const pair = cards.find(
          (x) => sameItem(x, c) && ((isWish(x) && isDupe(c)) || (isDupe(x) && isWish(c))),
        )
        return `<div class="row"><div class="grow"><b>${esc(cardName(c))}</b><small>${esc(c.kind)} · ${statusLabel(c)}</small></div>${pair ? '<strong>Cocok ditukar</strong>' : ''}</div>`
      })
      .join('')
  } catch {
    $('#content').innerHTML = empty('Tautan tidak lengkap. Minta pemilik membagikannya kembali.')
  }
}
const filterCards = () =>
  cards.filter(
    (x) =>
      ['member', 'group', 'album', 'era', 'kind'].every((k) => !filters[k] || x[k] === filters[k]) &&
      (!filters.state ||
        { Duplikat: isDupe, Wishlist: isWish, Dimiliki: (c) => c.qty > 0 }[filters.state](x)),
  )
async function renderAlbum() {
  photoUrls.forEach((u) => URL.revokeObjectURL(u))
  photoUrls = []
  const data = filterCards(),
    count = Math.max(1, Math.ceil(data.length / 6))
  cardPage = Math.min(count - 1, Math.max(0, cardPage))
  const chunk = data.slice(6 * cardPage, 6 * cardPage + 6)
  const trades = list('fans')
    .filter(allowedPost)
    .filter(
      (t) =>
        match(t.title, '[Tukar]') &&
        cards.some((c) => match(t.title + ' ' + t.body, c.variant) && match(t.title + ' ' + t.body, c.group)),
    )
  const target = $('#album')
  if (!target) return
  target.innerHTML = chunk.length
    ? `<div class="album">${chunk.map((c) => `<button data-do="editCard" data-v="${esc(c.id)}" class="photo"><span><b>${esc(c.variant)}</b><br>${esc(c.member || c.group)}<br>${statusLabel(c)}</span></button>`).join('')}</div><div class="between">${cardPage ? btn('Sebelumnya', 'albumPage', '-1') : ''}<p>Halaman ${cardPage + 1} / ${count}</p>${cardPage + 1 < count ? btn('Berikutnya', 'albumPage', '1') : ''}${btn('Bagikan daftar', 'shareAlbum')}</div>`
    : empty(
        cards.length
          ? 'Tidak ada barang sesuai filter.'
          : 'Mulai dengan satu photocard atau catat wishlist dengan jumlah nol.',
      )
  $('#trades').innerHTML =
    trades.map(story).join('') ||
    '<p>Belum ada posting yang cocok. Cantumkan grup dan versi kartu dalam topik Tukar atau buka tautan binder teman.</p>'
  await Promise.all(
    $$('.photo', target).map(async (b, i) => {
      const file = await mediaDB('photo/' + chunk[i].id).catch(() => null)
      if (file && b.isConnected) {
        const image = new Image(220, 330)
        image.alt = cardName(chunk[i])
        image.src = URL.createObjectURL(file)
        photoUrls.push(image.src)
        b.prepend(image)
      }
    }),
  )
}
async function checkStock() {
  for (const c of cards.filter((c) => c.url && isWish(c)).slice(0, 12)) {
    try {
      const d = await api('stock?url=' + enc(c.url))
      if (c.stock === false && d.available) notifyUser('Stok kembali', cardName(c))
      c.stock = d.available
      c.checked = d.checked
      c.failed = false
    } catch {
      c.failed = true
    }
  }
  put('binder', cards)
  if ($('#stockList')) stockList()
}
function stockList() {
  const watch = cards.filter((x) => x.url && isWish(x))
  $('#stockList').innerHTML =
    watch
      .map(
        (c) =>
          `<p>${external(c.url, cardName(c))}<small>${c.failed ? 'Pemeriksaan gagal. Cek toko.' : stockLabel(c)} ${c.checked ? dateText(c.checked) : ''}</small></p>`,
      )
      .join('') +
    (watch.length
      ? btn('Periksa stok', 'stock')
      : '<p>Tambahkan barang wishlist dengan tautan produk untuk memantau stok.</p>')
}
actions.stock = checkStock
pages.binder = () => {
  const owned = cards.filter((x) => x.qty > 0).length,
    total = cards.flatMap((c) => c.history).reduce((a, h) => a + h.price, 0)
  const options = ['kind', 'group', 'member', 'era', 'album']
    .map((k, i) =>
      selectBox(
        ['Jenis', 'Grup', 'Member', 'Era', 'Album'][i],
        k,
        [['', 'Semua'], ...new Set(cards.map((c) => c[k]).filter(Boolean))],
        filters[k],
      ),
    )
    .join('')
  main.innerHTML = `<div class="banner">${img('/binder.webp', 'Album koleksi', 'wide')}<h1>Photocard Binder</h1></div>
 <div class="wrap split"><section><div class="between"><h2>Koleksiku</h2>${btn('Tambah barang', 'editCard', '', 'pill')}</div>
 <p>${owned} dari ${cards.length} jenis dimiliki${cards.length ? ' · ' + Math.round((owned * 100) / cards.length) + '% dari daftar pribadi' : ''} · ${money(total)} dibelanjakan</p><div id="album"></div></section>
 <aside><h3>Filter koleksi</h3><div id="binderFilter" class="formgrid">${options}${selectBox('Status', 'state', [['', 'Semua'], 'Dimiliki', 'Duplikat', 'Wishlist'], filters.state)}</div>
 ${detail(
   'Yang belum dimiliki',
   cards
     .filter(isWish)
     .map((c) => btn(cardName(c), 'editCard', c.id))
     .join('<br>') || '<p>Wishlist kosong.</p>',
 )}
 ${detail('Riwayat pembelian', cards.flatMap((c) => c.history.map((h) => `<p>${dateText(h.date)} · ${esc(c.variant)} · ${money(h.price)}</p>`)).join('') || '<p>Belum ada pembelian tercatat.</p>')}
 <h3>Tukar kartu</h3><div id="trades"></div><a class="under" href="#fans/Tukar">Buka forum tukar</a><h3>Pantauan stok</h3><div id="stockList"></div></aside></div>`
  $('#binderFilter').onchange = (e) => {
    filters[e.target.name] = e.target.value
    cardPage = 0
    renderAlbum()
  }
  renderAlbum()
  stockList()
}
