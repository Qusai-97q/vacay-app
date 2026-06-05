import { useEffect, useState } from "react";
import { hotelsAPI, roomsAPI } from "../../api/client";
import PageHeader from "../../components/PageHeader";
import { Plus, Edit2, Trash2 } from "lucide-react";

export default function HotelRooms() {
  const [hotels, setHotels] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    hotelsAPI.myManaged().then(({ data }) => {
      setHotels(data);
      if (data.length) setSelectedHotel(data[0].hotel_id);
    });
  }, []);

  const load = () => {
    if (!selectedHotel) return;
    roomsAPI.forHotelAdmin(selectedHotel).then(({ data }) => setRooms(data));
  };
  useEffect(load, [selectedHotel]);

  const remove = async (id) => {
    if (!confirm("Delete this room?")) return;
    await roomsAPI.delete(id);
    load();
  };

  return (
    <>
      <PageHeader
        title="Room Management"
        actions={
          <button
            onClick={() => {
              setEditing(null);
              setShowModal(true);
            }}
            className="btn-tan flex items-center gap-1"
          >
            <Plus size={16} /> Add new room
          </button>
        }
      />
      <div className="p-8">
        {hotels.length > 1 && (
          <div className="mb-4">
            <label className="text-sm font-medium text-navy mr-2">Hotel:</label>
            <select
              className="input inline-block w-auto"
              value={selectedHotel || ""}
              onChange={(e) => setSelectedHotel(parseInt(e.target.value))}
            >
              {hotels.map((h) => (
                <option key={h.hotel_id} value={h.hotel_id}>
                  {h.name}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="card">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-navy/60 uppercase tracking-wider">
                <th className="py-3">Room #</th>
                <th>Type</th>
                <th>Bed</th>
                <th className="text-center">Capacity</th>
                <th>Price/Night</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map((r) => (
                <tr key={r.room_id} className="border-t border-sand-light">
                  <td className="py-3 font-mono">{r.room_number || "—"}</td>
                  <td className="font-medium text-navy">{r.type}</td>
                  <td>{r.bed_type}</td>
                  <td className="text-center">{r.capacity}</td>
                  <td className="font-semibold">${r.price_per_night}</td>
                  <td>
                    <span
                      className={`pill text-xs ${r.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-orange-100 text-orange-700"}`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td>
                    <div className="flex gap-1">
                      <button
                        onClick={() => {
                          setEditing(r);
                          setShowModal(true);
                        }}
                        className="px-2 py-1 bg-navy text-white text-xs rounded flex items-center gap-1"
                      >
                        <Edit2 size={12} /> Edit
                      </button>
                      <button
                        onClick={() => remove(r.room_id)}
                        className="px-2 py-1 bg-red-600 text-white text-xs rounded flex items-center gap-1"
                      >
                        <Trash2 size={12} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {rooms.length === 0 && (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-navy/50">
                    No rooms yet — add one to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <RoomModal
          hotelId={selectedHotel}
          room={editing}
          onClose={() => setShowModal(false)}
          onSaved={() => {
            setShowModal(false);
            load();
          }}
        />
      )}
    </>
  );
}

function RoomModal({ hotelId, room, onClose, onSaved }) {
  const [form, setForm] = useState({
    room_number: room?.room_number || "",
    type: room?.type || "Standard Room",
    bed_type: room?.bed_type || "Queen Bed",
    capacity: room?.capacity || 2,
    price_per_night: room?.price_per_night || 100,
    size_sqm: room?.size_sqm || 25,
    amenities: room?.amenities || "wifi",
    status: room?.status || "active",
    image_url: room?.image_url || "",
  });
  const [busy, setBusy] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (room) await roomsAPI.update(room.room_id, form);
      else await roomsAPI.create({ ...form, hotel_id: hotelId });
      onSaved();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <form
        onSubmit={save}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-xl shadow-card max-w-2xl w-full p-6 space-y-3"
      >
        <h2 className="font-display font-bold text-2xl text-navy">
          {room ? "Edit Room" : "Add new room"}
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Room Number">
            <input
              className="input"
              value={form.room_number}
              onChange={(e) =>
                setForm({ ...form, room_number: e.target.value })
              }
            />
          </Field>
          <Field label="Room Type">
            <select
              className="input"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              {[
                "Single Room",
                "Standard Room",
                "Deluxe Room",
                "Suite",
                "Double Room",
                "Family Room",
              ].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Field>
          <Field label="Bed Type">
            <select
              className="input"
              value={form.bed_type}
              onChange={(e) => setForm({ ...form, bed_type: e.target.value })}
            >
              {[
                "Single Bed",
                "Twin Bed",
                "Queen Bed",
                "King Bed",
                "Sofa Bed",
                "Futon",
              ].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Field>
          <Field label="Capacity">
            <input
              type="number"
              min="1"
              className="input"
              value={form.capacity}
              onChange={(e) =>
                setForm({ ...form, capacity: parseInt(e.target.value || "1") })
              }
            />
          </Field>
          <Field label="Price per night ($)">
            <input
              type="number"
              min="0"
              className="input"
              value={form.price_per_night}
              onChange={(e) =>
                setForm({
                  ...form,
                  price_per_night: parseFloat(e.target.value || "0"),
                })
              }
            />
          </Field>
          <Field label="Room Size (m²)">
            <input
              type="number"
              className="input"
              value={form.size_sqm}
              onChange={(e) =>
                setForm({ ...form, size_sqm: parseInt(e.target.value || "0") })
              }
            />
          </Field>
          <Field label="Room Image URL">
            <input
              className="input"
              placeholder="https://example.com/room.jpg"
              value={form.image_url}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
            />
          </Field>
        </div>
        <Field label="Amenities (comma-separated)">
          <input
            className="input"
            placeholder="wifi,pool,gym"
            value={form.amenities}
            onChange={(e) => setForm({ ...form, amenities: e.target.value })}
          />
        </Field>
        <Field label="Status">
          <select
            className="input"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </Field>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-outline">
            Cancel
          </button>
          <button disabled={busy} className="btn-primary">
            {busy ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="text-sm font-medium text-navy block mb-1">
        {label}
      </label>
      {children}
    </div>
  );
}
