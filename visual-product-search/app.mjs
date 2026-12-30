import { cosine, distance, filterProducts } from './logic.mjs'
const $ = (id) => document.getElementById(id)
const photos = [
  '1699588772787-1eed3b726e0a',
  '1505843490538-5133c6c7d0e1',
  '1760716478137-d861d5b354e8',
  '1676389368290-4ee81b4f0002',
  '1783148732648-67279886facd',
  '1798012333898-bfea5d01bdbb',
]
export const catalog = [
  ['Arc', 98, 'Light wood · curved back', [200, 166, 120]],
  ['Cloud', 112, 'White shell · wooden legs', [235, 235, 235]],
  ['Olive', 139, 'Green · modern', [102, 117, 58]],
  ['Dune', 210, 'Tan brown leather · armchair', [176, 114, 72]],
  ['Saffron', 199, 'Yellow armchair · ottoman', [236, 179, 26]],
  ['Ember', 129, 'Orange fabric · black frame', [213, 96, 43]],
].map(([name, price, tags, rgb], i) => ({
  name,
  price,
  tags,
  rgb,
  id: name,
  src:
    'https://images.unsplash.com/photo-' +
    photos[i] +
    '?w=500&h=480&fit=crop&q=80',
}))
const own = 'fieldwork.products',
  likes = 'fieldwork.likes'
let products = JSON.parse(localStorage.getItem(own) || '[]')
const saved = new Set(JSON.parse(localStorage.getItem(likes) || '[]'))
let model,
  photo,
  shortlist = false,
  version = 0
const cache = new Map()
async function script(url) {
  await new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = url
    script.onload = resolve
    script.onerror = () =>
      reject(Error('Model download unavailable. Try color mode.'))
    document.head.append(script)
  })
}
async function loadModel() {
  if (!window.tf)
    await script(
      'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js',
    )
  if (!window.mobilenet)
    await script(
      'https://cdn.jsdelivr.net/npm/@tensorflow-models/mobilenet@2.1.1/dist/mobilenet.min.js',
    )
  return window.mobilenet.load({ version: 2, alpha: 1 })
}
export async function initModel() {
  model ??= await loadModel()
}
export async function image(src) {
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.src = src
  await img.decode()
  return img
}
export async function vector(src) {
  if (cache.has(src)) return cache.get(src)
  const img = await image(src)
  const features = model.infer(img, true)
  try {
    const values = await features.data()
    cache.set(src, values)
    return values
  } finally {
    features.dispose()
  }
}
async function swatch(src) {
  const img = await image(src)
  const ctx = document.createElement('canvas').getContext('2d')
  ctx.drawImage(img, 0, 0, 32, 32)
  const data = ctx.getImageData(8, 8, 16, 16).data
  return [0, 1, 2].map((i) => {
    let sum = 0
    for (let j = i; j < data.length; j += 4) sum += data[j]
    return Math.round(sum / 256)
  })
}
async function thumbnail(file) {
  if (
    !file ||
    file.size > 8000000 ||
    !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)
  )
    throw Error('Choose a PNG, JPEG or WebP under 8 MB.')
  const img = await createImageBitmap(file)
  const c = document.createElement('canvas'),
    factor = Math.min(1, 480 / Math.max(img.width, img.height))
  c.width = Math.max(1, Math.round(img.width * factor))
  c.height = Math.max(1, Math.round(img.height * factor))
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
  img.close()
  return c.toDataURL('image/jpeg', 0.82)
}
function select(src) {
  photo = src
  $('preview').src = src
  $('preview').hidden = false
  $('mode').value = 'vision'
}
function render(list) {
  $('output').replaceChildren()
  $('count').textContent =
    (shortlist ? 'Shortlist' : 'Matches') + ' · ' + list.length
  if (!list.length)
    $('output').textContent =
      'No matches. Remove a keyword or raise the budget.'
  for (const p of list) {
    const card = document.createElement('article')
    const element = (tag, text) => {
      const el = document.createElement(tag)
      el.textContent = text
      card.append(el)
      return el
    }
    const img = element('img', '')
    img.src = p.src
    img.alt = p.name
    element('b', p.name + ' · $' + p.price)
    element('p', p.tags)
    if (p.detail) element('p', p.detail)
    element('button', 'Find similar').onclick = () => {
      select(p.src)
      $('q').value = ''
      shortlist = false
      run()
    }
    element('button', saved.has(p.id) ? 'Unsave' : 'Save').onclick = () => {
      if (saved.has(p.id)) saved.delete(p.id)
      else saved.add(p.id)
      localStorage.setItem(likes, JSON.stringify([...saved]))
      run()
    }
    if (p.custom)
      element('button', 'Remove').onclick = () => {
        if (!confirm('Remove this product from your browser catalog?')) return
        products = products.filter((x) => x.id !== p.id)
        localStorage.setItem(own, JSON.stringify(products))
        cache.delete(p.src)
        run()
      }
    $('output').append(card)
  }
}
async function run() {
  const seq = ++version
  $('saved').textContent = shortlist
    ? 'All products'
    : 'Shortlist (' + saved.size + ')'
  $('status').textContent = ''
  try {
    let rows = [...catalog, ...products].map((p) => ({ ...p }))
    if (shortlist) return render(rows.filter((p) => saved.has(p.id)))
    rows = filterProducts(rows, $('q').value, +$('budget').value)
    if (!rows.length) return render([])
    const mode = $('mode').value
    if (mode === 'vision') {
      if (!photo)
        throw Error(
          'Choose a reference photo or click Find similar on a product.',
        )
      $('status').textContent = 'Loading MobileNet…'
      model ??= await loadModel()
      const target = await vector(photo)
      for (const [i, p] of rows.entries()) {
        if (seq !== version) return
        $('status').textContent = 'Comparing ' + (i + 1) + ' / ' + rows.length
        p.score = cosine(target, await vector(p.src))
        p.detail = 'Cosine similarity ' + p.score.toFixed(3)
      }
      rows = rows
        .filter((p) => p.src !== photo)
        .sort((a, b) => b.score - a.score)
    } else if (mode === 'color') {
      const rgb = photo
        ? await swatch(photo)
        : $('color')
            .value.slice(1)
            .match(/../g)
            .map((n) => parseInt(n, 16))
      for (const p of rows) {
        p.score = distance(rgb, p.rgb)
        p.detail = 'RGB distance ' + Math.round(p.score)
      }
      rows.sort((a, b) => a.score - b.score)
    } else rows.sort((a, b) => a.price - b.price)
    if (seq !== version) return
    $('status').textContent =
      mode === 'vision'
        ? 'Ranked by image features. Higher is closer.'
        : mode === 'color'
          ? 'Smaller distances are closer.'
          : 'Sorted by price.'
    render(rows)
  } catch (e) {
    if (seq === version)
      $('status').textContent =
        e.message + ' Check your connection or reset filters.'
  }
}
$('photo').onchange = async (e) => {
  try {
    select(await thumbnail(e.target.files[0]))
    run()
  } catch (err) {
    $('status').textContent = err.message
  }
}
$('color').onchange = () => {
  $('mode').value = 'color'
  photo = null
  $('preview').hidden = true
  $('photo').value = ''
  run()
}
$('add').onclick = async () => {
  try {
    const name = $('name').value.trim(),
      price = +$('cost').value
    if (!name || !(price > 0)) throw Error('Enter a name and positive price.')
    const src = await thumbnail($('product').files[0])
    const next = products.concat({
      id: crypto.randomUUID(),
      name,
      price,
      src,
      rgb: await swatch(src),
      tags: 'My catalog',
      custom: true,
    })
    localStorage.setItem(own, JSON.stringify(next))
    products = next
    $('notice').textContent = 'Saved ' + name
    $('reset').click()
    $('budget').value = Math.max(price, 250)
    run()
  } catch (err) {
    $('notice').textContent = err.message
  }
}
$('saved').onclick = () => {
  shortlist = !shortlist
  run()
}
$('reset').onclick = () => {
  photo = null
  $('photo').value = ''
  $('preview').hidden = true
  $('budget').value = 250
  $('q').value = ''
  $('mode').value = 'tags'
  shortlist = false
  run()
}
$('run').onclick = () => {
  shortlist = false
  run()
}
run()
