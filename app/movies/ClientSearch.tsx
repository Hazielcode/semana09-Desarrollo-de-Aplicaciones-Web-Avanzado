'use client'

import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'

const API_KEY = 'f1def80d'
const BASE_URL = 'https://www.omdbapi.com'

interface SearchResult {
  imdbID: string
  Title: string
  Year: string
  Type: string
  Poster: string
}

interface MovieDetail {
  imdbID: string
  Title: string
  Year: string
  Rated: string
  Released: string
  Runtime: string
  Genre: string
  Director: string
  Writer: string
  Actors: string
  Plot: string
  Language: string
  Country: string
  Awards: string
  Poster: string
  Ratings: Array<{ Source: string; Value: string }>
  imdbRating: string
  imdbVotes: string
  Type: string
  BoxOffice?: string
}

export default function ClientSearch() {
  const [query, setQuery] = useState('')
  const [yearFilter, setYearFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [selectedMovie, setSelectedMovie] = useState<MovieDetail | null>(null)
  const [modalLoading, setModalLoading] = useState(false)

  // ── Búsqueda con debounce ──
  // CSR: La búsqueda se ejecuta en el navegador porque requiere
  // interactividad en tiempo real (useState, useEffect, eventos del usuario).
  // SSR no es adecuado aquí porque el usuario escribe dinámicamente.

  const searchMovies = useCallback(async () => {
    if (query.trim().length < 3) {
      setResults([])
      return
    }

    setLoading(true)
    setError('')

    try {
      let url = `${BASE_URL}/?apikey=${API_KEY}&s=${encodeURIComponent(query.trim())}`
      if (yearFilter) url += `&y=${yearFilter}`
      if (typeFilter) url += `&type=${typeFilter}`

      const response = await axios.get(url)

      if (response.data.Response === 'True') {
        setResults(response.data.Search)
      } else {
        setResults([])
        setError(response.data.Error || 'No se encontraron resultados')
      }
    } catch {
      setError('Error al buscar. Intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }, [query, yearFilter, typeFilter])

  useEffect(() => {
    const timer = setTimeout(() => {
      searchMovies()
    }, 500)

    return () => clearTimeout(timer)
  }, [searchMovies])

  // ── Obtener detalles de la película ──
  const fetchMovieDetail = async (imdbID: string) => {
    setModalLoading(true)
    try {
      const response = await axios.get(
        `${BASE_URL}/?apikey=${API_KEY}&i=${imdbID}&plot=full`
      )
      if (response.data.Response === 'True') {
        setSelectedMovie(response.data)
      }
    } catch {
      console.error('Error fetching movie details')
    } finally {
      setModalLoading(false)
    }
  }

  const closeModal = () => setSelectedMovie(null)

  // ── Badge de tipo ──
  const typeBadge = (type: string) => {
    const styles: Record<string, string> = {
      movie: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      series: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
      episode: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
    }
    const icons: Record<string, string> = {
      movie: '🎬',
      series: '📺',
      episode: '📼',
    }
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold rounded-full border ${styles[type] || styles.movie}`}>
        {icons[type] || '🎬'} {type === 'movie' ? 'Película' : type === 'series' ? 'Serie' : 'Episodio'}
      </span>
    )
  }

  return (
    <>
      {/* ── Sección de Búsqueda CSR ── */}
      <section className="mb-12">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
          <h2 className="text-2xl font-bold text-white">
            🔍 Búsqueda Interactiva
            <span className="ml-2 text-xs font-normal px-2 py-1 bg-blue-500/20 text-blue-300 rounded-full border border-blue-500/30">
              CSR
            </span>
          </h2>
        </div>

        <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-2xl">
          <p className="text-gray-400 text-sm mb-4">
            💡 <strong className="text-gray-300">¿Por qué CSR?</strong> La búsqueda requiere interactividad en tiempo real:
            el usuario escribe, filtra y los resultados se actualizan sin recargar la página. Esto es imposible con SSR.
          </p>

          {/* Inputs de búsqueda */}
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <div className="md:col-span-1">
              <label className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-1 block">
                Título
              </label>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ej: Avengers, Breaking Bad..."
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
              />
            </div>
            <div>
              <label className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-1 block">
                Año
              </label>
              <input
                type="text"
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                placeholder="Ej: 2024"
                maxLength={4}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
              />
            </div>
            <div>
              <label className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-1 block">
                Tipo
              </label>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
              >
                <option value="" className="bg-gray-900">Todos</option>
                <option value="movie" className="bg-gray-900">🎬 Películas</option>
                <option value="series" className="bg-gray-900">📺 Series</option>
              </select>
            </div>
          </div>

          {/* Estado de carga */}
          {loading && (
            <div className="flex items-center justify-center gap-3 py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500"></div>
              <p className="text-gray-400">Buscando...</p>
            </div>
          )}

          {/* Error */}
          {error && !loading && (
            <div className="text-center py-8">
              <p className="text-gray-500 text-lg">😕 {error}</p>
            </div>
          )}

          {/* Resultados de búsqueda */}
          {!loading && results.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {results.map((movie) => (
                <button
                  key={movie.imdbID}
                  onClick={() => fetchMovieDetail(movie.imdbID)}
                  className="group relative bg-white/5 rounded-xl overflow-hidden border border-white/10 hover:border-amber-500/50 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-amber-500/10 text-left"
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
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <div className="absolute bottom-2 left-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <p className="text-amber-400 text-xs font-semibold">Click para ver detalles →</p>
                    </div>
                  </div>
                  <div className="p-3">
                    <h3 className="text-white text-sm font-semibold line-clamp-2 mb-1 group-hover:text-amber-400 transition-colors">
                      {movie.Title}
                    </h3>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500 text-xs">{movie.Year}</span>
                      {typeBadge(movie.Type)}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Estado inicial */}
          {!loading && !error && results.length === 0 && query.length < 3 && (
            <div className="text-center py-12">
              <span className="text-5xl mb-4 block">🍿</span>
              <p className="text-gray-500">Escribe al menos 3 caracteres para buscar</p>
            </div>
          )}
        </div>
      </section>

      {/* ── Modal de Detalles ── */}
      {(selectedMovie || modalLoading) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in"
          onClick={closeModal}
        >
          <div
            className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-white/10 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {modalLoading ? (
              <div className="flex items-center justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
              </div>
            ) : selectedMovie ? (
              <>
                {/* Botón cerrar */}
                <button
                  onClick={closeModal}
                  className="absolute top-4 right-4 z-10 w-10 h-10 bg-white/10 hover:bg-red-500 rounded-full flex items-center justify-center text-white transition-colors"
                >
                  ✕
                </button>

                {/* Header con poster */}
                <div className="md:flex">
                  <div className="md:w-1/3 flex-shrink-0">
                    {selectedMovie.Poster && selectedMovie.Poster !== 'N/A' ? (
                      <img
                        src={selectedMovie.Poster}
                        alt={selectedMovie.Title}
                        className="w-full h-64 md:h-full object-cover rounded-t-2xl md:rounded-l-2xl md:rounded-tr-none"
                      />
                    ) : (
                      <div className="w-full h-64 md:h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center rounded-t-2xl md:rounded-l-2xl md:rounded-tr-none">
                        <span className="text-6xl">🎬</span>
                      </div>
                    )}
                  </div>

                  <div className="p-6 md:w-2/3">
                    <div className="flex items-start gap-3 mb-3">
                      {typeBadge(selectedMovie.Type)}
                      {selectedMovie.Rated && selectedMovie.Rated !== 'N/A' && (
                        <span className="px-2 py-0.5 text-xs font-bold rounded border border-white/30 text-white">
                          {selectedMovie.Rated}
                        </span>
                      )}
                    </div>

                    <h2 className="text-3xl font-bold text-white mb-1">{selectedMovie.Title}</h2>
                    <p className="text-gray-400 mb-4">
                      {selectedMovie.Year} • {selectedMovie.Runtime} • {selectedMovie.Genre}
                    </p>

                    {/* Rating */}
                    {selectedMovie.imdbRating && selectedMovie.imdbRating !== 'N/A' && (
                      <div className="flex items-center gap-4 mb-4 p-3 bg-amber-500/10 rounded-xl border border-amber-500/20">
                        <div className="text-center">
                          <div className="text-3xl font-bold text-amber-400">⭐ {selectedMovie.imdbRating}</div>
                          <p className="text-gray-500 text-xs">{selectedMovie.imdbVotes} votos</p>
                        </div>
                        {selectedMovie.Ratings?.map((rating) => (
                          <div key={rating.Source} className="text-center border-l border-white/10 pl-4">
                            <p className="text-white font-semibold text-sm">{rating.Value}</p>
                            <p className="text-gray-500 text-xs">{rating.Source.replace('Internet Movie Database', 'IMDb')}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Sinopsis */}
                    <div className="mb-4">
                      <h3 className="text-white font-semibold mb-1">📖 Sinopsis</h3>
                      <p className="text-gray-400 text-sm leading-relaxed">{selectedMovie.Plot}</p>
                    </div>

                    {/* Info grid */}
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-gray-500">🎬 Director</span>
                        <p className="text-white font-medium">{selectedMovie.Director}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">🌍 País</span>
                        <p className="text-white font-medium">{selectedMovie.Country}</p>
                      </div>
                      <div className="col-span-2">
                        <span className="text-gray-500">🎭 Actores</span>
                        <p className="text-white font-medium">{selectedMovie.Actors}</p>
                      </div>
                      {selectedMovie.Awards && selectedMovie.Awards !== 'N/A' && (
                        <div className="col-span-2">
                          <span className="text-gray-500">🏆 Premios</span>
                          <p className="text-amber-400 font-medium">{selectedMovie.Awards}</p>
                        </div>
                      )}
                      {selectedMovie.BoxOffice && selectedMovie.BoxOffice !== 'N/A' && (
                        <div className="col-span-2">
                          <span className="text-gray-500">💰 Taquilla</span>
                          <p className="text-green-400 font-medium">{selectedMovie.BoxOffice}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}
    </>
  )
}
