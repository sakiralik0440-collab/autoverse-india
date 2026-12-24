import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminAddVehicle.css";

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

function AdminAddVehicle() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState(initialForm);
  const [brands, setBrands] = useState([]);
  const [loadingBrands, setLoadingBrands] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const response = await fetch(`${API_URL}/api/brands`);
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load brands.");
        }

        const brandList = Array.isArray(result.data)
          ? result.data
          : Array.isArray(result)
          ? result
          : [];

        setBrands(brandList);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoadingBrands(false);
      }
    };

    fetchBrands();
  }, []);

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

    if (!formData.brandId || !formData.model.trim() || !formData.price) {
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

      const response = await fetch(`${API_URL}/api/vehicles`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to add vehicle.");
      }

      setSuccess("Vehicle added successfully!");
      setFormData(initialForm);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-add-vehicle-page">
      <div className="admin-add-vehicle-container">

        <header className="admin-add-vehicle-header">
          <div>
            <h1>
              AutoVerse <span>Admin</span>
            </h1>
            <p>Vehicle Management</p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/admin/vehicles")}
            className="admin-add-back-btn"
          >
            ← Back to Vehicles
          </button>
        </header>

        <main className="admin-add-vehicle-main">

          <section className="admin-add-heading">
            <span className="admin-add-eyebrow">
              VEHICLE DATABASE
            </span>

            <h2>Add New Vehicle</h2>

            <p>
              Enter accurate vehicle details to add a new model
              to your AutoVerse India database.
            </p>
          </section>

          {error && (
            <div className="admin-add-alert admin-add-error">
              {error}
            </div>
          )}

          {success && (
            <div className="admin-add-alert admin-add-success">
              {success}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="admin-add-vehicle-form"
          >

            <div className="admin-form-section-title">
              <h3>Basic Information</h3>
              <p>Enter the brand and vehicle model.</p>
            </div>

            <div className="admin-form-group">
              <label htmlFor="brandId">Vehicle Brand *</label>

              <select
                id="brandId"
                name="brandId"
                value={formData.brandId}
                onChange={handleChange}
                required
                disabled={loadingBrands}
              >
                <option value="">
                  {loadingBrands ? "Loading brands..." : "Select Brand"}
                </option>

                {brands.map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name}
                  </option>
                ))}
              </select>

              {!loadingBrands && brands.length === 0 && (
                <p className="admin-form-hint">
                  No brands found. Add a brand before adding a vehicle.
                </p>
              )}
            </div>

            <div className="admin-form-group">
              <label htmlFor="model">Vehicle Model *</label>

              <input
                id="model"
                type="text"
                name="model"
                value={formData.model}
                onChange={handleChange}
                placeholder="Example: Splendor Plus"
                required
              />
            </div>

            <div className="admin-form-section-title admin-form-section-spaced">
              <h3>Vehicle Specifications</h3>
              <p>Select the vehicle category and technical details.</p>
            </div>

            <div className="admin-form-grid">

              <div className="admin-form-group">
                <label htmlFor="category">Category *</label>

                <select
                  id="category"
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

              <div className="admin-form-group">
                <label htmlFor="fuelType">Fuel Type *</label>

                <select
                  id="fuelType"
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

              <div className="admin-form-group">
                <label htmlFor="transmission">Transmission</label>

                <select
                  id="transmission"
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

              <div className="admin-form-group">
                <label htmlFor="launchYear">Launch Year</label>

                <input
                  id="launchYear"
                  type="number"
                  name="launchYear"
                  value={formData.launchYear}
                  onChange={handleChange}
                  placeholder="2026"
                  min="1900"
                  max="2100"
                />
              </div>

            </div>

            <div className="admin-form-section-title admin-form-section-spaced">
              <h3>Pricing Information</h3>
              <p>Enter the vehicle's price details in Indian Rupees.</p>
            </div>

            <div className="admin-form-grid">

              <div className="admin-form-group">
                <label htmlFor="price">Price (₹) *</label>

                <input
                  id="price"
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="85000"
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              <div className="admin-form-group">
                <label htmlFor="expectedPrice">Expected Price (₹)</label>

                <input
                  id="expectedPrice"
                  type="number"
                  name="expectedPrice"
                  value={formData.expectedPrice}
                  onChange={handleChange}
                  placeholder="Optional"
                  min="0"
                  step="0.01"
                />
              </div>

            </div>

            <div className="admin-form-section-title admin-form-section-spaced">
              <h3>Additional Information</h3>
              <p>Set vehicle availability and description.</p>
            </div>

            <div className="admin-form-group">
              <label htmlFor="status">Vehicle Status *</label>

              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                required
              >
                <option value="available">Available</option>
                <option value="upcoming">Upcoming</option>
                <option value="discontinued">Discontinued</option>
              </select>
            </div>

            <div className="admin-form-group">
              <label htmlFor="description">Description</label>

              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Enter vehicle description..."
                rows="5"
              />
            </div>

            <div className="admin-add-form-footer">
              <button
                type="button"
                className="admin-add-cancel-btn"
                onClick={() => navigate("/admin/vehicles")}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting || loadingBrands || brands.length === 0}
                className="admin-add-submit-btn"
              >
                {submitting ? "Saving Vehicle..." : "Save Vehicle"}
              </button>
            </div>

          </form>
        </main>
      </div>
    </div>
  );
}

export default AdminAddVehicle;