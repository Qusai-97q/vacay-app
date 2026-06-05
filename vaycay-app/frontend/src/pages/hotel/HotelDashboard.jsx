import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { hotelsAPI, bookingsAPI } from '../../api/client'
import PageHeader from '../../components/PageHeader'
import { CalendarCheck, DollarSign, BarChart3, Star } from 'lucide-react'

export default function HotelDashboard() {
  const [hotels, setHotels] = useState([])
  const [bookings, setBookings] = useState([])

  useEffect(() => {
    hotelsAPI.myManaged().then(({ data }) => setHotels(data))
  }, [])

  useEffect(() => {
    if (hotels.length === 0) return
    Promise.all(hotels.map(h => bookingsAPI.forHotel(h.hotel_id).then(r => r.data))).then((arr) => {
      setBookings(arr.flat())
    })
  }, [hotels])

  const revenue = bookings.filter(b => b.status === 'confirmed' || b.status === 'completed').reduce((s, b) => s + b.total_price, 0)
  const avgRating = hotels.reduce((s, h) => s + (h.avg_rating || 0), 0) / Math.max(1, hotels.filter(h => h.avg_rating).length || 1)

  return (
    <>
      <PageHeader title="Hotel Dashboard" />
      <div className="p-8 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Stat icon={CalendarCheck} label="TOTAL BOOKINGS" value={bookings.length} sub="across all your hotels" />
          <Stat icon={DollarSign} label="REVENUE" value={`$${revenue.toFixed(0)}`} sub="↑ +12% vs last month" />
          <Stat icon={BarChart3} label="HOTELS MANAGED" value={hotels.length} sub="active partner properties" />
          <Stat icon={Star} label="AVG RATING" value={avgRating ? avgRating.toFixed(1) : '—'} sub="across all hotels" />
        </div>

        <div className="card">
          <h3 className="font-display font-bold text-navy">Your Hotels</h3>
          <div className="grid md:grid-cols-2 gap-3 mt-4">
            {hotels.map((h) => (
              <div key={h.hotel_id} className="flex gap-3 bg-sand-light p-3 rounded-lg">
                <img src={h.image_url} alt={h.name} className="w-20 h-20 rounded-md object-cover" />
                <div className="flex-1">
                  <h4 className="font-semibold text-navy">{h.name}</h4>
                  <p className="text-xs text-navy/60">{[h.city, h.country].filter(Boolean).join(', ')}</p>
                  <p className="text-xs mt-1">
                    <span className={`pill text-xs ${h.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-yellow-100 text-yellow-700'}`}>{h.status}</span>
                  </p>
                </div>
              </div>
            ))}
            {hotels.length === 0 && <p className="text-navy/60 col-span-2">No hotels yet.</p>}
          </div>
        </div>

        <div className="card">
          <h3 className="font-display font-bold text-navy">Recent Reservations</h3>
          <table className="w-full mt-4 text-sm">
            <thead>
              <tr className="text-left text-xs text-navy/60 uppercase tracking-wider">
                <th className="py-2">Booking</th><th>Guest</th><th>Room</th><th>Check-in</th><th>Amount</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.slice(0, 6).map((b) => (
                <tr key={b.booking_id} className="border-t border-sand-light">
                  <td className="py-2 font-mono text-xs">{b.ref_number}</td>
                  <td>{b.guest_name}</td>
                  <td>{b.room_type}</td>
                  <td className="text-xs">{b.check_in}</td>
                  <td className="font-semibold">${b.total_price.toFixed(0)}</td>
                  <td><span className={`pill text-xs ${b.status === 'confirmed' ? 'bg-emerald-100 text-emerald-700' : 'bg-yellow-100 text-yellow-700'}`}>{b.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex gap-3">
          <Link to="/hotel-admin/rooms" className="btn-tan">Add New Room +</Link>
          <Link to="/hotel-admin/reports" className="btn-outline">View Reports</Link>
        </div>
      </div>
    </>
  )
}

function Stat({ icon: Icon, label, value, sub }) {
  return (
    <div className="card border-t-4 border-tan">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-xs font-semibold text-navy/60 tracking-wider">{label}</p>
          <p className="text-3xl font-bold text-navy mt-2">{value}</p>
          <p className="text-xs text-navy/60 mt-1">{sub}</p>
        </div>
        <div className="w-10 h-10 rounded-md bg-tan/10 flex items-center justify-center text-tan">
          <Icon size={20} />
        </div>
      </div>
    </div>
  )
}
