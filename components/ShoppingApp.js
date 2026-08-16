import { useEffect, useMemo, useState } from 'react'

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

const DEFAULT_QUERY = 'wireless headphones'

function formatPrice(value) {
  if (value === null || value === undefined || value === '') {
    return 'N/A'
  }

  const numericValue = Number(value)
  if (!Number.isFinite(numericValue)) {
    return String(value)
  }

  return currencyFormatter.format(numericValue)
}

function SearchSkeleton() {
  return (
    <div className="space-y-6" aria-live="polite">
      <div className="animate-pulse rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur-md">
        <div className="mb-6 h-5 w-32 rounded-full bg-slate-700/80" />
        <div className="h-64 rounded-2xl bg-slate-800/80" />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="animate-pulse rounded-2xl border border-white/10 bg-slate-900/60 p-4"
          >
            <div className="mb-4 h-40 rounded-xl bg-slate-800/80" />
            <div className="mb-3 h-5 w-3/4 rounded-full bg-slate-700/80" />
            <div className="h-4 w-1/2 rounded-full bg-slate-700/80" />
          </div>
        ))}
      </div>
    </div>
  )
}

function ProductBadge({ children, type = 'neutral' }) {
  const styles = {
    neutral: 'border-white/10 bg-slate-900/80 text-slate-200',
    success: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200',
    primary: 'border-indigo-400/30 bg-indigo-500/10 text-indigo-200',
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${styles[type]}`}
    >
      {children}
    </span>
  )
}

function ToastViewport({ toasts, removeToast }) {
  if (!toasts.length) return null

  return (
    <div className="fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-3">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="rounded-2xl border border-white/10 bg-slate-900/90 px-4 py-3 text-sm text-slate-100 shadow-2xl shadow-slate-950/40 backdrop-blur-md"
        >
          <div className="flex items-start justify-between gap-3">
            <p>{toast.message}</p>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="text-slate-300 transition hover:text-white"
              aria-label="Cerrar notificación"
            >
              ×
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

function ProductCard({ product, featured = false, onFavorite, isFavorite = false }) {
  if (!product) return null

  const productUrl = product.enlace || product.link || '#'

  return (
    <article
      className={
        featured
          ? 'group relative overflow-hidden rounded-[28px] border border-white/10 bg-white/5 p-4 shadow-2xl shadow-indigo-950/30 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-indigo-400/30 hover:shadow-indigo-500/20'
          : 'group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70 p-4 shadow-lg shadow-slate-950/20 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-400/30 hover:shadow-xl hover:shadow-indigo-500/20'
      }
    >
      <button
        type="button"
        onClick={() => onFavorite(product)}
        aria-label={isFavorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
        className="absolute right-4 top-4 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-slate-950/80 text-lg text-white/80 transition-all duration-300 hover:scale-105 hover:border-pink-400/40 hover:text-pink-300"
      >
        {isFavorite ? '♥' : '♡'}
      </button>

      <div className={featured ? 'grid gap-6 md:grid-cols-[1.15fr_0.85fr]' : 'space-y-4'}>
        <a href={productUrl} target="_blank" rel="noopener noreferrer" className={featured ? 'overflow-hidden rounded-2xl' : 'block overflow-hidden rounded-xl'}>
          <img
            src={product.thumbnail || product.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80'}
            alt={product.title || 'Producto recomendado'}
            className={featured ? 'h-72 w-full object-cover md:h-full' : 'h-40 w-full object-cover transition duration-300 group-hover:scale-105'}
          />
        </a>

        <div className={featured ? 'flex flex-col justify-center' : 'flex flex-1 flex-col'}>
          <div className="mb-3 flex flex-wrap gap-2">
            <ProductBadge type="primary">✨ IA</ProductBadge>
            <ProductBadge>{product.source || 'Tienda'}</ProductBadge>
          </div>

          <a href={productUrl} target="_blank" rel="noopener noreferrer" className={featured ? 'block text-2xl font-bold text-white md:text-3xl' : 'block text-lg font-semibold text-white'}>
            {product.title || 'Producto inteligente'}
          </a>

          <p className={featured ? 'mt-4 text-lg text-slate-300' : 'mt-3 text-sm text-slate-300'}>
            {product.source || 'Tienda'}
          </p>

          <div className="mt-4 flex items-end justify-between gap-3">
            <div>
              <p className={featured ? 'text-xs uppercase tracking-[0.2em] text-slate-400' : 'text-[10px] uppercase tracking-[0.2em] text-slate-400'}>
                Precio
              </p>
              <p className={featured ? 'mt-1 text-3xl font-bold text-white' : 'mt-1 text-2xl font-bold text-white'}>
                {formatPrice(product.precioNumerico ?? product.price)}
              </p>
            </div>

            <a
              href={productUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={
                featured
                  ? 'inline-flex items-center justify-center rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-indigo-500/40'
                  : 'inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white transition-all duration-300 hover:border-indigo-400/40 hover:bg-indigo-500/10'
              }
            >
              Comprar
            </a>
          </div>
        </div>
      </div>
    </article>
  )
}

export default function ShoppingApp() {
  const [query, setQuery] = useState(DEFAULT_QUERY)
  const [precioMin, setPrecioMin] = useState('')
  const [precioMax, setPrecioMax] = useState('')
  const [condicion, setCondicion] = useState('Cualquiera')
  const [sortMode, setSortMode] = useState('relevancia')
  const [visibleItems, setVisibleItems] = useState(4)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState([])
  const [favorites, setFavorites] = useState([])
  const [showFavorites, setShowFavorites] = useState(false)
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    if (typeof window === 'undefined') return

    const savedHistory = window.localStorage.getItem('compraia-history')
    const savedFavorites = window.localStorage.getItem('compraia-favorites')

    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory))
      } catch (error) {
        console.error('No se pudo cargar el historial desde localStorage:', error)
      }
    }

    if (savedFavorites) {
      try {
        setFavorites(JSON.parse(savedFavorites))
      } catch (error) {
        console.error('No se pudo cargar los favoritos desde localStorage:', error)
      }
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    window.localStorage.setItem('compraia-history', JSON.stringify(history))
  }, [history])

  useEffect(() => {
    if (typeof window === 'undefined') return
    window.localStorage.setItem('compraia-favorites', JSON.stringify(favorites))
  }, [favorites])

  useEffect(() => {
    if (!toasts.length) return

    const timer = setTimeout(() => {
      setToasts((current) => current.slice(1))
    }, 2200)

    return () => clearTimeout(timer)
  }, [toasts])

  const addToast = (message) => {
    const id = Date.now() + Math.random()
    setToasts((current) => [...current, { id, message }])
  }

  const removeToast = (id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }

  const otrasOpcionesOrdenadas = useMemo(() => {
    if (!result?.otrasOpciones?.length) return []

    const sorted = [...result.otrasOpciones]

    if (sortMode === 'precio-menor') {
      sorted.sort((a, b) => (a.precioNumerico ?? Number.MAX_SAFE_INTEGER) - (b.precioNumerico ?? Number.MAX_SAFE_INTEGER))
    }

    if (sortMode === 'precio-mayor') {
      sorted.sort((a, b) => (b.precioNumerico ?? Number.MIN_SAFE_INTEGER) - (a.precioNumerico ?? Number.MIN_SAFE_INTEGER))
    }

    return sorted
  }, [result, sortMode])

  const alternativasVisibles = otrasOpcionesOrdenadas.slice(0, visibleItems)

  const handleSearch = async (term = query) => {
    const searchTerm = term.trim()
    if (!searchTerm) {
      setError('Escribe un producto para iniciar la búsqueda.')
      return
    }

    setLoading(true)
    setError('')
    setVisibleItems(4)

    try {
      const params = new URLSearchParams({
        producto: searchTerm,
      })

      if (precioMin !== '') params.set('precioMin', precioMin)
      if (precioMax !== '') params.set('precioMax', precioMax)
      if (condicion !== 'Cualquiera') params.set('condicion', condicion)

      const response = await fetch(`/api/compraia?${params.toString()}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'No se pudo completar la búsqueda.')
      }

      setResult(data)
      setHistory((previous) => {
        const cleanPrevious = previous.filter((item) => item !== searchTerm)
        return [searchTerm, ...cleanPrevious].slice(0, 6)
      })
    } catch (fetchError) {
      setResult(null)
      setError(fetchError.message || 'Ocurrió un error inesperado.')
    } finally {
      setLoading(false)
    }
  }

  const toggleFavorite = (product) => {
    const key = product.enlace || product.link || product.title

    setFavorites((current) => {
      const exists = current.some((item) => (item.enlace || item.link || item.title) === key)

      if (exists) {
        const updated = current.filter((item) => (item.enlace || item.link || item.title) !== key)
        addToast('Producto quitado de favoritos.')
        return updated
      }

      const nextFavorites = [product, ...current]
      addToast('Producto agregado a favoritos.')
      return nextFavorites
    })
  }

  const removeHistoryItem = (value) => {
    setHistory((current) => current.filter((item) => item !== value))
    addToast('Búsqueda eliminada del historial.')
  }

  const isFavorite = (product) => {
    const key = product.enlace || product.link || product.title
    return favorites.some((item) => (item.enlace || item.link || item.title) === key)
  }

  const bestOption = result?.mejorOpcion
  const compareMessage = useMemo(() => {
    if (!bestOption || !otrasOpcionesOrdenadas.length) return ''

    const averagePrice = otrasOpcionesOrdenadas.reduce((total, current) => {
      const value = Number(current.precioNumerico ?? current.price ?? 0)
      return total + value
    }, 0) / otrasOpcionesOrdenadas.length

    if (!Number.isFinite(averagePrice) || averagePrice <= 0) return ''

    const difference = ((averagePrice - Number(bestOption.precioNumerico ?? bestOption.price ?? 0)) / averagePrice) * 100

    if (difference <= 0) {
      return 'Esta opción está al menos en el mismo nivel que el resto de las alternativas.'
    }

    return `Esta opción está un ${difference.toFixed(0)}% más barata que el resto de las alternativas.`
  }, [bestOption, otrasOpcionesOrdenadas])

  return (
    <main className="min-h-screen px-4 pb-16 pt-8 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 font-bold text-white shadow-lg shadow-indigo-500/30">
              C
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-indigo-300">CompraIA</p>
              <h1 className="text-xl font-semibold text-white">Comparador inteligente</h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowFavorites((current) => !current)}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 transition-all duration-300 hover:border-indigo-400/40 hover:bg-indigo-500/10"
          >
            <span>{showFavorites ? 'Ocultar' : 'Ver'}</span>
            <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 text-xs text-indigo-200">
              {favorites.length}
            </span>
          </button>
        </header>

        <section className="mx-auto max-w-5xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-500/10 px-3 py-1.5 text-xs uppercase tracking-[0.2em] text-indigo-200">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
            Recomendaciones impulsadas por IA
          </div>

          <h2 className="text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
            Encuentra la mejor compra en segundos.
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-300 sm:text-lg">
            Compara precios reales, filtra por condición y descubre la mejor opción antes de pagar.
          </p>

          <div className="mt-8 rounded-[28px] border border-white/10 bg-slate-900/60 p-4 shadow-glow backdrop-blur-md sm:p-5">
            <div className="flex flex-col gap-3 md:flex-row">
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') handleSearch()
                }}
                placeholder="Busca un producto..."
                className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3.5 text-base text-white placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
              <button
                type="button"
                onClick={() => handleSearch()}
                className="rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition-all duration-300 hover:scale-[1.01] hover:shadow-xl hover:shadow-indigo-500/40"
              >
                Buscar
              </button>
            </div>
          </div>
        </section>

        <section className="mx-auto mt-8 max-w-5xl rounded-2xl border border-white/10 bg-slate-900/60 p-4 backdrop-blur-md">
          <div className="grid gap-4 md:grid-cols-[1fr_1fr_1fr_1fr]">
            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">Precio mínimo ($)</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={precioMin}
                onChange={(event) => setPrecioMin(event.target.value)}
                placeholder="0"
                className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2.5 text-white placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">Precio máximo ($)</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={precioMax}
                onChange={(event) => setPrecioMax(event.target.value)}
                placeholder="5000"
                className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2.5 text-white placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">Condición</span>
              <select
                value={condicion}
                onChange={(event) => setCondicion(event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2.5 text-white focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              >
                <option>Cualquiera</option>
                <option>Nuevo</option>
                <option>Usado</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">Ordenar por</span>
              <select
                value={sortMode}
                onChange={(event) => setSortMode(event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2.5 text-white focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              >
                <option value="relevancia">Relevancia</option>
                <option value="precio-menor">Precio: Menor a Mayor</option>
                <option value="precio-mayor">Precio: Mayor a Menor</option>
              </select>
            </label>
          </div>
        </section>

        <section className="mx-auto mt-8 max-w-7xl">
          {showFavorites && (
            <div className="mb-8 rounded-3xl border border-white/10 bg-slate-900/60 p-4 shadow-lg shadow-slate-950/30 backdrop-blur-md">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="text-lg font-semibold text-white">Favoritos</h3>
                <span className="rounded-full border border-indigo-400/30 bg-indigo-500/10 px-2.5 py-1 text-xs font-medium text-indigo-200">
                  {favorites.length} guardados
                </span>
              </div>

              {favorites.length === 0 ? (
                <p className="text-sm text-slate-400">Todavía no guardas ningún producto.</p>
              ) : (
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {favorites.map((favorite) => (
                    <div
                      key={favorite.enlace || favorite.link || favorite.title}
                      className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/60 p-3"
                    >
                      <img
                        src={favorite.thumbnail || favorite.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80'}
                        alt={favorite.title}
                        className="h-14 w-14 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-white">{favorite.title}</p>
                        <p className="text-sm text-indigo-300">{formatPrice(favorite.precioNumerico ?? favorite.price)}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(favorite)}
                        className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-xs text-white"
                      >
                        Quitar
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Historial</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {history.length === 0 ? (
                <span className="text-sm text-slate-400">Aún no hay búsquedas recientes.</span>
              ) : (
                history.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      setQuery(item)
                      handleSearch(item)
                    }}
                    className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-slate-900/70 px-3 py-1.5 text-sm text-slate-200 transition-all duration-300 hover:border-indigo-400/30 hover:bg-indigo-500/10"
                  >
                    <span>{item}</span>
                    <span
                      onClick={(event) => {
                        event.stopPropagation()
                        removeHistoryItem(item)
                      }}
                      className="rounded-full border border-white/10 bg-slate-950/80 px-1.5 py-0.5 text-[10px] text-slate-300 transition-all duration-300 group-hover:border-red-400/30 group-hover:text-red-300"
                    >
                      ×
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>

          {error && (
            <div className="mb-6 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          )}

          {loading ? (
            <SearchSkeleton />
          ) : result ? (
            <div className="space-y-8">
              <section>
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.22em] text-indigo-300">Buscando</p>
                    <h3 className="text-2xl font-semibold text-white">{result.productoBuscado}</h3>
                  </div>
                  <ProductBadge type="success">{result.mejorOpcion ? 'Calidad confirmada' : 'Sin resultados'}</ProductBadge>
                </div>

                {result.mejorOpcion ? (
                  <><ProductCard
                    product={result.mejorOpcion}
                    featured
                    onFavorite={toggleFavorite}
                    isFavorite={isFavorite(result.mejorOpcion)}
                  />
                  {compareMessage && (
                    <div className="mt-3 rounded-2xl border border-indigo-400/20 bg-indigo-500/5 px-4 py-3 text-sm text-indigo-100">
                      {compareMessage}
                    </div>
                  )}</>
                ) : null}
              </section>

              <section>
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h3 className="text-xl font-semibold text-white">Otras opciones</h3>
                  <p className="text-sm text-slate-400">{otrasOpcionesOrdenadas.length || 0} sugerencias</p>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  {alternativasVisibles.map((product) => (
                    <ProductCard
                      key={product.enlace || product.link || product.title}
                      product={product}
                      onFavorite={toggleFavorite}
                      isFavorite={isFavorite(product)}
                    />
                  ))}
                </div>

                {visibleItems < otrasOpcionesOrdenadas.length && (
                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setVisibleItems((prev) => prev + 8)}
                      className="rounded-full border border-indigo-500/70 bg-transparent px-8 py-2.5 text-sm font-medium text-indigo-400 transition-all duration-300 hover:bg-indigo-500/10 hover:shadow-lg hover:shadow-indigo-500/20"
                    >
                      Ver más
                    </button>
                  </div>
                )}
              </section>

              {result.resumenIA && (
                <section className="rounded-3xl border border-white/10 bg-gradient-to-r from-slate-900 to-slate-950 p-5 shadow-lg shadow-indigo-950/20">
                  <p className="text-xs uppercase tracking-[0.24em] text-indigo-300">Resumen IA</p>
                  <p className="mt-3 max-w-4xl text-lg text-slate-200">{result.resumenIA}</p>
                </section>
              )}
            </div>
          ) : (
            <div className="rounded-[30px] border border-dashed border-white/10 bg-slate-900/50 p-10 text-center text-slate-300">
              <p className="text-lg">Busca un producto para ver la mejor recomendación.</p>
            </div>
          )}
        </section>
      </div>
      <ToastViewport toasts={toasts} removeToast={removeToast} />
    </main>
  )
}
