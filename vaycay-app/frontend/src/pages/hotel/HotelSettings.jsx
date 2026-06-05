import { useEffect, useState } from 'react'
import { hotelsAPI } from '../../api/client'
import PageHeader from '../../components/PageHeader'

export default function HotelSettings() {
  const [hotels, setHotels] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [form, setForm] = useState({})
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    hotelsAPI.myManaged().then(({ data }) => {
      setHotels(data)
      if (data.length) { setSelectedId(data[0].hotel_id); setForm(data[0]) }
    })
  }, [])

  useEffect(() => {
    const h = hotels.find(x => x.hotel_id === selectedId)
    if (h) setForm(h)
  }, [selectedId])

  const save = async (e) => {
    e.preventDefault(); setBusy(true)
    try {
      await hotelsAPI.update(selectedId, form)
      setSaved(true); setTimeout(() => setSaved(false), 2000)
    } finally { setBusy(false) }
  }

  return (
    <>
      <PageHeader title="Hotel Settings" />
      <div className="p-8">
        {hotels.length > 1 && (
          <div className="mb-4">
            <label className="text-sm font-medium text-navy mr-2">Hotel:</label>
            <select className="input inline-block w-auto" value={selectedId || ''} onChange={(e) => setSelectedId(parseInt(e.target.value))}>
              {hotels.map((h) => <option key={h.hotel_id} value={h.hotel_id}>{h.name}</option>)}
            </select>
          </div>
        )}
        {selectedId && (
          <form onSubmit={save} className="card max-w-3xl space-y-4">
            <h3 className="font-display font-bold text-navy">Hotel Profile</h3>
            {saved && <div className="pill bg-emerald-100 text-emerald-700">✓ Saved</div>}
            <Field label="Hotel Name"><input className="input" value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <div className="grid md:grid-cols-2 gap-3">
              <Field label="Address"><input className="input" value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} /></Field>
              <Field label="City"><input className="input" value={form.city || ''} onChange={(e) => setForm({ ...form, city: e.target.value })} /></Field>
              <Field label="Country"><input className="input" value={form.country || ''} onChange={(e) => setForm({ ...form, country: e.target.value })} /></Field>
              <Field label="Star Rating">
                <select className="input" value={form.star_rating || 4} onChange={(e) => setForm({ ...form, star_rating: parseInt(e.target.value) })}>
                  {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n} stars</option>)}
                </select>
              </Field>
            </div>
            <Field label="Description"><textarea rows="4" className="input" value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
            <Field label="Image URL"><input className="input" value={form.image_url || ''} onChange={(e) => setForm({ ...form, image_url: e.target.value })} /></Field>
            <button disabled={busy} className="btn-primary">{busy ? 'Saving...' : 'Save Changes'}</button>
          </form>
        )}
      </div>
    </>
  )
}

function Field({ label, children }) {
  return <div><label className="text-sm font-medium text-navy block mb-1">{label}</label>{children}</div>
}
