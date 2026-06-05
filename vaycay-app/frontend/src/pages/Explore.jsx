import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { hotelsAPI } from '../api/client'
import { Star, MapPin } from 'lucide-react'

export default function Explore() {
  const [hotels, setHotels] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    hotelsAPI.list().then(({ data }) => { setHotels(data); setLoading(false) })
  }, [])

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <h1 className="text-center font-display font-bold text-4xl text-navy">Featured Vaycay Escapes</h1>
      <p className="text-center font-display italic text-tan mt-2">Explore a curated list of unforgettable stays around the world</p>

      {loading ? (
        <p className="text-center mt-12">Loading...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
          {hotels.map((h) => (
            <div key={h.hotel_id} className="bg-tan-light rounded-3xl overflow-hidden shadow-soft hover:shadow-card transition flex flex-col">
              <div className="text-center py-3 px-4 font-display text-navy font-semibold">
                {[h.city, h.country].filter(Boolean).join(', ')}
              </div>
              <div className="px-3">
                <img
                  src={h.image_url || `https://source.unsplash.com/600x400/?hotel,${encodeURIComponent(h.city || 'travel')}`}
                  alt={h.name}
                  className="w-full h-48 object-cover rounded-xl"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col text-center">
                <h3 className="font-display italic font-bold text-navy text-lg">{h.name}</h3>
                <p className="text-sm text-navy/70 mt-1 line-clamp-2 flex-1">{h.description}</p>
                <p className="font-display text-navy mt-3">
                  Starting at <span className="font-bold text-tan">${h.min_price || '—'}/night</span>
                </p>
                <Link
                  to={`/hotels/${h.hotel_id}`}
                  className="mt-3 inline-flex justify-center bg-tan text-white py-2 rounded-md font-medium hover:bg-tan/90"
                >
                  View More
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
