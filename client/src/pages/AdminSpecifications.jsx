import { useEffect, useState } from "react";
import "./AdminSpecifications.css";

const API_URL = (import.meta.env.VITE_API_URL || "https://autoverse-india-api.onrender.com")
  .replace(/\/api\/?$/, "");

const initialForm = {
  vehicleId: "",
  engineCapacity: "",
  maxPower: "",
  maxTorque: "",
  mileage: "",
  fuelTank: "",
  coolingSystem: "",
  frontBrake: "",
  rearBrake: "",
  abs: "",
  frontTyre: "",
  rearTyre: "",
  kerbWeight: "",
  seatHeight: "",
  groundClearance: "",
};

const fields = [
  ["engineCapacity", "Engine Capacity", "e.g. 1498 cc"],
  ["maxPower", "Maximum Power", "e.g. 115 bhp"],
  ["maxTorque", "Maximum Torque", "e.g. 250 Nm"],
  ["mileage", "Mileage", "e.g. 18 km/l"],
  ["fuelTank", "Fuel Tank", "e.g. 45 litres"],
  ["coolingSystem", "Cooling System", "e.g. Liquid Cooled"],
  ["frontBrake", "Front Brake", "e.g. Disc"],
  ["rearBrake", "Rear Brake", "e.g. Drum"],
  ["abs", "ABS", "e.g. Dual Channel"],
  ["frontTyre", "Front Tyre", "e.g. 195/65 R15"],
  ["rearTyre", "Rear Tyre", "e.g. 195/65 R15"],
  ["kerbWeight", "Kerb Weight", "e.g. 1200 kg"],
  ["seatHeight", "Seat Height", "e.g. 800 mm"],
  ["groundClearance", "Ground Clearance", "e.g. 180 mm"],
];

function AdminSpecifications() {
  const [specifications, setSpecifications] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("adminToken");

  const request = async (path = "", options = {}) => {
    console.log("Specifications API URL:", `${API_URL}/api/specifications${path}`);
    const response = await fetch(
      `${API_URL}/api/specifications${path}`,
      {
        ...options,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          ...options.headers,
        },
      }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || "Something went wrong");
    }

    return data;
  };

  const loadSpecifications = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await request("");
      setSpecifications(result.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSpecifications();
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

    if (!form.vehicleId || Number(form.vehicleId) <= 0) {
      setError("Please enter a valid Vehicle ID.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const vehicleId = editingId || Number(form.vehicleId);

      const payload = { ...form };
      delete payload.vehicleId;

      await request(
        editingId ? `/${vehicleId}` : "",
        {
          method: editingId ? "PUT" : "POST",
          body: JSON.stringify({
            vehicleId: Number(form.vehicleId),
            ...payload,
          }),
        }
      );

      setSuccess(
        editingId
          ? "Specifications updated successfully."
          : "Specifications added successfully."
      );

      resetForm();
      await loadSpecifications();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.vehicleId);

    const updatedForm = { ...initialForm };

    Object.keys(updatedForm).forEach((key) => {
      updatedForm[key] = item[key] ?? "";
    });

    setForm(updatedForm);
    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (item) => {
    if (
      !window.confirm(
        "Are you sure you want to delete these specifications?"
      )
    ) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await request(`/${item.vehicleId}`, {
        method: "DELETE",
      });

      setSuccess("Specifications deleted successfully.");

      if (editingId === item.vehicleId) {
        resetForm();
      }

      await loadSpecifications();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="admin-spec-page">
      <div className="spec-page-header">
        <div>
          <span className="spec-eyebrow">VEHICLE MANAGEMENT</span>
          <h1>Vehicle Specifications</h1>
          <p>Manage technical details and vehicle performance.</p>
        </div>

        <div className="spec-total-card">
          <span>Total Records</span>
          <strong>{specifications.length}</strong>
        </div>
      </div>

      {error && <div className="spec-alert spec-error">{error}</div>}
      {success && <div className="spec-alert spec-success">{success}</div>}

      <section className="spec-form-card">
        <div className="spec-section-heading">
          <div>
            <h2>
              {editingId ? "Edit Specifications" : "Add Specifications"}
            </h2>
            <p>Enter the technical details of a vehicle.</p>
          </div>

          {editingId && (
            <button
              className="spec-cancel-btn"
              onClick={resetForm}
              type="button"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="spec-form-grid">
            <label className="spec-field spec-full-field">
              <span>Vehicle ID *</span>
              <input
                type="number"
                name="vehicleId"
                value={form.vehicleId}
                onChange={handleChange}
                placeholder="Enter existing Vehicle ID"
                min="1"
                required
                disabled={Boolean(editingId)}
              />
            </label>

            {fields.map(([name, label, placeholder]) => (
              <label className="spec-field" key={name}>
                <span>{label}</span>
                <input
                  type="text"
                  name={name}
                  value={form[name]}
                  onChange={handleChange}
                  placeholder={placeholder}
                />
              </label>
            ))}
          </div>

          <div className="spec-form-actions">
            <button
              type="button"
              className="spec-reset-btn"
              onClick={resetForm}
            >
              Reset
            </button>

            <button
              type="submit"
              className="spec-submit-btn"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId
                ? "Update Specifications"
                : "Add Specifications"}
            </button>
          </div>
        </form>
      </section>

      <section className="spec-table-card">
        <div className="spec-section-heading">
          <div>
            <h2>All Specifications</h2>
            <p>View and manage saved vehicle specifications.</p>
          </div>

          <button
            className="spec-refresh-btn"
            onClick={loadSpecifications}
            type="button"
          >
            ↻ Refresh
          </button>
        </div>

        {loading ? (
          <div className="spec-empty-state">
            Loading specifications...
          </div>
        ) : specifications.length === 0 ? (
          <div className="spec-empty-state">
            <span>⚙️</span>
            <h3>No specifications found</h3>
            <p>Add your first vehicle specification above.</p>
          </div>
        ) : (
          <div className="spec-table-wrapper">
            <table className="spec-table">
              <thead>
                <tr>
                  <th>Vehicle</th>
                  <th>Vehicle ID</th>
                  <th>Engine</th>
                  <th>Mileage</th>
                  <th>Power</th>
                  <th>Torque</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {specifications.map((item) => (
                  <tr key={item.id}>
                    <td>
                      {item.vehicle?.brand?.name || "Vehicle"}{" "}
                      {item.vehicle?.model || ""}
                    </td>
                    <td>{item.vehicleId}</td>
                    <td>{item.engineCapacity || "—"}</td>
                    <td>{item.mileage || "—"}</td>
                    <td>{item.maxPower || "—"}</td>
                    <td>{item.maxTorque || "—"}</td>
                    <td>
                      <div className="spec-row-actions">
                        <button
                          type="button"
                          className="spec-edit-btn"
                          onClick={() => handleEdit(item)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="spec-delete-btn"
                          onClick={() => handleDelete(item)}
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

export default AdminSpecifications;