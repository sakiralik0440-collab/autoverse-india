import { useEffect, useState } from "react";
import "./AdminDealers.css";

const API_URL = (import.meta.env.VITE_API_URL || "https://autoverse-india-api.onrender.com")
  .replace(/\/api\/?$/, "");

const initialForm = {
  name: "",
  brandName: "",
  city: "",
  state: "",
  address: "",
  phone: "",
  email: "",
  website: "",
};

function AdminDealers() {
  const [dealers, setDealers] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");

  const token = localStorage.getItem("adminToken");

  const request = async (path = "", options = {}) => {
    const response = await fetch(`${API_URL}/api/dealers${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || "Request failed");
    }

    return data;
  };

  const fetchDealers = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await request();
      setDealers(result.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDealers();
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await request(editingId ? `/${editingId}` : "", {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(form),
      });

      setSuccess(
        editingId
          ? "Dealer updated successfully."
          : "Dealer added successfully."
      );

      resetForm();
      await fetchDealers();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (dealer) => {
    setEditingId(dealer.id);

    setForm({
      name: dealer.name || "",
      brandName: dealer.brandName || "",
      city: dealer.city || "",
      state: dealer.state || "",
      address: dealer.address || "",
      phone: dealer.phone || "",
      email: dealer.email || "",
      website: dealer.website || "",
    });

    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this dealer?")) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await request(`/${id}`, { method: "DELETE" });

      setSuccess("Dealer deleted successfully.");
      await fetchDealers();
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredDealers = dealers.filter((dealer) =>
    [
      dealer.name,
      dealer.brandName,
      dealer.city,
      dealer.state,
      dealer.phone,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="admin-dealers-page">
      <header className="dealers-header">
        <div>
          <span className="dealers-eyebrow">AUTOVERSE ADMIN</span>
          <h1>Dealer Management</h1>
          <p>Add and manage vehicle dealerships.</p>
        </div>

        <div className="dealers-total">
          <span>Total Dealers</span>
          <strong>{dealers.length}</strong>
        </div>
      </header>

      {error && <div className="dealers-alert dealers-error">{error}</div>}
      {success && (
        <div className="dealers-alert dealers-success">{success}</div>
      )}

      <section className="dealers-form-card">
        <h2>{editingId ? "Edit Dealer" : "Add New Dealer"}</h2>

        <form onSubmit={handleSubmit}>
          <div className="dealers-form-grid">
            <label>
              Dealer Name *
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Brand Name
              <input
                name="brandName"
                value={form.brandName}
                onChange={handleChange}
                placeholder="e.g. Honda"
              />
            </label>

            <label>
              City *
              <input
                name="city"
                value={form.city}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              State *
              <input
                name="state"
                value={form.state}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Phone *
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Email
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
              />
            </label>

            <label>
              Website
              <input
                name="website"
                value={form.website}
                onChange={handleChange}
                placeholder="https://example.com"
              />
            </label>

            <label className="dealers-full-field">
              Address *
              <textarea
                name="address"
                value={form.address}
                onChange={handleChange}
                required
                rows="3"
              />
            </label>
          </div>

          <div className="dealers-form-actions">
            <button type="button" className="dealers-reset" onClick={resetForm}>
              {editingId ? "Cancel" : "Reset"}
            </button>

            <button type="submit" disabled={saving} className="dealers-submit">
              {saving
                ? "Saving..."
                : editingId
                ? "Update Dealer"
                : "Add Dealer"}
            </button>
          </div>
        </form>
      </section>

      <section className="dealers-list-card">
        <div className="dealers-list-heading">
          <div>
            <h2>All Dealers</h2>
            <p>Search and manage dealership records.</p>
          </div>

          <input
            className="dealers-search"
            placeholder="Search dealers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="dealers-empty">Loading dealers...</div>
        ) : filteredDealers.length === 0 ? (
          <div className="dealers-empty">No dealers found.</div>
        ) : (
          <div className="dealers-table-wrap">
            <table className="dealers-table">
              <thead>
                <tr>
                  <th>Dealer</th>
                  <th>Brand</th>
                  <th>Location</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredDealers.map((dealer) => (
                  <tr key={dealer.id}>
                    <td>{dealer.name}</td>
                    <td>{dealer.brandName || "—"}</td>
                    <td>{dealer.city}, {dealer.state}</td>
                    <td>{dealer.phone}</td>
                    <td>{dealer.email || "—"}</td>
                    <td>
                      <div className="dealers-row-actions">
                        <button
                          type="button"
                          onClick={() => handleEdit(dealer)}
                          className="dealers-edit"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(dealer.id)}
                          className="dealers-delete"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminDealers;
