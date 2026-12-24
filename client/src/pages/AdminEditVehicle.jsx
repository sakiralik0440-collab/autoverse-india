import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./AdminEditVehicle.css";

const API_URL = (import.meta.env.VITE_API_URL || "https://autoverse-india-api.onrender.com")
  .replace(/\/api\/?$/, "");

const initialForm = {
  brandId: "",
  model: "",
  category: "car",
  fuelType: "petrol",
  transmission: "manual",
  launchYear: "",
  price: "",
  description: "",
  status: "available",
  expectedPrice: "",
};

function AdminEditVehicle() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState(initialForm);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        navigate("/admin/login");
        return;
      }

      try {
        const [vehicleResponse, brandResponse] = await Promise.all([
          fetch(`${API_URL}/api/vehicles/${id}`),
          fetch(`${API_URL}/api/brands`),
        ]);

        const vehicleResult = await vehicleResponse.json();
        const brandResult = await brandResponse.json();

        if (!vehicleResponse.ok || !vehicleResult.success) {
          throw new Error(vehicleResult.message || "Vehicle not found.");
        }

        if (!brandResponse.ok || !brandResult.success) {
          throw new Error(brandResult.message || "Unable to load brands.");
        }

        const vehicle = vehicleResult.data;

        setFormData({
          brandId: String(vehicle.brandId || ""),
          model: vehicle.model || "",
          category: vehicle.category || "car",
          fuelType: vehicle.fuelType || "petrol",
          transmission: vehicle.transmission || "manual",
          launchYear: vehicle.launchYear ?? "",
          price: vehicle.price ?? "",
          description: vehicle.description || "",
          status: vehicle.status || "available",
          expectedPrice: vehicle.expectedPrice ?? "",
        });

        const brandList = Array.isArray(brandResult.data)
          ? brandResult.data
          : Array.isArray(brandResult)
          ? brandResult
          : [];

        setBrands(brandList);
      } catch (err) {
        setError(err.message || "Unable to load vehicle details.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const token = localStorage.getItem("adminToken");

    if (!token) {
      navigate("/admin/login");
      return;
    }

    if (!formData.brandId || !formData.model.trim() || formData.price === "") {
      setError("Please fill all required fields.");
      return;
    }

    if (Number(formData.price) < 0) {
      setError("Price cannot be negative.");
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        ...formData,
        brandId: Number(formData.brandId),
        model: formData.model.trim(),
        launchYear: formData.launchYear
          ? Number(formData.launchYear)
          : null,
        price: Number(formData.price),
        expectedPrice: formData.expectedPrice
          ? Number(formData.expectedPrice)
          : null,
      };

      const response = await fetch(`${API_URL}/api/vehicles/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update vehicle.");
      }

      setSuccess("Vehicle updated successfully!");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-edit-loading">
        <div className="admin-edit-spinner"></div>
        <p>Loading vehicle details...</p>
      </div>
    );
  }

  return (
    <div className="admin-edit-vehicle-page">
      <div className="admin-edit-vehicle-container">
        <header className="admin-edit-vehicle-header">
          <div className="admin-edit-brand">
            <h1>
              AutoVerse <span>Admin</span>
            </h1>
            <p>Vehicle Management</p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/admin/vehicles")}
            className="admin-edit-back-btn"
          >
            ← Back to Vehicles
          </button>
        </header>

        <main className="admin-edit-vehicle-main">
          <div className="admin-edit-title-section">
            <span className="admin-edit-eyebrow">VEHICLE MANAGEMENT</span>
            <h2>Edit Vehicle <span>#{id}</span></h2>
            <p>Update the vehicle information and specifications.</p>
          </div>

          {error && (
            <div className="admin-edit-alert admin-edit-error">
              {error}
            </div>
          )}

          {success && (
            <div className="admin-edit-alert admin-edit-success">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="admin-edit-vehicle-form">
            <div className="admin-edit-form-section">
              <h3>Basic Information</h3>
              <p>Update the brand and model details.</p>

              <div className="admin-edit-form-grid">
                <div className="admin-edit-form-group">
                  <label>Vehicle Brand *</label>
                  <select
                    name="brandId"
                    value={formData.brandId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Brand</option>
                    {brands.map((brand) => (
                      <option key={brand.id} value={brand.id}>
                        {brand.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="admin-edit-form-group">
                  <label>Vehicle Model *</label>
                  <input
                    type="text"
                    name="model"
                    value={formData.model}
                    onChange={handleChange}
                    placeholder="Enter vehicle model"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="admin-edit-form-section">
              <h3>Vehicle Specifications</h3>
              <p>Update category, fuel, transmission and launch details.</p>

              <div className="admin-edit-form-grid">
                <div className="admin-edit-form-group">
                  <label>Category *</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="car">Car</option>
                    <option value="bike">Bike</option>
                    <option value="scooter">Scooter</option>
                    <option value="ev">Electric Vehicle</option>
                  </select>
                </div>

                <div className="admin-edit-form-group">
                  <label>Fuel Type *</label>
                  <select
                    name="fuelType"
                    value={formData.fuelType}
                    onChange={handleChange}
                    required
                  >
                    <option value="petrol">Petrol</option>
                    <option value="diesel">Diesel</option>
                    <option value="electric">Electric</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="cng">CNG</option>
                  </select>
                </div>

                <div className="admin-edit-form-group">
                  <label>Transmission</label>
                  <select
                    name="transmission"
                    value={formData.transmission}
                    onChange={handleChange}
                  >
                    <option value="manual">Manual</option>
                    <option value="automatic">Automatic</option>
                    <option value="cvt">CVT</option>
                    <option value="dct">DCT</option>
                    <option value="amt">AMT</option>
                    <option value="single-speed">Single Speed</option>
                  </select>
                </div>

                <div className="admin-edit-form-group">
                  <label>Launch Year</label>
                  <input
                    type="number"
                    name="launchYear"
                    value={formData.launchYear}
                    onChange={handleChange}
                    min="1900"
                    max="2100"
                    placeholder="e.g. 2026"
                  />
                </div>
              </div>
            </div>

            <div className="admin-edit-form-section">
              <h3>Pricing Information</h3>
              <p>Update current and expected vehicle pricing.</p>

              <div className="admin-edit-form-grid">
                <div className="admin-edit-form-group">
                  <label>Price (₹) *</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    placeholder="Enter current price"
                    required
                  />
                </div>

                <div className="admin-edit-form-group">
                  <label>Expected Price (₹)</label>
                  <input
                    type="number"
                    name="expectedPrice"
                    value={formData.expectedPrice}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    placeholder="Enter expected price"
                  />
                </div>
              </div>
            </div>

            <div className="admin-edit-form-section">
              <h3>Additional Information</h3>
              <p>Manage vehicle availability and description.</p>

              <div className="admin-edit-form-group">
                <label>Vehicle Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="available">Available</option>
                  <option value="upcoming">Upcoming</option>
                  <option value="discontinued">Discontinued</option>
                </select>
              </div>

              <div className="admin-edit-form-group admin-edit-description">
                <label>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="5"
                  placeholder="Enter vehicle description..."
                />
              </div>
            </div>

            <div className="admin-edit-form-footer">
              <button
                type="button"
                onClick={() => navigate("/admin/vehicles")}
                className="admin-edit-cancel-btn"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="admin-edit-submit-btn"
              >
                {submitting ? "Updating Vehicle..." : "Save Changes →"}
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}

export default AdminEditVehicle;