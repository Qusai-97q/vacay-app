import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { roomsAPI, hotelsAPI, bookingsAPI } from '../api/client'
import { useAuth } from '../hooks/AuthContext'

export default function BookingGuestDetails() {
  const { roomId } = useParams()
  const nav = useNavigate()
  const { user } = useAuth()
  const [room, setRoom] = useState(null)
  const [hotel, setHotel] = useState(null)
  const today = new Date().toISOString().split('T')[0]
  const tmw = new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0]
  const [form, setForm] = useState({
    title: 'Mr', first_name: user?.name?.split(' ')[0] || '', last_name: user?.name?.split(' ').slice(1).join(' ') || '',
    email: user?.email || '', phone: user?.phone || '', country: 'Turkey', city: 'Istanbul',
    check_in: today, check_out: tmw, guests: 2, special_requests: '',
  })
  const [error, setError] = useState('')

  useEffect(() => {
    roomsAPI.get(roomId).then(({ data }) => {
      setRoom(data)
      return hotelsAPI.get(data.hotel_id)
    }).then(({ data }) => setHotel(data))
  }, [roomId])

  const nights = Math.max(1, Math.ceil((new Date(form.check_out) - new Date(form.check_in)) / 86400000))
  const subtotal = room ? room.price_per_night * nights : 0
  const taxes = subtotal * 0.10
  const total = subtotal + taxes

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const { data } = await bookingsAPI.create({
        room_id: parseInt(roomId),
        check_in: form.check_in,
        check_out: form.check_out,
        guests: form.guests,
        special_requests: form.special_requests,
      })
      nav(`/book/${data.booking_id}/payment`)
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not create booking')
    }
  }

  if (!room || !hotel) return <p className="text-center py-20">Loading...</p>

  return (
    <div className="max-w-7xl mx-auto px-6 py-6">
      <Stepper step={1} />
      <h1 className="font-display font-bold text-3xl text-navy mt-6">Your Details</h1>
      <p className="text-navy/70 text-sm">Fill in your information to complete the booking.</p>

      <div className="grid lg:grid-cols-[2fr_1fr] gap-6 mt-6">
        <form onSubmit={submit} className="card space-y-4">
          <h2 className="font-display font-bold text-xl text-navy">Guest Information</h2>
          {error && <div className="pill bg-red-100 text-red-700">{error}</div>}

          <div className="grid grid-cols-1 md:grid-cols-[120px_1fr_1fr] gap-3">
            <Field label="Title">
              <select className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}>
                <option>Mr</option><option>Mrs</option><option>Ms</option><option>Dr</option>
              </select>
            </Field>
            <Field label="First Name"><input required className="input" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} /></Field>
            <Field label="Last Name"><input required className="input" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} /></Field>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            <Field label="Email"><input type="email" required className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
            <Field label="Phone"><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            <Field label="Country"><input className="input" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} /></Field>
            <Field label="City"><input className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></Field>
          </div>
          <div className="grid md:grid-cols-3 gap-3">
            <Field label="Check-in"><input type="date" required className="input" value={form.check_in} onChange={(e) => setForm({ ...form, check_in: e.target.value })} /></Field>
            <Field label="Check-out"><input type="date" required className="input" value={form.check_out} onChange={(e) => setForm({ ...form, check_out: e.target.value })} /></Field>
            <Field label="Guests"><input type="number" min="1" required className="input" value={form.guests} onChange={(e) => setForm({ ...form, guests: parseInt(e.target.value || '1') })} /></Field>
          </div>
          <Field label="Special Requests (optional)">
            <textarea rows="3" className="input" value={form.special_requests} onChange={(e) => setForm({ ...form, special_requests: e.target.value })} placeholder="Late check-in, dietary requirements…" />
          </Field>

          <div className="flex items-center justify-between pt-4">
            <Link to={`/hotels/${room.hotel_id}`} className="btn-outline">← Back</Link>
            <button className="btn-primary">Continue to Payment →</button>
          </div>
        </form>

        <BookingSummary hotel={hotel} room={room} nights={nights} subtotal={subtotal} taxes={taxes} total={total} checkin={form.check_in} checkout={form.check_out} guests={form.guests} />
      </div>
    </div>
  )
}

export function Stepper({ step }) {
  return (
    <div className="bg-white rounded-md shadow-soft inline-flex">
      {[
        { n: 1, label: 'Your Details' },
        { n: 2, label: 'Payment' },
        { n: 3, label: 'Confirmation' },
      ].map((s, i) => (
        <div key={s.n} className={`px-6 py-3 text-sm font-medium ${s.n === step ? 'bg-navy text-white' : 'text-navy/60'} ${i > 0 ? 'border-l border-sand-dark' : ''}`}>
          ① {s.label}
        </div>
      ))}
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div>
      <label className="text-sm font-medium text-navy block mb-1">{label}</label>
      {children}
    </div>
  )
}

export function BookingSummary({ hotel, room, nights, subtotal, taxes, total, checkin, checkout, guests }) {
  return (
    <aside className="card self-start sticky top-44 space-y-3">
      <h3 className="font-display font-bold text-lg text-navy">Booking Summary</h3>
      <div className="flex gap-3 bg-sand-light rounded-lg p-3">
        <div className="text-2xl">🏨</div>
        <div>
          <p className="font-semibold text-navy text-sm">{hotel.name}</p>
          <p className="text-xs text-navy/60">{room.type} · {hotel.city}</p>
        </div>
      </div>
      <Row label="Check-in" value={checkin} />
      <Row label="Check-out" value={checkout} />
      <Row label="Nights" value={nights} />
      <Row label="Guests" value={guests} />
      <Row label={`Room × ${nights}`} value={`$${subtotal.toFixed(2)}`} />
      <Row label="Taxes (10%)" value={`$${taxes.toFixed(2)}`} />
      <div className="flex items-center justify-between pt-3 border-t-2 border-sand-dark">
        <span className="font-bold text-navy">TOTAL</span>
        <span className="text-2xl font-bold text-navy">${total.toFixed(2)}</span>
      </div>
      <div className="pill bg-emerald-50 text-emerald-700 w-full justify-start text-xs">
        ✓ Free cancellation up to 48 h before check-in
      </div>
    </aside>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between text-sm text-navy/80 border-b border-sand-light pb-2">
      <span>{label}</span><span className="font-medium text-navy">{value}</span>
    </div>
  )
}
