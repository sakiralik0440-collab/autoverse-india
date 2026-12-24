import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminBrands.css";

const API_URL = (import.meta.env.VITE_API_URL || "https://autoverse-india-api.onrender.com")
  .replace(/\/api\/?$/, "");

function AdminBrands() {
  const navigate = useNavigate();

  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    country: "",
    logo: "",
  });

  const fetchBrands = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/brands`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load brands.");
      }

      setBrands(result.data || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setForm({ name: "", country: "", logo: "" });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      setError("Brand name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const token = localStorage.getItem("adminToken");

      const response = await fetch(
        editingId
          ? `${API_URL}/api/brands/${editingId}`
          : `${API_URL}/api/brands`,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: form.name.trim(),
            country: form.country.trim(),
            logo: form.logo.trim(),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save brand.");
      }

      alert(
        editingId
          ? "Brand updated successfully!"
          : "Brand added successfully!"
      );

      resetForm();
      await fetchBrands();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (brand) => {
    setEditingId(brand.id);
    setForm({
      name: brand.name || "",
      country: brand.country || "",
      logo: brand.logo || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (brand) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${brand.name}?`
    );

    if (!confirmed) return;

    try {
      setError("");

      const token = localStorage.getItem("adminToken");

      const response = await fetch(
        `${API_URL}/api/brands/${brand.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete brand.");
      }

      setBrands((previous) =>
        previous.filter((item) => item.id !== brand.id)
      );

      if (editingId === brand.id) resetForm();

      alert("Brand deleted successfully!");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    }
  };

  const filteredBrands = brands.filter((brand) =>
    `${brand.name} ${brand.country || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="admin-brands-page">
      <div className="admin-brands-container">
        <header className="admin-brands-header">
          <div className="admin-brands-brand">
            <h1>
              AutoVerse <span>Admin</span>
            </h1>
            <p>Brand Management</p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/admin/dashboard")}
            className="admin-brands-back-btn"
          >
            ← Back to Dashboard
          </button>
        </header>

        <main className="admin-brands-main">
          <div className="admin-brands-title-section">
            <span className="admin-brands-eyebrow">
              ADMINISTRATION
            </span>
            <h2>Manage Brands</h2>
            <p>
              Add, update and manage vehicle brands displayed on AutoVerse India.
            </p>
          </div>

          {error && (
            <div className="admin-brands-error">
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="admin-brands-form"
          >
            <div className="admin-brands-form-heading">
              <div>
                <h3>{editingId ? "Edit Brand" : "Add New Brand"}</h3>
                <p>
                  {editingId
                    ? "Update the selected brand information."
                    : "Enter the details to add a new vehicle brand."}
                </p>
              </div>

              <span className="admin-brands-form-badge">
                {editingId ? "EDIT MODE" : "NEW BRAND"}
              </span>
            </div>

            <div className="admin-brands-form-grid">
              <div className="admin-brands-field">
                <label htmlFor="brand-name">Brand Name *</label>
                <input
                  id="brand-name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Tata Motors"
                  required
                />
              </div>

              <div className="admin-brands-field">
                <label htmlFor="brand-country">Country</label>
                <input
                  id="brand-country"
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  placeholder="e.g. India"
                />
              </div>

              <div className="admin-brands-field">
                <label htmlFor="brand-logo">Logo Image URL</label>
                <input
                  id="brand-logo"
                  name="logo"
                  value={form.logo}
                  onChange={handleChange}
                  placeholder="https://example.com/logo.png"
                />
              </div>
            </div>

            <div className="admin-brands-form-actions">
              <button
                type="submit"
                disabled={saving}
                className="admin-brands-submit-btn"
              >
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update Brand →"
                  : "Add Brand →"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="admin-brands-cancel-btn"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <section className="admin-brands-list-section">
            <div className="admin-brands-list-header">
              <div>
                <h3>All Brands</h3>
                <p>Manage your registered vehicle manufacturers.</p>
              </div>

              <span className="admin-brands-count">
                {brands.length} Brands
              </span>
            </div>

            <div className="admin-brands-toolbar">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by brand or country..."
                className="admin-brands-search"
              />
              <span>
                Showing {filteredBrands.length} of {brands.length}
              </span>
            </div>

            {loading ? (
              <div className="admin-brands-loading">
                <div className="admin-brands-spinner"></div>
                <p>Loading brands...</p>
              </div>
            ) : filteredBrands.length === 0 ? (
              <div className="admin-brands-empty">
                <h4>No brands found</h4>
                <p>
                  Try another search or add a new vehicle brand.
                </p>
              </div>
            ) : (
              <div className="admin-brands-table-wrapper">
                <table className="admin-brands-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Logo</th>
                      <th>Brand</th>
                      <th>Country</th>
                      <th>Vehicles</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredBrands.map((brand) => (
                      <tr key={brand.id}>
                        <td className="admin-brand-id">
                          #{brand.id}
                        </td>

                        <td>
                          <div className="admin-brand-logo">
                            {brand.logo ? (
                              <img
                                src={brand.logo}
                                alt={brand.name}
                              />
                            ) : (
                              <span>
                                {brand.name?.charAt(0)?.toUpperCase() || "?"}
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="admin-brand-name">
                          {brand.name}
                        </td>

                        <td className="admin-brand-country">
                          {brand.country || "—"}
                        </td>

                        <td>
                          <span className="admin-brand-vehicle-count">
                            {brand.vehicles?.length || 0}
                          </span>
                        </td>

                        <td>
                          <div className="admin-brand-actions">
                            <button
                              type="button"
                              onClick={() => handleEdit(brand)}
                              className="admin-brand-edit-btn"
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(brand)}
                              className="admin-brand-delete-btn"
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
        </main>
      </div>
    </div>
  );
}

export default AdminBrands;