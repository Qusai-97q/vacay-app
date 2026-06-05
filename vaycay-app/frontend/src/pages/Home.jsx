import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Calendar, User, Info, Search as SearchIcon } from 'lucide-react'

export default function Home() {
  const nav = useNavigate()
  const [form, setForm] = useState({ destination: '', check_in: '', check_out: '', guests: 1 })

  const handleSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (form.destination) params.set('q', form.destination)
    if (form.check_in) params.set('check_in', form.check_in)
    if (form.check_out) params.set('check_out', form.check_out)
    params.set('guests', form.guests)
    nav(`/search?${params.toString()}`)
  }

  return (
    <div className="-mt-44">
      {/* Hero */}
      <section className="relative h-[700px] flex items-center justify-center">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1600&q=80')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/50" />
        <div className="relative z-10 text-center text-white px-6 pt-24">
          <h1 className="font-display font-bold text-6xl md:text-7xl drop-shadow-lg">Welcome to vaycay</h1>
          <p className="font-display italic text-2xl mt-3 drop-shadow">Find your next stay</p>
          <button onClick={() => nav('/explore')} className="mt-6 bg-navy text-white px-8 py-3 rounded-md font-medium hover:bg-navy-dark">
            Explore Now
          </button>
        </div>
      </section>

      {/* Search bar */}
      <section className="relative -mt-20 z-20 px-6">
        <form
          onSubmit={handleSearch}
          className="max-w-6xl mx-auto bg-tan-light/95 backdrop-blur-sm rounded-2xl p-6 shadow-card grid md:grid-cols-5 gap-4 items-end"
        >
          <FieldBlock label="Destination">
            <input
              className="input bg-white"
              placeholder="Enter your destination"
              value={form.destination}
              onChange={(e) => setForm({ ...form, destination: e.target.value })}
            />
          </FieldBlock>
          <FieldBlock label="Check-in" icon={<Info size={14} />}>
            <div className="relative">
              <input
                type="date"
                className="input bg-white pr-9"
                value={form.check_in}
                onChange={(e) => setForm({ ...form, check_in: e.target.value })}
              />
              <Calendar size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-navy/50 pointer-events-none" />
            </div>
          </FieldBlock>
          <FieldBlock label="Check-out" icon={<Info size={14} />}>
            <div className="relative">
              <input
                type="date"
                className="input bg-white pr-9"
                value={form.check_out}
                onChange={(e) => setForm({ ...form, check_out: e.target.value })}
              />
              <Calendar size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-navy/50 pointer-events-none" />
            </div>
          </FieldBlock>
          <FieldBlock label="Guests" icon={<Info size={14} />}>
            <div className="relative">
              <input
                type="number"
                min="1"
                className="input bg-white pr-9"
                value={form.guests}
                onChange={(e) => setForm({ ...form, guests: parseInt(e.target.value || '1') })}
              />
              <User size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-navy/50 pointer-events-none" />
            </div>
          </FieldBlock>
          <button type="submit" className="btn-primary justify-self-stretch gap-2">
            <SearchIcon size={18} /> Search
          </button>
        </form>
      </section>

      {/* Why Vaycay */}
      <section className="max-w-6xl mx-auto px-6 py-20 text-center">
        <h2 className="text-4xl font-display font-bold text-navy">Your World, One Perfect Stay at a Time</h2>
        <p className="mt-3 text-navy/70 max-w-3xl mx-auto">
          Vaycay brings together the world's most handpicked hotels into one seamless booking experience.
        </p>
        <div className="grid md:grid-cols-3 gap-6 mt-12">
          {[
            { title: 'Curated stays', text: 'Boutique hotels and cultural gems across 40+ countries.' },
            { title: 'Instant booking', text: 'Real-time availability with immediate confirmation.' },
            { title: 'Free cancellation', text: 'Flexible policies on most rooms, up to 48h before check-in.' },
          ].map((c) => (
            <div key={c.title} className="card text-left">
              <h3 className="text-xl font-display font-semibold text-navy">{c.title}</h3>
              <p className="text-navy/70 mt-2">{c.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

function FieldBlock({ label, icon, children }) {
  return (
    <div>
      <label className="text-sm font-semibold text-navy flex items-center gap-1 mb-1">
        {label} {icon}
      </label>
      {children}
    </div>
  )
}
