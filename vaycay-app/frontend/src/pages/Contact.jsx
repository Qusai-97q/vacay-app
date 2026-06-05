import { useState } from 'react'
import { Mail, Phone, MapPin } from 'lucide-react'

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [sent, setSent] = useState(false)

  const submit = (e) => { e.preventDefault(); setSent(true) }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <h1 className="text-center font-display font-bold text-4xl text-navy">Get in touch</h1>
      <p className="text-center text-navy/70 mt-2">Questions, partnerships, or just to say hi.</p>

      <div className="grid md:grid-cols-2 gap-10 mt-10">
        <div className="card space-y-5">
          <h2 className="font-display font-bold text-2xl text-navy">Contact information</h2>
          <Info icon={Mail} title="Email" value="hello@vaycay.com" />
          <Info icon={Phone} title="Phone" value="+90 555 123 4567" />
          <Info icon={MapPin} title="Address" value="Famagusta, North Cyprus" />
        </div>
        <form onSubmit={submit} className="card space-y-4">
          <h2 className="font-display font-bold text-2xl text-navy">Send us a message</h2>
          {sent && <div className="pill bg-emerald-100 text-emerald-700">Thanks — we'll be in touch.</div>}
          <Input label="Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
          <Input label="Email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
          <Input label="Subject" value={form.subject} onChange={(v) => setForm({ ...form, subject: v })} />
          <div>
            <label className="text-sm font-medium text-navy mb-1 block">Message</label>
            <textarea className="input" rows="5" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          </div>
          <button className="btn-primary w-full">Send message</button>
        </form>
      </div>
    </div>
  )
}

function Info({ icon: Icon, title, value }) {
  return (
    <div className="flex gap-3">
      <div className="w-10 h-10 rounded-full bg-tan/15 flex items-center justify-center text-tan"><Icon size={18} /></div>
      <div>
        <div className="font-semibold text-navy">{title}</div>
        <div className="text-navy/70 text-sm">{value}</div>
      </div>
    </div>
  )
}
function Input({ label, value, onChange, type = 'text' }) {
  return (
    <div>
      <label className="text-sm font-medium text-navy mb-1 block">{label}</label>
      <input type={type} className="input" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}
