import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { bookingsAPI } from '../api/client'
import { Stepper, BookingSummary } from './BookingGuestDetails'
import { Lock } from 'lucide-react'

export default function BookingPayment() {
  const { bookingId } = useParams()
  const nav = useNavigate()
  const [booking, setBooking] = useState(null)
  const [form, setForm] = useState({ card_number: '', cardholder_name: '', expiry: '', cvv: '', promo_code: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => { bookingsAPI.get(bookingId).then(({ data }) => setBooking(data)) }, [bookingId])

  const submit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      await bookingsAPI.pay(bookingId, form)
      nav(`/book/${bookingId}/confirmation`)
    } catch (err) {
      setError(err.response?.data?.detail || 'Payment failed')
    } finally { setLoading(false) }
  }

  if (!booking) return <p className="text-center py-20">Loading...</p>

  const nights = Math.max(1, Math.ceil((new Date(booking.check_out) - new Date(booking.check_in)) / 86400000))
  const subtotal = booking.total_price / 1.10
  const taxes = booking.total_price - subtotal

  return (
    <div className="max-w-7xl mx-auto px-6 py-6">
      <Stepper step={2} />
      <h1 className="font-display font-bold text-3xl text-navy mt-6 flex items-center gap-2">
        Secure Payment <Lock size={22} className="text-tan" />
      </h1>
      <p className="text-navy/70 text-sm">Your payment info is encrypted and secure. 🔒</p>

      <div className="grid lg:grid-cols-[2fr_1fr] gap-6 mt-6">
        <form onSubmit={submit} className="card space-y-4">
          <h2 className="font-display font-bold text-xl text-navy">Card Details</h2>
          {error && <div className="pill bg-red-100 text-red-700">{error}</div>}

          <div className="flex gap-2">
            {['VISA', 'MC', 'AMEX', '🔒 SSL Secure'].map((b) => (
              <span key={b} className="pill bg-sand-light text-navy/70">{b}</span>
            ))}
          </div>

          <Field label="Card Number">
            <input required className="input" placeholder="1234 5678 9012 3456" value={form.card_number} onChange={(e) => setForm({ ...form, card_number: e.target.value })} />
          </Field>
          <Field label="Cardholder Name">
            <input required className="input" placeholder="John Doe" value={form.cardholder_name} onChange={(e) => setForm({ ...form, cardholder_name: e.target.value })} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Expiry"><input required className="input" placeholder="MM / YY" value={form.expiry} onChange={(e) => setForm({ ...form, expiry: e.target.value })} /></Field>
            <Field label="CVV"><input required className="input" placeholder="•••" value={form.cvv} onChange={(e) => setForm({ ...form, cvv: e.target.value })} /></Field>
          </div>

          <Field label="Promo Code">
            <div className="flex gap-2">
              <input className="input flex-1" placeholder="Enter promo code" value={form.promo_code} onChange={(e) => setForm({ ...form, promo_code: e.target.value })} />
              <button type="button" className="btn-outline">Apply</button>
            </div>
          </Field>

          <div className="text-center pt-4">
            <button disabled={loading} className="btn-primary w-full md:w-2/3">
              💳 {loading ? 'Processing...' : `Pay $${booking.total_price.toFixed(2)} Now`}
            </button>
            <p className="text-xs text-navy/50 mt-2">By clicking Pay Now you agree to our Terms and Privacy Policy</p>
            <Link to={`/book/${booking.room_id}/details`} className="btn-ghost mt-2 inline-flex">← Back to Details</Link>
          </div>
        </form>

        <BookingSummary
          hotel={{ name: booking.hotel_name, city: booking.hotel_city }}
          room={{ type: booking.room_type }}
          nights={nights} subtotal={subtotal} taxes={taxes} total={booking.total_price}
          checkin={booking.check_in} checkout={booking.check_out} guests={booking.guests}
        />
      </div>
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
