import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { bookingsAPI } from '../api/client'

export default function BookingDetail() {
  const { bookingId } = useParams()
  const nav = useNavigate()
  const [booking, setBooking] = useState(null)
  const [confirm, setConfirm] = useState(false)

  useEffect(() => { bookingsAPI.get(bookingId).then(({ data }) => setBooking(data)) }, [bookingId])

  const cancel = async () => {
    await bookingsAPI.update(bookingId, { status: 'cancelled' })
    nav('/my-bookings')
  }

  if (!booking) return <p className="text-center py-20">Loading...</p>

  const nights = Math.ceil((new Date(booking.check_out) - new Date(booking.check_in)) / 86400000)
  const subtotal = booking.total_price / 1.10

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <Link to="/my-bookings" className="text-sm text-navy/60 hover:text-navy">My Bookings / {booking.ref_number}</Link>

      <div className="card mt-3 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-tan tracking-wider">BOOKING REFERENCE</p>
          <p className="text-2xl font-bold text-navy">{booking.ref_number}</p>
        </div>
        <span className={`pill ${booking.status === 'confirmed' ? 'bg-emerald-100 text-emerald-700' : 'bg-yellow-100 text-yellow-700'}`}>
          ✓ {booking.status}
        </span>
      </div>

      <div className="grid lg:grid-cols-[2fr_1fr] gap-6 mt-6">
        <div className="card">
          <div className="flex gap-4 items-start">
            <div className="bg-sand-light w-20 h-20 rounded-lg flex items-center justify-center text-3xl">🏨</div>
            <div>
              <h2 className="font-display font-bold text-navy text-xl">{booking.hotel_name}</h2>
              <p className="text-sm text-navy/70">{booking.hotel_city}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6 pt-6 border-t border-sand-dark">
            <Stat label="ROOM" value={booking.room_type} />
            <Stat label="GUESTS" value={booking.guests} />
            <Stat label="CHECK-IN" value={booking.check_in} />
            <Stat label="CHECK-OUT" value={booking.check_out} />
            <Stat label="NIGHTS" value={`${nights} night${nights !== 1 ? 's' : ''}`} />
          </div>

          <div className="mt-6 pt-6 border-t border-sand-dark">
            <h3 className="font-semibold text-navy">Actions</h3>
            <div className="flex flex-wrap gap-2 mt-3">
              <button className="btn-outline">Download Receipt</button>
              {booking.status === 'confirmed' && (
                <button onClick={() => setConfirm(true)} className="btn-outline text-red-600 border-red-200">Cancel Booking</button>
              )}
            </div>
            {confirm && (
              <div className="bg-red-50 border border-red-200 rounded-md p-3 mt-3">
                <p className="text-sm text-red-700">Are you sure? This cannot be undone.</p>
                <div className="flex gap-2 mt-2">
                  <button onClick={cancel} className="bg-red-600 text-white px-3 py-1 rounded text-sm">Yes, cancel</button>
                  <button onClick={() => setConfirm(false)} className="btn-outline text-sm">Keep booking</button>
                </div>
              </div>
            )}
          </div>
        </div>

        <aside className="card space-y-2">
          <h3 className="font-display font-bold text-navy">Price Breakdown</h3>
          <Row label={`Room × ${nights} nights`} value={`$${subtotal.toFixed(2)}`} />
          <Row label="Taxes (10%)" value={`$${(booking.total_price - subtotal).toFixed(2)}`} />
          <div className="flex justify-between pt-3 border-t-2 border-sand-dark">
            <span className="font-bold text-navy">TOTAL PAID</span>
            <span className="text-2xl font-bold text-tan">${booking.total_price.toFixed(2)}</span>
          </div>
          <div className="pill bg-emerald-50 text-emerald-700 w-full justify-start text-xs">
            ✓ Payment completed
          </div>
        </aside>
      </div>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div>
      <p className="text-xs font-semibold text-navy/60 tracking-wider">{label}</p>
      <p className="font-medium text-navy mt-1">{value}</p>
    </div>
  )
}
function Row({ label, value }) {
  return <div className="flex justify-between text-sm text-navy/80"><span>{label}</span><span className="font-medium">{value}</span></div>
}
