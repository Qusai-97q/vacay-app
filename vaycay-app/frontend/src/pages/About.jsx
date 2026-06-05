import { Link } from 'react-router-dom'
import { Search, BedDouble, ShieldCheck, Smile } from 'lucide-react'

export default function About() {
  return (
    <div>
      <section className="bg-navy/80 text-white py-16 px-6 -mt-10">
        <div className="max-w-5xl mx-auto text-center">
          <span className="pill bg-tan/90 text-white">About Vaycay</span>
          <h1 className="font-display font-bold text-4xl md:text-5xl mt-4">Your World, One Perfect Stay at a Time</h1>
          <p className="mt-4 text-white/85 max-w-2xl mx-auto">
            Vaycay brings together the world's most handpicked hotels into one seamless booking experience.
          </p>
          <div className="mt-6 flex gap-3 justify-center">
            <Link to="/explore" className="btn-tan">Explore Hotels</Link>
            <Link to="/contact" className="btn-primary">Meet Our Partners</Link>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 px-6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-10 items-start">
          <div className="md:col-span-2">
            <p className="text-tan font-semibold tracking-wider text-sm">OUR MISSION</p>
            <h2 className="font-display font-bold text-3xl mt-2 text-navy">Making Every Stay a Story Worth Telling</h2>
            <p className="text-navy/75 mt-4">
              Vaycay was born from a simple belief — that finding the perfect place to stay shouldn't be a chore.
              We partner directly with boutique hotels and cultural gems to offer travelers an authentic, curated experience.
            </p>
          </div>
          <div className="space-y-3">
            {[
              { v: '4+', l: 'Partner Hotels' },
              { v: '2.4K', l: 'Happy Guests' },
              { v: '4.9★', l: 'Avg Rating' },
            ].map((s) => (
              <div key={s.l} className="bg-sand-light rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-navy">{s.v}</div>
                <div className="text-xs text-navy/60">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-sand-light py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <p className="text-tan font-semibold tracking-wider text-sm">HOW WE WORK</p>
          <h2 className="font-display font-bold text-3xl text-navy mt-2">Simple, Transparent, Trusted</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-10">
            {[
              { icon: Search, label: 'Search', color: 'bg-tan' },
              { icon: BedDouble, label: 'Choose Room', color: 'bg-navy' },
              { icon: ShieldCheck, label: 'Book Securely', color: 'bg-tan-light' },
              { icon: Smile, label: 'Enjoy your stay', color: 'bg-emerald-700' },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div className={`${s.color} w-12 h-12 rounded-full mx-auto flex items-center justify-center text-white`}>
                  <s.icon size={22} />
                </div>
                <p className="mt-3 font-medium text-navy">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
