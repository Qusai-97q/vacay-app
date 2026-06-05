import { useEffect, useState } from "react";
import { adminAPI, bookingsAPI } from "../../api/client";
import PageHeader from "../../components/PageHeader";
import { Hotel, Users, CalendarCheck, DollarSign } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const occupancyData = [
  { week: "W1", occupancy: 62 },
  { week: "W2", occupancy: 75 },
  { week: "W3", occupancy: 56 },
  { week: "W4", occupancy: 88 },
  { week: "W5", occupancy: 80 },
  { week: "W6", occupancy: 68 },
  { week: "W7", occupancy: 95 },
  { week: "W8", occupancy: 84 },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    adminAPI.dashboard().then(({ data }) => setStats(data));
    bookingsAPI.adminAll().then(({ data }) => setBookings(data.slice(0, 5)));
    adminAPI.analytics().then(({ data }) => setAnalytics(data));
  }, []);

  return (
    <>
      <PageHeader title="System Dashboard" />

      <div className="p-8 space-y-6">
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={Hotel}
              label="PARTNER HOTELS"
              value={stats.partner_hotels}
              sub={`${stats.pending_hotels} pending`}
            />

            <StatCard
              icon={Users}
              label="TOTAL USERS"
              value={stats.total_users.toLocaleString()}
              sub="↑ active platform"
            />

            <StatCard
              icon={CalendarCheck}
              label="TOTAL BOOKINGS"
              value={stats.total_bookings.toLocaleString()}
              sub="all-time"
            />

            <StatCard
              icon={DollarSign}
              label="PLATFORM REVENUE"
              value={`$${(stats.platform_revenue / 1000).toFixed(1)}K`}
              sub="↑ +15% vs last month"
            />
          </div>
        )}

        <div className="grid lg:grid-cols-[2fr_1fr] gap-6">
          <div className="card">
            <div className="mb-4">
              <h3 className="font-display font-bold text-navy">
                Platform Occupancy Trend
              </h3>
              <p className="text-sm text-navy/50">
                All hotels combined · this month
              </p>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={occupancyData}>
                  <XAxis
                    dataKey="week"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12 }}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12 }}
                  />

                  <Tooltip />

                  <Bar
                    dataKey="occupancy"
                    radius={[6, 6, 0, 0]}
                    fill="#2f3d5c"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card">
            <h3 className="font-display font-bold text-navy">
              Revenue by Hotel
            </h3>

            <div className="space-y-2 mt-4">
              {analytics?.hotel_league.slice(0, 5).map((h) => {
                const max = analytics.hotel_league[0]?.revenue || 1;
                const pct = Math.max(5, (h.revenue / max) * 100);

                return (
                  <div key={h.hotel_id}>
                    <div className="flex justify-between text-sm">
                      <span className="text-navy truncate">{h.name}</span>
                      <span className="font-semibold">
                        ${h.revenue.toFixed(0)}
                      </span>
                    </div>

                    <div className="bg-sand-light h-2 rounded mt-1">
                      <div
                        className="bg-tan h-full rounded"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="font-display font-bold text-navy">
            Recent Platform Bookings
          </h3>

          <table className="w-full mt-4 text-sm">
            <thead>
              <tr className="text-left text-xs text-navy/60 uppercase tracking-wider">
                <th className="py-2">Ref</th>
                <th>Guest</th>
                <th>Hotel</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {bookings.map((b) => (
                <tr key={b.booking_id} className="border-t border-sand-light">
                  <td className="py-2 font-mono text-xs">{b.ref_number}</td>

                  <td>{b.guest_name}</td>

                  <td>{b.hotel_name}</td>

                  <td className="font-semibold">${b.total_price.toFixed(0)}</td>

                  <td>
                    <span
                      className={`pill text-xs ${
                        b.status === "confirmed"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

function StatCard({ icon: Icon, label, value, sub }) {
  return (
    <div className="card border-t-4 border-tan">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-xs font-semibold text-navy/60 tracking-wider">
            {label}
          </p>

          <p className="text-3xl font-bold text-navy mt-2">{value}</p>

          <p className="text-xs text-navy/60 mt-1">{sub}</p>
        </div>

        <div className="w-10 h-10 rounded-md bg-tan/10 flex items-center justify-center text-tan">
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}
