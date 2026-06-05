import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { bookingsAPI } from '../api/client'
import { Check, Mail, Hotel, Globe } from 'lucide-react'

export default function BookingConfirmation() {
  const { bookingId } = useParams()
  const [booking, setBooking] = useState(null)

  useEffect(() => { bookingsAPI.get(bookingId).then(({ data }) => setBooking(data)) }, [bookingId])

  if (!booking) return <p className="text-center py-20">Loading...</p>

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="text-center">
        <div className="w-24 h-24 mx-auto bg-tan rounded-full flex items-center justify-center shadow-card">
          <Check size={56} className="text-white" />
        </div>
        <h1 className="font-display font-bold text-4xl text-navy mt-6">Booking Confirmed!</h1>
        <p className="text-navy/70 mt-2">Your reservation is secured. A confirmation email has been sent.</p>

        <div className="card max-w-md mx-auto mt-6">
          <p className="text-xs font-semibold text-tan tracking-wider">BOOKING REFERENCE</p>
          <p className="text-2xl font-bold text-navy mt-1">{booking.ref_number}</p>
        </div>
      </div>

      <div className="card mt-8 grid md:grid-cols-[auto_1fr] gap-6 items-center">
        <div className="bg-sand-light w-14 h-14 rounded-lg flex items-center justify-center text-2xl">🏨</div>
        <div>
          <h2 className="font-display font-bold text-xl text-navy">{booking.hotel_name}, {booking.hotel_city}</h2>
          <p className="text-sm text-navy/70">{booking.room_type}</p>
        </div>
        <div className="md:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-sand-dark">
          <Stat label="CHECK-IN" value={booking.check_in} />
          <Stat label="CHECK-OUT" value={booking.check_out} />
          <Stat label="GUESTS" value={`${booking.guests} Guests`} />
          <Stat label="TOTAL PAID" value={`$${booking.total_price.toFixed(2)}`} highlight />
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-3 mt-6">
        <button className="btn-outline">Download Receipt</button>
        <button className="btn-outline">Add to Calendar</button>
        <Link to="/my-bookings" className="btn-tan">View My Bookings</Link>
      </div>

      <h2 className="font-display font-bold text-2xl text-navy text-center mt-12">What's Next</h2>
      <div className="grid md:grid-cols-3 gap-4 mt-4">
        <Next icon={Mail} text="Check email for full confirmation" />
        <Next icon={Hotel} text="Contact hotel for early check-in" />
        <Next icon={Globe} text="Explore nearby attractions" />
      </div>
    </div>
  )
}

function Stat({ label, value, highlight }) {
  return (
    <div>
      <p className="text-xs font-semibold text-navy/60 tracking-wider">{label}</p>
      <p className={`mt-1 font-semibold ${highlight ? 'text-tan text-xl' : 'text-navy'}`}>{value}</p>
    </div>
  )
}
function Next({ icon: Icon, text }) {
  return (
    <div className="card text-center">
      <Icon size={20} className="text-tan mx-auto" />
      <p className="text-sm text-navy/80 mt-2">{text}</p>
    </div>
  )
}
