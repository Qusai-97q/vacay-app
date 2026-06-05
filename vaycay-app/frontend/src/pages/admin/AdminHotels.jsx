import { useEffect, useState } from "react";
import { hotelsAPI } from "../../api/client";
import PageHeader from "../../components/PageHeader";
import { Search } from "lucide-react";

export default function AdminHotels() {
  const [hotels, setHotels] = useState([]);
  const [busy, setBusy] = useState(null);
  const [q, setQ] = useState("");

  const load = () => hotelsAPI.adminAll().then(({ data }) => setHotels(data));

  useEffect(() => {
    load();
  }, []);

  const act = async (id, fn) => {
    setBusy(id);

    try {
      await fn(id);
      await load();
    } finally {
      setBusy(null);
    }
  };

  const filteredHotels = hotels.filter((h) =>
    [h.name, h.city, h.country]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(q.toLowerCase()),
  );

  return (
    <>
      <PageHeader
        title="Hotel Verification & Management"
        subtitle={`${hotels.length} hotels · ${
          hotels.filter((h) => h.status === "pending").length
        } pending verification`}
      />

      <div className="p-8">
        <div className="card">
          <div className="relative max-w-md mb-6">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-navy/40"
            />

            <input
              className="input w-full pl-10"
              placeholder="Search by hotel or location..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>

          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-navy/60 uppercase tracking-wider">
                <th className="py-3">Hotel</th>
                <th>Location</th>
                <th>Star</th>
                <th>Joined</th>
                <th>Status</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredHotels.map((h) => (
                <tr key={h.hotel_id} className="border-t border-sand-light">
                  <td className="py-3 font-medium text-navy">{h.name}</td>

                  <td className="text-navy/70">
                    {[h.city, h.country].filter(Boolean).join(", ")}
                  </td>

                  <td className="text-tan">{"★".repeat(h.star_rating || 0)}</td>

                  <td className="text-xs text-navy/60">
                    {new Date(h.created_at).toLocaleDateString()}
                  </td>

                  <td>
                    <span
                      className={`pill text-xs ${
                        h.status === "active"
                          ? "bg-emerald-100 text-emerald-700"
                          : h.status === "pending"
                            ? "bg-yellow-100 text-yellow-700"
                            : h.status === "suspended"
                              ? "bg-orange-100 text-orange-700"
                              : "bg-red-100 text-red-700"
                      }`}
                    >
                      {h.status}
                    </span>
                  </td>

                  <td className="text-center">
                    <div className="flex justify-center gap-1">
                      {h.status === "pending" && (
                        <>
                          <button
                            disabled={busy === h.hotel_id}
                            onClick={() => act(h.hotel_id, hotelsAPI.approve)}
                            className="px-2 py-1 bg-emerald-600 text-white rounded text-xs"
                          >
                            Approve
                          </button>

                          <button
                            disabled={busy === h.hotel_id}
                            onClick={() => act(h.hotel_id, hotelsAPI.reject)}
                            className="px-2 py-1 bg-red-600 text-white rounded text-xs"
                          >
                            Reject
                          </button>
                        </>
                      )}

                      {h.status === "active" && (
                        <button
                          disabled={busy === h.hotel_id}
                          onClick={() => act(h.hotel_id, hotelsAPI.suspend)}
                          className="px-2 py-1 bg-orange-500 text-white rounded text-xs"
                        >
                          Suspend
                        </button>
                      )}

                      {(h.status === "suspended" ||
                        h.status === "rejected") && (
                        <button
                          disabled={busy === h.hotel_id}
                          onClick={() => act(h.hotel_id, hotelsAPI.approve)}
                          className="px-2 py-1 bg-emerald-600 text-white rounded text-xs"
                        >
                          Reactivate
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
