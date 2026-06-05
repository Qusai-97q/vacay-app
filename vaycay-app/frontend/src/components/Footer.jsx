import Logo from './Logo'

export default function Footer() {
  return (
    <footer className="bg-navy text-white mt-20">
      <div className="max-w-7xl mx-auto px-6 py-12 grid md:grid-cols-4 gap-8">
        <div>
          <Logo className="!text-white" />
          <p className="text-sm text-white/70 mt-3">Your World, One Perfect Stay at a Time.</p>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-tan">Explore</h4>
          <ul className="space-y-2 text-sm text-white/80">
            <li>Top Destinations</li><li>Deals</li><li>Featured Stays</li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-tan">Company</h4>
          <ul className="space-y-2 text-sm text-white/80">
            <li>About</li><li>Contact</li><li>Partners</li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-tan">Support</h4>
          <ul className="space-y-2 text-sm text-white/80">
            <li>Help Center</li><li>Cancellation</li><li>Privacy</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/50">
        © 2026 Vaycay. All rights reserved.
      </div>
    </footer>
  )
}
