import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/AuthContext'
import Logo from '../components/Logo'
import { ArrowLeft } from 'lucide-react'

export default function Signup() {
  const { register } = useAuth()
  const nav = useNavigate()
  const [form, setForm] = useState({
    first_name: '', last_name: '', email: '', password: '', confirm: '',
    role: 'guest', agree: false,
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirm) { setError('Passwords do not match'); return }
    if (!form.agree) { setError('You must accept the terms'); return }
    setError(''); setLoading(true)
    try {
      const u = await register({
        name: `${form.first_name} ${form.last_name}`.trim(),
        email: form.email,
        password: form.password,
        role: form.role,
      })
      nav(u.role === 'system_admin' ? '/admin' : u.role === 'hotel_admin' ? '/hotel-admin' : '/')
    } catch (err) {
      setError(err.response?.data?.detail || 'Signup failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen grid md:grid-cols-[5fr_8fr]">
      <div
        className="relative bg-cover bg-center hidden md:flex flex-col justify-center p-12 text-white"
        style={{ backgroundImage: "linear-gradient(180deg,rgba(0,0,0,0.3),rgba(0,0,0,0.5)),url('https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200')" }}
      >
        <h1 className="font-display font-bold text-5xl">Find your perfect stay.</h1>
        <p className="font-display italic text-xl mt-3">Join thousands of travellers who trust Vaycay.</p>
        <div className="mt-10 bg-white/10 rounded-xl p-5 backdrop-blur">
          <p className="text-tan">★★★★★</p>
          <p className="font-display italic mt-2">"Booked my Paris trip in under 2 minutes!"</p>
          <p className="text-sm text-white/70 mt-1">— Sarah K., Istanbul</p>
        </div>
      </div>

      <div className="flex flex-col p-8 md:p-12 relative">
        <button onClick={() => nav('/')} className="flex items-center gap-1 text-navy/70 hover:text-navy text-sm w-max">
          <ArrowLeft size={16} /> Back
        </button>
        <div className="absolute top-8 right-8"><Logo /></div>
        <div className="flex-1 flex items-center justify-center py-6">
          <form onSubmit={submit} className="w-full max-w-2xl space-y-4">
            <h2 className="font-display font-bold text-3xl text-navy">Create your account</h2>
            <p className="text-navy/70 text-sm">Start booking your dream getaways today.</p>

            {error && <div className="pill bg-red-100 text-red-700 w-full justify-start">{error}</div>}

            <div className="grid md:grid-cols-2 gap-4">
              <FieldInput label="First Name" value={form.first_name} onChange={(v) => setForm({ ...form, first_name: v })} />
              <FieldInput label="Last Name" value={form.last_name} onChange={(v) => setForm({ ...form, last_name: v })} />
            </div>
            <FieldInput label="Email Address" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
            <div className="grid md:grid-cols-2 gap-4">
              <FieldInput label="Password" type="password" value={form.password} onChange={(v) => setForm({ ...form, password: v })} />
              <FieldInput label="Confirm Password" type="password" value={form.confirm} onChange={(v) => setForm({ ...form, confirm: v })} />
            </div>
            <div>
              <label className="text-sm font-medium text-navy block mb-1">Account type</label>
              <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="guest">Guest (book hotels)</option>
                <option value="hotel_admin">Hotel Admin (manage a hotel)</option>
              </select>
            </div>
            <label className="flex items-center gap-2 text-sm text-navy">
              <input type="checkbox" checked={form.agree} onChange={(e) => setForm({ ...form, agree: e.target.checked })} />
              I agree to the Terms of Service & Privacy Policy
            </label>

            <button disabled={loading} className="btn-primary w-full">{loading ? 'Creating...' : 'Create Account'}</button>

            <p className="text-center text-sm text-navy/70">
              Already have an account? <Link to="/login" className="text-tan font-medium">Log In →</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}

function FieldInput({ label, value, onChange, type = 'text' }) {
  return (
    <div>
      <label className="text-sm font-medium text-navy block mb-1">{label}</label>
      <input type={type} required className="input" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}
