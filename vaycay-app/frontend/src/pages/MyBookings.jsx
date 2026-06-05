import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { bookingsAPI } from '../api/client'

export default function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [tab, setTab] = useState('upcoming')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    bookingsAPI.mine().then(({ data }) => { setBookings(data); setLoading(false) })
  }, [])

  const today = new Date().toISOString().split('T')[0]
  const tabs = {
    upcoming: bookings.filter((b) => b.check_in >= today && b.status !== 'cancelled'),
    past: bookings.filter((b) => b.check_out < today && b.status !== 'cancelled'),
    cancelled: bookings.filter((b) => b.status === 'cancelled'),
  }
  const list = tabs[tab]

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <h1 className="font-display font-bold text-3xl text-navy">My Bookings</h1>
      <p className="text-navy/70 mt-1">Manage your upcoming, past and cancelled stays</p>

      <div className="flex gap-2 mt-4">
        {Object.entries({ upcoming: 'Upcoming', past: 'Past', cancelled: 'Cancelled' }).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`px-4 py-2 rounded-md text-sm font-medium ${tab === k ? 'bg-navy text-white' : 'bg-white text-navy/70'}`}
          >
            {label} ({tabs[k].length})
          </button>
        ))}
      </div>

      {loading ? <p className="mt-6">Loading...</p> : (
        <div className="space-y-3 mt-6">
          {list.length === 0 && <div className="card text-center text-navy/60">No bookings in this category.</div>}
          {list.map((b) => (
            <div key={b.booking_id} className="card flex flex-col md:flex-row gap-4 items-start md:items-center">
              <div className="bg-sand-light w-20 h-20 rounded-lg flex items-center justify-center text-3xl">🏨</div>
              <div className="flex-1">
                <h3 className="font-display font-bold text-navy text-lg">{b.hotel_name}</h3>
                <p className="text-sm text-navy/70">{b.room_type} · {b.check_in} → {b.check_out}</p>
                <p className="text-xs text-navy/50 mt-1">Ref: {b.ref_number}</p>
                <span className={`pill mt-2 ${b.status === 'confirmed' ? 'bg-emerald-100 text-emerald-700' : b.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                  {b.status}
                </span>
              </div>
              <div className="text-right">
                <p className="font-bold text-navy text-xl">${b.total_price.toFixed(2)}</p>
                <div className="flex gap-2 mt-2">
                  <Link to={`/bookings/${b.booking_id}`} className="btn-outline text-sm">View</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
