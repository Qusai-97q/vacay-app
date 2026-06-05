import { useEffect, useState } from 'react'
import { hotelsAPI, bookingsAPI } from '../../api/client'
import PageHeader from '../../components/PageHeader'

export default function HotelReports() {
  const [hotels, setHotels] = useState([])
  const [bookings, setBookings] = useState([])

  useEffect(() => {
    hotelsAPI.myManaged().then(({ data }) => {
      setHotels(data)
      return Promise.all(data.map(h => bookingsAPI.forHotel(h.hotel_id).then(r => r.data.map(b => ({ ...b, hotel: h })))))
    }).then((arr) => setBookings(arr.flat()))
  }, [])

  const revenue = bookings.filter(b => b.status === 'confirmed' || b.status === 'completed').reduce((s, b) => s + b.total_price, 0)
  const byHotel = {}
  bookings.forEach((b) => {
    const hid = b.hotel?.hotel_id
    if (!byHotel[hid]) byHotel[hid] = { hotel: b.hotel, revenue: 0, bookings: 0 }
    if (b.status !== 'cancelled') {
      byHotel[hid].revenue += b.total_price
      byHotel[hid].bookings += 1
    }
  })

  return (
    <>
      <PageHeader title="Reports & Analytics" actions={
        <div className="flex gap-2">
          <button className="btn-outline">Export PDF</button>
          <button className="btn-outline">Excel</button>
        </div>
      } />
      <div className="p-8 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KPI label="REVENUE" value={`$${revenue.toFixed(0)}`} delta="↑ +15%" />
          <KPI label="TOTAL BOOKINGS" value={bookings.length} delta="↑ +8%" />
          <KPI label="HOTELS" value={hotels.length} delta="active" />
          <KPI label="AVG BOOKING" value={`$${bookings.length ? (revenue / bookings.length).toFixed(0) : 0}`} delta="per stay" />
        </div>

        <div className="card">
          <h3 className="font-display font-bold text-navy">Performance by Hotel</h3>
          <table className="w-full mt-4 text-sm">
            <thead>
              <tr className="text-left text-xs text-navy/60 uppercase tracking-wider">
                <th className="py-3">Hotel</th><th>Bookings</th><th>Revenue</th><th>Rating</th>
              </tr>
            </thead>
            <tbody>
              {Object.values(byHotel).map((b) => (
                <tr key={b.hotel.hotel_id} className="border-t border-sand-light">
                  <td className="py-3 font-medium text-navy">{b.hotel.name}</td>
                  <td className="text-center">{b.bookings}</td>
                  <td className="font-bold text-tan">${b.revenue.toFixed(0)}</td>
                  <td>★ {b.hotel.avg_rating ? b.hotel.avg_rating.toFixed(1) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

function KPI({ label, value, delta }) {
  return (
    <div className="card border-t-4 border-tan">
      <p className="text-xs font-semibold text-navy/60 tracking-wider">{label}</p>
      <p className="text-3xl font-bold text-navy mt-2">{value}</p>
      <p className="text-xs text-emerald-600 mt-1">{delta}</p>
    </div>
  )
}
