import { useEffect, useState } from "react";
import { hotelsAPI, bookingsAPI } from "../../api/client";
import PageHeader from "../../components/PageHeader";
import { Search } from "lucide-react";

export default function HotelReservations() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");

  useEffect(() => {
    hotelsAPI
      .myManaged()
      .then(({ data }) =>
        Promise.all(
          data.map((h) => bookingsAPI.forHotel(h.hotel_id).then((r) => r.data)),
        ),
      )
      .then((arr) => setBookings(arr.flat()));
  }, []);

  const reload = () =>
    hotelsAPI
      .myManaged()
      .then(({ data }) =>
        Promise.all(
          data.map((h) => bookingsAPI.forHotel(h.hotel_id).then((r) => r.data)),
        ),
      )
      .then((arr) => setBookings(arr.flat()));

  const filtered = bookings.filter((b) => {
    if (filter !== "all" && b.status !== filter) return false;

    if (
      q &&
      !b.ref_number.toLowerCase().includes(q.toLowerCase()) &&
      !b.guest_name.toLowerCase().includes(q.toLowerCase())
    )
      return false;

    return true;
  });

  const confirm = async (id) => {
    await bookingsAPI.update(id, { status: "confirmed" });
    reload();
  };

  const cancel = async (id) => {
    await bookingsAPI.update(id, { status: "cancelled" });
    reload();
  };

  return (
    <>
      <PageHeader title="Reservations" />

      <div className="p-8">
        <div className="card">
          <div className="flex flex-col md:flex-row gap-3 mb-4">
            <div className="relative w-full max-w-md">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-navy/40"
              />

              <input
                className="input w-full pl-10"
                placeholder="Search by ref or guest name..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>

            <select
              className="input md:w-48"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-navy/60 uppercase tracking-wider">
                <th className="py-3">Ref</th>
                <th>Guest</th>
                <th>Room</th>
                <th>Check-in</th>
                <th>Check-out</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((b) => (
                <tr key={b.booking_id} className="border-t border-sand-light">
                  <td className="py-3 font-mono text-xs">{b.ref_number}</td>

                  <td>{b.guest_name}</td>

                  <td>{b.room_type}</td>

                  <td className="text-xs">{b.check_in}</td>

                  <td className="text-xs">{b.check_out}</td>

                  <td className="font-semibold">${b.total_price.toFixed(0)}</td>

                  <td>
                    <span
                      className={`pill text-xs ${
                        b.status === "confirmed"
                          ? "bg-emerald-100 text-emerald-700"
                          : b.status === "cancelled"
                            ? "bg-red-100 text-red-700"
                            : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>

                  <td>
                    <div className="flex gap-1">
                      {b.status === "pending" && (
                        <button
                          onClick={() => confirm(b.booking_id)}
                          className="px-2 py-1 bg-emerald-600 text-white text-xs rounded"
                        >
                          Confirm
                        </button>
                      )}

                      {b.status !== "cancelled" && (
                        <button
                          onClick={() => cancel(b.booking_id)}
                          className="px-2 py-1 bg-red-600 text-white text-xs rounded"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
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
