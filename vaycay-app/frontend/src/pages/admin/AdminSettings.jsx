import { useState } from 'react'
import { useAuth } from '../../hooks/AuthContext'
import PageHeader from '../../components/PageHeader'

export default function AdminSettings() {
  const { user } = useAuth()
  const [toggles, setToggles] = useState({ twofa: false, alerts: true, hotelReg: true, weekly: true })

  return (
    <>
      <PageHeader title="Settings" />
      <div className="p-8 grid lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-display font-bold text-navy">Profile & Account</h3>
          <div className="mt-4 space-y-3">
            <Read label="Full Name" value={user?.name} />
            <Read label="Email" value={user?.email} />
            <Read label="Role" value={user?.role} />
          </div>
        </div>

        <div className="card">
          <h3 className="font-display font-bold text-navy">Platform Configuration</h3>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Read label="DEFAULT CURRENCY" value="USD ($)" />
            <Read label="COMMISSION RATE" value="12%" />
            <Read label="TAX RATE" value="10%" />
            <Read label="BOOKING WINDOW" value="365 days" />
          </div>
        </div>

        <div className="card">
          <h3 className="font-display font-bold text-navy">Security</h3>
          <Toggle label="Two-Factor Authentication" desc="Add an extra layer of security" v={toggles.twofa} onChange={(v) => setToggles({ ...toggles, twofa: v })} />
          <Toggle label="Login Alerts" desc="Email me when a new device signs in" v={toggles.alerts} onChange={(v) => setToggles({ ...toggles, alerts: v })} />
        </div>

        <div className="card">
          <h3 className="font-display font-bold text-navy">Notifications</h3>
          <Toggle label="New Hotel Registrations" desc="Notify when a hotel applies for verification" v={toggles.hotelReg} onChange={(v) => setToggles({ ...toggles, hotelReg: v })} />
          <Toggle label="Weekly Platform Summary" desc="Performance metrics every Monday" v={toggles.weekly} onChange={(v) => setToggles({ ...toggles, weekly: v })} />
        </div>
      </div>
    </>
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
function Toggle({ label, desc, v, onChange }) {
  return (
    <div className="flex items-center justify-between py-3 border-t border-sand-light first:border-t-0">
      <div>
        <p className="font-medium text-navy">{label}</p>
        <p className="text-xs text-navy/60">{desc}</p>
      </div>
      <button onClick={() => onChange(!v)} className={`w-11 h-6 rounded-full transition ${v ? 'bg-tan' : 'bg-sand-dark'} relative`}>
        <span className={`absolute top-0.5 ${v ? 'left-6' : 'left-0.5'} w-5 h-5 bg-white rounded-full transition-all shadow`} />
      </button>
    </div>
  )
}
