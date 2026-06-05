import { useEffect, useState } from "react";
import { adminAPI } from "../../api/client";
import PageHeader from "../../components/PageHeader";
import { Search, Trash2 } from "lucide-react";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState("");

  const load = () => adminAPI.users({ q }).then(({ data }) => setUsers(data));

  useEffect(() => {
    load();
  }, [q]);

  const stats = {
    total: users.length,
    active: users.length,
    hotel_admins: users.filter((u) => u.role === "hotel_admin").length,
    suspended: 0,
  };

  const remove = async (id) => {
    if (!confirm("Delete this user permanently?")) return;

    await adminAPI.deleteUser(id);
    load();
  };

  return (
    <>
      <PageHeader title="User Management" />

      <div className="p-8 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Stat label="TOTAL USERS" value={stats.total} />
          <Stat label="ACTIVE" value={stats.active} />
          <Stat label="HOTEL ADMINS" value={stats.hotel_admins} />
          <Stat label="SUSPENDED" value={stats.suspended} />
        </div>

        <div className="card">
          <div className="relative max-w-md mb-4">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-navy/40"
            />

            <input
              className="input w-full pl-10"
              placeholder="Search by name or email..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>

          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-navy/60 uppercase tracking-wider">
                <th className="py-3">User</th>
                <th>Role</th>
                <th>Joined</th>
                <th className="text-center">Bookings</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {users.map((u) => (
                <tr key={u.user_id} className="border-t border-sand-light">
                  <td className="py-3">
                    <div className="font-medium text-navy">{u.name}</div>

                    <div className="text-xs text-navy/60">{u.email}</div>
                  </td>

                  <td>
                    <span
                      className={`pill text-xs ${
                        u.role === "system_admin"
                          ? "bg-purple-100 text-purple-700"
                          : u.role === "hotel_admin"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-sand-light text-navy/70"
                      }`}
                    >
                      {u.role.replace("_", " ")}
                    </span>
                  </td>

                  <td className="text-xs text-navy/60">
                    {new Date(u.created_at).toLocaleDateString()}
                  </td>

                  <td className="text-center">{u.booking_count}</td>

                  <td className="text-center">
                    <button
                      onClick={() => remove(u.user_id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 size={16} />
                    </button>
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

function Stat({ label, value }) {
  return (
    <div className="card">
      <p className="text-xs font-semibold text-navy/60 tracking-wider">
        {label}
      </p>

      <p className="text-3xl font-bold text-navy mt-2">{value}</p>
    </div>
  );
}
