import { useEffect, useState } from 'react'
import { hotelsAPI, bookingsAPI } from '../../api/client'
import PageHeader from '../../components/PageHeader'
import { Search } from 'lucide-react'

export default function HotelGuests() {
  const [bookings, setBookings] = useState([])
  const [q, setQ] = useState('')

  useEffect(() => {
    hotelsAPI.myManaged().then(({ data }) =>
      Promise.all(data.map(h => bookingsAPI.forHotel(h.hotel_id).then(r => r.data)))
    ).then((arr) => setBookings(arr.flat()))
  }, [])

  // Aggregate by guest
  const map = {}
  bookings.forEach((b) => {
    const key = b.user_id
    if (!map[key]) map[key] = { user_id: b.user_id, name: b.guest_name, bookings: 0, spent: 0, last: '' }
    map[key].bookings += 1
    map[key].spent += b.total_price
    if (!map[key].last || b.check_in > map[key].last) map[key].last = b.check_in
  })
  const guests = Object.values(map).filter((g) => !q || g.name.toLowerCase().includes(q.toLowerCase()))

  return (
    <>
      <PageHeader title="Guest Management" />
      <div className="p-8">
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Search size={18} className="text-navy/40" />
            <input className="input max-w-md" placeholder="Search by name..." value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-navy/60 uppercase tracking-wider">
                <th className="py-3">Guest</th><th>Total Bookings</th><th>Total Spent</th><th>Last Stay</th>
              </tr>
            </thead>
            <tbody>
              {guests.map((g) => (
                <tr key={g.user_id} className="border-t border-sand-light">
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-navy text-white flex items-center justify-center text-xs font-semibold">
                        {g.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </div>
                      {g.name}
                    </div>
                  </td>
                  <td className="text-center">{g.bookings}</td>
                  <td className="font-semibold">${g.spent.toFixed(0)}</td>
                  <td className="text-xs text-navy/60">{g.last}</td>
                </tr>
              ))}
              {guests.length === 0 && <tr><td colSpan="4" className="py-8 text-center text-navy/50">No guests yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
