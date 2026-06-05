import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { hotelsAPI } from '../api/client'
import { Star, MapPin } from 'lucide-react'

export default function Search() {
  const [params] = useSearchParams()
  const q = params.get('q') || ''
  const [hotels, setHotels] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ minRating: 0, maxPrice: '' })

  useEffect(() => {
    hotelsAPI.list({ q }).then(({ data }) => { setHotels(data); setLoading(false) })
  }, [q])

  const filtered = hotels.filter((h) => {
    if (filters.minRating && (h.star_rating || 0) < filters.minRating) return false
    if (filters.maxPrice && (h.min_price || 0) > filters.maxPrice) return false
    return true
  })

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <p className="text-navy/70 mb-4">
        Showing {filtered.length} results {q && `for "${q}"`}
      </p>
      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6">
        <aside className="card sticky top-44 self-start">
          <h2 className="font-display font-bold text-navy text-lg">Filter Stays</h2>
          <div className="mt-4">
            <label className="text-sm font-medium text-navy block mb-1">Max Price ($)</label>
            <input type="number" className="input" value={filters.maxPrice} onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })} />
          </div>
          <div className="mt-4">
            <p className="text-sm font-medium text-navy mb-2">Star Rating</p>
            {[5, 4, 3].map((n) => (
              <label key={n} className="flex items-center gap-2 text-sm text-navy/80 py-1">
                <input type="radio" name="r" checked={filters.minRating === n} onChange={() => setFilters({ ...filters, minRating: n })} />
                {n}+ <span className="text-tan">{'★'.repeat(n)}</span>
              </label>
            ))}
            <button onClick={() => setFilters({ minRating: 0, maxPrice: '' })} className="text-xs text-tan underline mt-2">Reset</button>
          </div>
        </aside>

        <div className="space-y-4">
          {loading ? <p>Loading...</p> : filtered.length === 0 ? (
            <div className="card text-center text-navy/60">No hotels match your filters.</div>
          ) : filtered.map((h) => (
            <div key={h.hotel_id} className="bg-white rounded-xl shadow-soft flex overflow-hidden hover:shadow-card transition">
              <img src={h.image_url || 'https://source.unsplash.com/300x200/?hotel'} alt={h.name} className="w-56 h-44 object-cover" />
              <div className="flex-1 p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-display font-bold text-navy text-xl">{h.name}</h3>
                    <p className="text-tan text-sm">{'★'.repeat(h.star_rating || 4)}</p>
                    <p className="text-navy/70 text-sm flex items-center gap-1 mt-1">
                      <MapPin size={14} /> {[h.city, h.country].filter(Boolean).join(', ')}
                    </p>
                  </div>
                  <div className="text-right">
                    {h.avg_rating ? (
                      <span className="pill bg-navy text-white">
                        <Star size={12} className="mr-1" /> {h.avg_rating.toFixed(1)}
                      </span>
                    ) : null}
                    <p className="text-xs text-navy/50 mt-1">{h.review_count || 0} reviews</p>
                  </div>
                </div>
                <p className="text-sm text-navy/70 mt-2 line-clamp-2">{h.description}</p>
                <div className="flex items-end justify-between mt-3">
                  <div>
                    <span className="text-2xl font-bold text-navy">${h.min_price || '—'}</span>
                    <span className="text-navy/60 text-sm">/night</span>
                  </div>
                  <Link to={`/hotels/${h.hotel_id}`} className="btn-tan">View Deal</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
