import { useEffect, useState } from 'react'
import { adminAPI } from '../../api/client'
import PageHeader from '../../components/PageHeader'

export default function AdminAnalytics() {
  const [stats, setStats] = useState(null)
  const [analytics, setAnalytics] = useState(null)

  useEffect(() => {
    adminAPI.dashboard().then(({ data }) => setStats(data))
    adminAPI.analytics().then(({ data }) => setAnalytics(data))
  }, [])

  return (
    <>
      <PageHeader title="Platform Analytics & Reports" actions={
        <div className="flex gap-2">
          <button className="btn-outline">Export PDF</button>
          <button className="btn-outline">Excel</button>
        </div>
      } />
      <div className="p-8 space-y-6">
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KPI label="TOTAL REVENUE" value={`$${(stats.platform_revenue / 1000).toFixed(1)}K`} delta="↑ +15%" />
            <KPI label="PARTNER HOTELS" value={stats.partner_hotels} delta="↑ active" />
            <KPI label="TOTAL BOOKINGS" value={stats.total_bookings} delta="↑ +8%" />
            <KPI label="TOTAL USERS" value={stats.total_users.toLocaleString()} delta="↑ +12%" />
          </div>
        )}

        {analytics && (
          <div className="card">
            <h3 className="font-display font-bold text-navy">Hotel Performance League Table</h3>
            <p className="text-sm text-navy/60 mt-1">Ranked by revenue this period</p>
            <table className="w-full mt-5 text-sm">
              <thead>
                <tr className="text-left text-xs text-navy/60 uppercase tracking-wider">
                  <th className="py-3 w-12">#</th><th>Hotel</th><th>Location</th><th>Revenue</th><th>Bookings</th><th>Rating</th>
                </tr>
              </thead>
              <tbody>
                {analytics.hotel_league.map((h, idx) => (
                  <tr key={h.hotel_id} className="border-t border-sand-light">
                    <td className="py-3">
                      <div className="w-7 h-7 rounded-full bg-navy text-white flex items-center justify-center text-xs font-bold">{idx + 1}</div>
                    </td>
                    <td className="font-medium text-navy">{h.name}</td>
                    <td className="text-navy/70">{h.location}</td>
                    <td className="font-bold text-tan">${h.revenue.toFixed(0)}</td>
                    <td className="text-center">{h.bookings}</td>
                    <td>★ {h.rating || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}

function KPI({ label, value, delta }) {
  return (
    <div className="card border-t-4 border-tan">
      <p className="text-xs font-semibold text-navy/60 tracking-wider">{label}</p>
      <p className="text-3xl font-bold text-navy mt-2">{value}</p>
      <p className="text-xs text-emerald-600 mt-1">{delta}</p>
    </div>
  )
}
