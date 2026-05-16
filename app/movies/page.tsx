import axios from 'axios'
import ClientSearch from './ClientSearch'

// ── SSR: Página principal renderizada en el servidor ──
// Justificación: Las películas populares son contenido estático ideal para SSR.
// Beneficios: SEO (Google indexa el contenido), carga inicial rápida,
// y el HTML ya viene con los datos pre-renderizados.

const API_KEY = 'f1def80d'
const BASE_URL = 'https://www.omdbapi.com'

interface SearchResult {
  imdbID: string
  Title: string
  Year: string
  Type: string
  Poster: string
}

interface SearchResponse {
  Search: SearchResult[]
  totalResults: string
  Response: string
}

async function getPopularMovies(): Promise<SearchResult[]> {
  const queries = ['marvel', 'batman', 'star wars']
  const randomQuery = queries[Math.floor(Math.random() * queries.length)]

  const response = await axios.get<SearchResponse>(
    `${BASE_URL}/?apikey=${API_KEY}&s=${randomQuery}&type=movie`
  )

  if (response.data.Response === 'True') {
    return response.data.Search.slice(0, 8)
  }
  return []
}

async function getPopularSeries(): Promise<SearchResult[]> {
  const queries = ['breaking', 'game of', 'stranger']
  const randomQuery = queries[Math.floor(Math.random() * queries.length)]

  const response = await axios.get<SearchResponse>(
    `${BASE_URL}/?apikey=${API_KEY}&s=${randomQuery}&type=series`
  )

  if (response.data.Response === 'True') {
    return response.data.Search.slice(0, 4)
  }
  return []
}

export default async function MoviesPage() {
  // Datos obtenidos en el servidor (SSR) con async/await
  const [movies, series] = await Promise.all([
    getPopularMovies(),
    getPopularSeries(),
  ])

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950">
      {/* ── Hero Header ── */}
      <header className="relative overflow-hidden border-b border-white/5">
        <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 via-transparent to-purple-500/10"></div>
        <div className="max-w-7xl mx-auto px-6 py-10 relative">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 mb-3 drop-shadow-lg">
              🎬 CineApp Gallery
            </h1>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Explora películas y series usando estrategias de renderizado híbrido.
              <span className="text-amber-400 font-semibold"> SSR</span> para contenido inicial +
              <span className="text-blue-400 font-semibold"> CSR</span> para búsqueda interactiva.
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        {/* ── Sección SSR: Películas Populares ── */}
        <section className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <h2 className="text-2xl font-bold text-white">
              🎥 Películas Populares
              <span className="ml-2 text-xs font-normal px-2 py-1 bg-green-500/20 text-green-300 rounded-full border border-green-500/30">
                SSR
              </span>
            </h2>
          </div>

          <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-2xl mb-4">
            <p className="text-gray-400 text-sm mb-6">
              💡 <strong className="text-gray-300">¿Por qué SSR?</strong> Este contenido es estático e ideal para SEO.
              Los datos se obtienen en el servidor antes de enviar el HTML al navegador, lo que permite una carga instantánea
              y que los motores de búsqueda indexen las películas.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {movies.map((movie) => (
                <div
                  key={movie.imdbID}
                  className="group relative bg-white/5 rounded-xl overflow-hidden border border-white/10 hover:border-amber-500/50 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-amber-500/10"
                >
                  <div className="aspect-[2/3] relative overflow-hidden">
                    {movie.Poster && movie.Poster !== 'N/A' ? (
                      <img
                        src={movie.Poster}
                        alt={movie.Title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                        <span className="text-4xl">🎬</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                    <div className="absolute bottom-0 left-0 right-0 p-3">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold rounded-full border bg-amber-500/20 text-amber-300 border-amber-500/30">
                        🎬 Película
                      </span>
                    </div>
                  </div>
                  <div className="p-3">
                    <h3 className="text-white text-sm font-semibold line-clamp-2 mb-1">
                      {movie.Title}
                    </h3>
                    <span className="text-gray-500 text-xs">{movie.Year}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Sección SSR: Series Populares ── */}
        <section className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <h2 className="text-2xl font-bold text-white">
              📺 Series Populares
              <span className="ml-2 text-xs font-normal px-2 py-1 bg-green-500/20 text-green-300 rounded-full border border-green-500/30">
                SSR
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {series.map((show) => (
              <div
                key={show.imdbID}
                className="group relative bg-white/5 backdrop-blur rounded-xl overflow-hidden border border-white/10 hover:border-purple-500/50 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/10"
              >
                <div className="aspect-[2/3] relative overflow-hidden">
                  {show.Poster && show.Poster !== 'N/A' ? (
                    <img
                      src={show.Poster}
                      alt={show.Title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                      <span className="text-4xl">📺</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold rounded-full border bg-purple-500/20 text-purple-300 border-purple-500/30">
                      📺 Serie
                    </span>
                  </div>
                </div>
                <div className="p-3">
                  <h3 className="text-white text-sm font-semibold line-clamp-2 mb-1">
                    {show.Title}
                  </h3>
                  <span className="text-gray-500 text-xs">{show.Year}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Sección CSR: Búsqueda Interactiva ── */}
        <ClientSearch />

        {/* ── Tabla de Justificación SSR vs CSR ── */}
        <section className="mt-12">
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-2xl">
            <h3 className="text-white text-2xl font-bold mb-4">📊 Justificación de Estrategias</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-3 px-4 text-gray-400 font-semibold">Componente</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-semibold">Estrategia</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-semibold">Justificación</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-white/5">
                    <td className="py-3 px-4 text-white font-medium">Películas Populares</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-1 bg-green-500/20 text-green-300 rounded-full text-xs border border-green-500/30">SSR</span>
                    </td>
                    <td className="py-3 px-4 text-gray-400">
                      Contenido estático ideal para SEO. Se obtiene en el servidor con <code className="text-amber-400">async/await</code> y el HTML llega con los datos pre-renderizados.
                    </td>
                  </tr>
                  <tr className="border-b border-white/5">
                    <td className="py-3 px-4 text-white font-medium">Series Populares</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-1 bg-green-500/20 text-green-300 rounded-full text-xs border border-green-500/30">SSR</span>
                    </td>
                    <td className="py-3 px-4 text-gray-400">
                      Mismo caso: datos estáticos que no requieren interacción del usuario. Carga rápida sin JavaScript.
                    </td>
                  </tr>
                  <tr className="border-b border-white/5">
                    <td className="py-3 px-4 text-white font-medium">Búsqueda Interactiva</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-1 bg-blue-500/20 text-blue-300 rounded-full text-xs border border-blue-500/30">CSR</span>
                    </td>
                    <td className="py-3 px-4 text-gray-400">
                      Requiere <code className="text-amber-400">useState</code> y <code className="text-amber-400">useEffect</code> para manejar inputs, filtros y resultados en tiempo real sin recargar la página.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-white font-medium">Modal de Detalles</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-1 bg-blue-500/20 text-blue-300 rounded-full text-xs border border-blue-500/30">CSR</span>
                    </td>
                    <td className="py-3 px-4 text-gray-400">
                      Se abre al hacer click (evento del usuario). Usa <code className="text-amber-400">useState</code> para controlar la visibilidad y <code className="text-amber-400">axios</code> para obtener detalles bajo demanda.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-12 text-center text-gray-600 text-sm pb-8">
          <p>Desarrollado con Next.js • OMDb API • Tailwind CSS</p>
          <p className="mt-1">Semana 09 - Desarrollo de Aplicaciones Web Avanzado</p>
        </footer>
      </main>
    </div>
  )
}
