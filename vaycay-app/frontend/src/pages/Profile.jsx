import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/AuthContext'

export default function Profile() {
  const { user, logout } = useAuth()
  const nav = useNavigate()
  const [tab, setTab] = useState('personal')

  if (!user) return null

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <h1 className="font-display font-bold text-3xl text-navy">My Profile</h1>

      <div className="flex gap-2 mt-4 border-b border-sand-dark">
        {[
          { id: 'personal', label: 'Personal Info' },
          { id: 'security', label: 'Security' },
          { id: 'prefs', label: 'Preferences' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-sm font-medium ${tab === t.id ? 'border-b-2 border-tan text-navy' : 'text-navy/60'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="card mt-6">
        {tab === 'personal' && (
          <div className="grid md:grid-cols-[auto_1fr] gap-6">
            <div className="text-center">
              <div className="w-24 h-24 rounded-full bg-tan/15 flex items-center justify-center text-4xl mx-auto">👤</div>
              <button className="btn-outline mt-3 text-sm">📷 Change</button>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <Read label="Full Name" value={user.name} />
              <Read label="Email" value={user.email} />
              <Read label="Phone" value={user.phone || '—'} />
              <Read label="Role" value={user.role} />
            </div>
          </div>
        )}
        {tab === 'security' && (
          <div className="space-y-4">
            <p className="text-sm text-navy/70">Password last changed: never tracked in this demo.</p>
            <button className="btn-outline">Change Password</button>
          </div>
        )}
        {tab === 'prefs' && (
          <div className="grid md:grid-cols-2 gap-4">
            <Read label="Language" value="English" />
            <Read label="Currency" value="USD ($)" />
          </div>
        )}
      </div>

      <div className="flex gap-3 mt-6">
        <button onClick={() => nav('/my-bookings')} className="btn-outline">My Bookings</button>
        <button onClick={() => { logout(); nav('/') }} className="btn-outline">Logout</button>
      </div>
    </div>
  )
}

function Read({ label, value }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wider text-navy/60">{label}</p>
      <div className="input bg-sand-light mt-1 cursor-default">{value}</div>
    </div>
  )
}
