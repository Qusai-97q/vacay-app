import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { hotelsAPI, roomsAPI, reviewsAPI } from '../api/client'
import { useAuth } from '../hooks/AuthContext'
import { MapPin, Wifi, Coffee, Car, Dumbbell, Droplets, Star, Users } from 'lucide-react'

const amenityIcons = {
  wifi: { Icon: Wifi, label: 'WiFi' },
  breakfast: { Icon: Coffee, label: 'Breakfast' },
  parking: { Icon: Car, label: 'Parking' },
  gym: { Icon: Dumbbell, label: 'Gym' },
  pool: { Icon: Droplets, label: 'Pool' },
  toiletries: { Icon: Droplets, label: 'Toiletries' },
}

export default function HotelDetail() {
  const { hotelId } = useParams()
  const nav = useNavigate()
  const { user } = useAuth()
  const [hotel, setHotel] = useState(null)
  const [rooms, setRooms] = useState([])
  const [reviews, setReviews] = useState([])

  useEffect(() => {
    Promise.all([
      hotelsAPI.get(hotelId).then(r => setHotel(r.data)),
      roomsAPI.forHotel(hotelId).then(r => setRooms(r.data)),
      reviewsAPI.forHotel(hotelId).then(r => setReviews(r.data)),
    ])
  }, [hotelId])

  if (!hotel) return <p className="text-center py-20">Loading...</p>

  const selectRoom = (roomId) => {
    if (!user) { nav('/login', { state: { from: `/hotels/${hotelId}` } }); return }
    nav(`/book/${roomId}/details`)
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <h1 className="font-display font-bold text-3xl text-navy">{hotel.name}, {hotel.city}</h1>
      <p className="text-tan mt-1">{'★'.repeat(hotel.star_rating || 4)}</p>

      <div className="grid lg:grid-cols-[2fr_1fr] gap-6 mt-6">
        {/* Hero image */}
        <img src={hotel.image_url || 'https://source.unsplash.com/900x500/?hotel'} alt={hotel.name} className="w-full h-[450px] object-cover rounded-xl shadow-soft" />

        {/* Info cards */}
        <div className="space-y-4">
          <div className="card">
            <h2 className="font-display font-bold text-xl text-navy">About this stay</h2>
            <p className="text-navy/75 text-sm mt-3">{hotel.description}</p>
          </div>
          <div className="card">
            <div className="flex items-center justify-between">
              <span className="pill bg-navy text-white">
                <Star size={12} className="mr-1" /> {hotel.avg_rating ? hotel.avg_rating.toFixed(1) : '—'}
              </span>
              <span className="text-sm text-navy/60">{hotel.review_count || 0} reviews</span>
            </div>
            <p className="text-sm text-navy/70 mt-3 flex items-start gap-1">
              <MapPin size={14} className="mt-0.5 shrink-0" /> {hotel.address || `${hotel.city}, ${hotel.country}`}
            </p>
          </div>
        </div>
      </div>

      <h2 className="font-display font-bold text-2xl text-navy mt-12 tracking-wider">CHOOSE YOUR ROOM</h2>
      <div className="grid md:grid-cols-2 gap-5 mt-6">
        {rooms.length === 0 && <p className="text-navy/60">No rooms available right now.</p>}
        {rooms.map((room) => (
          <div key={room.room_id} className="bg-white rounded-xl shadow-soft p-4 flex gap-4 hover:shadow-card transition">
            <img src={room.image_url || 'https://source.unsplash.com/200x150/?bedroom'} alt={room.type} className="w-32 h-32 object-cover rounded-lg" />
            <div className="flex-1">
              <h3 className="font-display font-bold text-navy">{room.type}</h3>
              <p className="text-xs text-navy/60 mt-1 flex items-center gap-2">
                <span>{room.bed_type}</span>
                {room.size_sqm && <span>· {room.size_sqm} m²</span>}
                <span className="flex items-center gap-0.5"><Users size={12} /> {room.capacity}</span>
              </p>
              <div className="flex flex-wrap gap-1 mt-2">
                {(room.amenities || '').split(',').filter(Boolean).slice(0, 4).map((a) => {
                  const info = amenityIcons[a.trim()]
                  if (!info) return null
                  return (
                    <span key={a} className="pill bg-sand-light text-navy/70 gap-1">
                      <info.Icon size={11} /> {info.label}
                    </span>
                  )
                })}
              </div>
              <div className="flex items-center justify-between mt-3">
                <span className="font-bold text-navy">${room.price_per_night}<span className="text-xs text-navy/60 font-normal">/night</span></span>
                <button onClick={() => selectRoom(room.room_id)} className="btn-tan text-sm">SELECT ROOM</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {reviews.length > 0 && (
        <>
          <h2 className="font-display font-bold text-2xl text-navy mt-12">Recent reviews</h2>
          <div className="grid md:grid-cols-2 gap-4 mt-5">
            {reviews.slice(0, 6).map((r) => (
              <div key={r.review_id} className="card">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-navy">{r.user_name}</span>
                  <span className="text-tan">{'★'.repeat(r.rating)}</span>
                </div>
                <p className="text-sm text-navy/75 mt-2">{r.comment}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
