function normalizePrice(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value
  }

  const cleanedValue = String(value ?? '')
    .replace(/\$/g, '')
    .replace(/,/g, '')
    .replace(/[^\d.\-]/g, '')
    .trim()

  const numericValue = Number(cleanedValue)
  return Number.isFinite(numericValue) ? numericValue : null
}

function resolveAbsoluteUrl(item, fallbackTitle) {
  const rawUrl =
    item.link ||
    item.product_link ||
    item.product_link_url ||
    item.url ||
    item.source ||
    item.source_url ||
    ''

  if (typeof rawUrl === 'string' && rawUrl.trim()) {
    let normalizedUrl = rawUrl.trim()

    if (normalizedUrl.startsWith('//')) {
      normalizedUrl = `https:${normalizedUrl}`
    }

    if (!/^https?:\/\//i.test(normalizedUrl)) {
      normalizedUrl = `https://${normalizedUrl}`
    }

    return normalizedUrl
  }

  const query = encodeURIComponent(fallbackTitle || 'product')
  return `https://www.google.com/search?q=${query}`
}

function mapearOpcion(item, fallbackTitle) {
  const priceValue = normalizePrice(item.price ?? item.extracted_price ?? item.precio)

  return {
    title: item.title || 'Producto sin nombre',
    enlace: resolveAbsoluteUrl(item, fallbackTitle),
    link: resolveAbsoluteUrl(item, fallbackTitle),
    source: item.source || 'Tienda desconocida',
    thumbnail:
      item.thumbnail ||
      item.image ||
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    price: item.price || item.extracted_price || 'N/A',
    precioNumerico: priceValue,
  }
}

export default async function handler(req, res) {
  const { producto, precioMin, precioMax, condicion } = req.query

  const searchTerm = String(producto || '').trim()
  if (!searchTerm) {
    return res.status(400).json({
      message: 'Debes indicar el producto que deseas buscar.',
    })
  }

  const apiKey = process.env.SHOPPING_API_KEY
  if (!apiKey) {
    return res.status(500).json({
      message: 'Falta la clave de acceso de SerpApi (SHOPPING_API_KEY).',
    })
  }

  const minValue = precioMin !== undefined && precioMin !== '' ? Number(precioMin) : null
  const maxValue = precioMax !== undefined && precioMax !== '' ? Number(precioMax) : null

  try {
    const url = new URL('https://serpapi.com/search.json')
    url.searchParams.set('q', searchTerm)
    url.searchParams.set('api_key', apiKey)
    url.searchParams.set('engine', 'google_shopping')
    url.searchParams.set('gl', 'us')
    url.searchParams.set('hl', 'en')
    url.searchParams.set('num', '20')

    if (condicion === 'Nuevo') {
      url.searchParams.set('tbs', 'condition:new')
    }

    if (condicion === 'Usado') {
      url.searchParams.set('tbs', 'condition:used')
    }

    const serpApiResponse = await fetch(url.toString())

    if (!serpApiResponse.ok) {
      const errorBody = await serpApiResponse.text()
      console.error('SerpApi error:', errorBody)
      return res.status(500).json({
        message: 'No se pudo consultar la API de compras.',
      })
    }

    const data = await serpApiResponse.json()
    const shoppingResults = Array.isArray(data.shopping_results) ? data.shopping_results : []

    const mappedResults = shoppingResults
      .map((item) => mapearOpcion(item, searchTerm))
      .filter((item) => {
        if (item.precioNumerico === null) return false

        if (minValue !== null && item.precioNumerico < minValue) {
          return false
        }

        if (maxValue !== null && item.precioNumerico > maxValue) {
          return false
        }

        return true
      })
      .sort((a, b) => {
        const firstValue = a.precioNumerico ?? Number.MAX_SAFE_INTEGER
        const secondValue = b.precioNumerico ?? Number.MAX_SAFE_INTEGER
        return firstValue - secondValue
      })

    const mejorOpcion = mappedResults[0] || null
    const resultadosFiltrados = mappedResults.slice(1)
    const otrasOpciones = resultadosFiltrados

    const resumenIA =
      mappedResults.length > 0
        ? `Se encontraron ${mappedResults.length} opciones en USD con precios dentro del rango solicitado. La recomendación principal es ${mejorOpcion.title} a ${formatCurrency(mejorOpcion.precioNumerico)}.`
        : 'No se encontraron resultados con esos filtros. Intenta ajustar el rango de precio o la condición.'

    return res.status(200).json({
      productoBuscado: searchTerm,
      mejorOpcion,
      otrasOpciones,
      resumenIA,
    })
  } catch (error) {
    console.error('Shopping API error:', error)
    return res.status(500).json({
      message: 'Ocurrió un error al procesar la búsqueda.',
    })
  }
}

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number(value))
}
