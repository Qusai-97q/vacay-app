import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { hotelsAPI } from '../api/client'

export default function Deals() {
  const [hotels, setHotels] = useState([])
  useEffect(() => { hotelsAPI.list().then(({ data }) => setHotels(data)) }, [])

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <h1 className="text-center font-display font-bold text-4xl text-navy">Vaycay Deals</h1>
      <p className="text-center font-display italic text-tan mt-2">Hand-picked offers on stays you'll love</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
        {hotels.slice(0, 6).map((h, idx) => (
          <div key={h.hotel_id} className="bg-white rounded-2xl overflow-hidden shadow-soft hover:shadow-card transition">
            <img
              src={h.image_url || 'https://source.unsplash.com/600x400/?hotel'}
              alt={h.name}
              className="w-full h-56 object-cover"
            />
            <div className="p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-navy text-xl">{h.name}</h3>
                <span className="pill bg-tan/10 text-tan">−{10 + idx * 5}%</span>
              </div>
              <p className="text-sm text-navy/60 mt-1">{[h.city, h.country].filter(Boolean).join(', ')}</p>
              <p className="text-navy/80 text-sm mt-3 line-clamp-2">{h.description}</p>
              <div className="flex items-center justify-between mt-4">
                <span className="font-bold text-navy text-lg">${h.min_price || '—'}<span className="text-sm text-navy/60 font-normal">/night</span></span>
                <Link to={`/hotels/${h.hotel_id}`} className="btn-tan">View Deal</Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
