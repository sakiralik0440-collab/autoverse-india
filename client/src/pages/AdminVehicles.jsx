import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminVehicles.css";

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
  expectedPrice: "",
  description: "",
  status: "available",
};

function AdminVehicles() {
  const navigate = useNavigate();
  const token = localStorage.getItem("adminToken");

  const [vehicles, setVehicles] = useState([]);
  const [brands, setBrands] = useState([]);
  const [form, setForm] = useState(initialForm);

  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [fuelType, setFuelType] = useState("");
  const [transmission, setTransmission] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState("desc");

  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalVehicles, setTotalVehicles] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Vehicle image management
  const [vehicleImages, setVehicleImages] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imageType, setImageType] = useState("exterior");
  const [imageTitle, setImageTitle] = useState("");
  const [isPrimary, setIsPrimary] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [imageError, setImageError] = useState("");
  const [imageSuccess, setImageSuccess] = useState("");

  const fetchBrands = async () => {
    try {
      const response = await fetch(`${API_URL}/api/brands`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load brands.");
      }

      setBrands(result.data || []);
    } catch (err) {
      setError(err.message);
    }
  };

  const fetchVehicles = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        sortBy,
        order,
      });

      if (search.trim()) params.set("search", search.trim());
      if (category) params.set("category", category);
      if (status) params.set("status", status);
      if (fuelType) params.set("fuelType", fuelType);
      if (transmission) params.set("transmission", transmission);
      if (minPrice !== "") params.set("minPrice", minPrice);
      if (maxPrice !== "") params.set("maxPrice", maxPrice);

      const response = await fetch(
        `${API_URL}/api/vehicles?${params.toString()}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load vehicles.");
      }

      setVehicles(result.data || []);
      setTotalVehicles(result.totalVehicles || 0);
      setTotalPages(result.totalPages || 1);
    } catch (err) {
      setError(err.message || "Something went wrong.");
      setVehicles([]);
    } finally {
      setLoading(false);
    }
  }, [
    page,
    limit,
    search,
    category,
    status,
    fuelType,
    transmission,
    minPrice,
    maxPrice,
    sortBy,
    order,
  ]);

  useEffect(() => {
    fetchBrands();
  }, []);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setVehicleImages([]);
    setSelectedImage(null);
    setImageType("exterior");
    setImageTitle("");
    setIsPrimary(false);
    setImageError("");
    setImageSuccess("");
    setError("");
    setSuccess("");
  };

  // FETCH IMAGES FOR THE SELECTED VEHICLE
  const fetchVehicleImages = async (vehicleId) => {
    if (!vehicleId) return;

    try {
      setImageLoading(true);
      setImageError("");

      const response = await fetch(`${API_URL}/api/images/${vehicleId}`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load vehicle images.");
      }

      setVehicleImages(result.data || []);
    } catch (err) {
      setImageError(err.message || "Unable to load images.");
      setVehicleImages([]);
    } finally {
      setImageLoading(false);
    }
  };

  // SELECT AN IMAGE FILE
  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setImageError("");
    setImageSuccess("");

    if (!file) {
      setSelectedImage(null);
      return;
    }

    if (!file.type.startsWith("image/")) {
      setImageError("Please select a valid image file.");
      e.target.value = "";
      setSelectedImage(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageError("Image size must be 5 MB or less.");
      e.target.value = "";
      setSelectedImage(null);
      return;
    }

    setSelectedImage(file);
  };

  // UPLOAD THE SELECTED IMAGE AFTER THE VEHICLE HAS BEEN SAVED
  const uploadSelectedImage = async (vehicleId) => {
    if (!selectedImage) return false;

    const formData = new FormData();
    formData.append("image", selectedImage);
    formData.append("vehicleId", String(vehicleId));
    formData.append("imageType", imageType);
    formData.append("title", imageTitle.trim());
    formData.append("isPrimary", String(isPrimary));

    const response = await fetch(`${API_URL}/api/images/upload`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Vehicle saved, but image upload failed.");
    }

    setSelectedImage(null);
    setImageTitle("");
    setIsPrimary(false);
    const fileInput = document.getElementById("admin-vehicle-image-file");
    if (fileInput) fileInput.value = "";
    return true;
  };


  // DELETE AN IMAGE
  const handleDeleteImage = async (imageId) => {
    if (!window.confirm("Are you sure you want to delete this image?")) return;

    if (!token) {
      setImageError("Admin session expired. Please login again.");
      return;
    }

    try {
      setImageError("");
      setImageSuccess("");

      const response = await fetch(`${API_URL}/api/images/${imageId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete image.");
      }

      setImageSuccess("Image deleted successfully!");
      await fetchVehicleImages(editingId);
    } catch (err) {
      setImageError(err.message || "Unable to delete image.");
    }
  };

  // SET AN IMAGE AS THE PRIMARY IMAGE
  const handleSetPrimaryImage = async (imageId) => {
    if (!token) {
      setImageError("Admin session expired. Please login again.");
      return;
    }

    try {
      setImageError("");
      setImageSuccess("");

      const response = await fetch(`${API_URL}/api/images/${imageId}/primary`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to set primary image.");
      }

      setImageSuccess("Primary image updated successfully!");
      await fetchVehicleImages(editingId);
    } catch (err) {
      setImageError(err.message || "Unable to update primary image.");
    }
  };

  const resetFilters = () => {
    setSearch("");
    setCategory("");
    setStatus("");
    setFuelType("");
    setTransmission("");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("createdAt");
    setOrder("desc");
    setPage(1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (!token) {
        throw new Error("Admin session expired. Please login again.");
      }

      const payload = {
        ...form,
        brandId: Number(form.brandId),
        launchYear: form.launchYear ? Number(form.launchYear) : null,
        price: Number(form.price),
        expectedPrice:
          form.expectedPrice === "" ? null : Number(form.expectedPrice),
      };

      const response = await fetch(
        editingId
          ? `${API_URL}/api/vehicles/${editingId}`
          : `${API_URL}/api/vehicles`,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save vehicle.");
      }

      const savedVehicleId =
        result.data?.id || result.vehicle?.id || result.id || editingId;

      if (!savedVehicleId) {
        throw new Error(
          "Vehicle was saved, but the server did not return its ID. Please refresh and edit the vehicle to upload images."
        );
      }

      setEditingId(savedVehicleId);
      let imageWasUploaded = false;

      if (selectedImage) {
        setImageUploading(true);
        imageWasUploaded = await uploadSelectedImage(savedVehicleId);
      }

      setSuccess(
        editingId
          ? imageWasUploaded
            ? "Vehicle updated and image uploaded successfully!"
            : "Vehicle updated successfully!"
          : imageWasUploaded
            ? "Vehicle added and image uploaded successfully!"
            : "Vehicle added successfully!"
      );
      setImageError("");
      setImageSuccess(imageWasUploaded ? "Image uploaded successfully!" : "");
      setPage(1);
      await fetchVehicles();
      await fetchVehicleImages(savedVehicleId);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
      setImageUploading(false);
    }
  };

  const handleEdit = (vehicle) => {
    setEditingId(vehicle.id);

    setForm({
      brandId: String(vehicle.brandId || ""),
      model: vehicle.model || "",
      category: vehicle.category || "car",
      fuelType: vehicle.fuelType || "petrol",
      transmission: vehicle.transmission || "manual",
      launchYear: vehicle.launchYear
        ? String(vehicle.launchYear)
        : "",
      price: String(vehicle.price ?? ""),
      expectedPrice:
        vehicle.expectedPrice === null ||
        vehicle.expectedPrice === undefined
          ? ""
          : String(vehicle.expectedPrice),
      description: vehicle.description || "",
      status: vehicle.status || "available",
    });

    setError("");
    setSuccess("");
    setImageError("");
    setImageSuccess("");
    setSelectedImage(null);
    fetchVehicleImages(vehicle.id);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (vehicle) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${vehicle.brand?.name || ""} ${vehicle.model}?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(vehicle.id);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/api/vehicles/${vehicle.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete vehicle.");
      }

      setSuccess("Vehicle deleted successfully!");

      if (editingId === vehicle.id) {
        resetForm();
      }

      await fetchVehicles();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const formatPrice = (price) => {
    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice)) return "—";

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(numericPrice);
  };

  const availableCount = vehicles.filter(
    (vehicle) => vehicle.status === "available"
  ).length;

  const upcomingCount = vehicles.filter(
    (vehicle) => vehicle.status === "upcoming"
  ).length;

  const discontinuedCount = vehicles.filter(
    (vehicle) => vehicle.status === "discontinued"
  ).length;

  return (
    <div className="admin-vehicles-page">
      <div className="admin-vehicles-container">
        <header className="admin-vehicles-header">
          <div>
            <h1>
              AutoVerse <span>Admin</span>
            </h1>
            <p>Vehicle Inventory Management</p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/admin/dashboard")}
            className="admin-vehicles-back-btn"
          >
            ← Back to Dashboard
          </button>
        </header>

        <main className="admin-vehicles-main">
          <section className="admin-vehicles-heading">
            <div>
              <span className="admin-vehicles-eyebrow">
                DATABASE MANAGEMENT
              </span>
              <h2>Manage Vehicles</h2>
              <p>
                Add, update, search and manage vehicles listed on AutoVerse
                India.
              </p>
            </div>

            <div className="admin-vehicles-total-card">
              <span>Total Vehicles</span>
              <strong>{totalVehicles}</strong>
            </div>
          </section>

          {error && (
            <div className="admin-vehicles-message error">
              {error}
            </div>
          )}

          {success && (
            <div className="admin-vehicles-message success">
              {success}
            </div>
          )}

          <section className="admin-vehicles-stats">
            <div className="admin-vehicles-stat-card">
              <span>Vehicles on Current Page</span>
              <strong>{vehicles.length}</strong>
            </div>

            <div className="admin-vehicles-stat-card available">
              <span>Available on Current Page</span>
              <strong>{availableCount}</strong>
            </div>

            <div className="admin-vehicles-stat-card upcoming">
              <span>Upcoming on Current Page</span>
              <strong>{upcomingCount}</strong>
            </div>

            <div className="admin-vehicles-stat-card discontinued">
              <span>Discontinued on Current Page</span>
              <strong>{discontinuedCount}</strong>
            </div>
          </section>

          <section className="admin-vehicles-form-card">
            <div className="admin-vehicles-section-heading">
              <div>
                <h3>{editingId ? "Edit Vehicle" : "Add New Vehicle"}</h3>
                <p>
                  {editingId
                    ? "Update the selected vehicle details."
                    : "Enter the vehicle information below."}
                </p>
              </div>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="admin-vehicles-cancel-btn"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit}>
              <div className="admin-vehicles-form-grid">
                <label>
                  Brand *
                  <select
                    name="brandId"
                    value={form.brandId}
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
                </label>

                <label>
                  Model Name *
                  <input
                    name="model"
                    value={form.model}
                    onChange={handleChange}
                    placeholder="e.g. Nexon, Activa 6G"
                    required
                  />
                </label>

                <label>
                  Category *
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="car">Car</option>
                    <option value="bike">Bike</option>
                    <option value="scooter">Scooter</option>
                    <option value="ev">Electric Vehicle</option>
                  </select>
                </label>

                <label>
                  Fuel Type *
                  <select
                    name="fuelType"
                    value={form.fuelType}
                    onChange={handleChange}
                    required
                  >
                    <option value="petrol">Petrol</option>
                    <option value="diesel">Diesel</option>
                    <option value="electric">Electric</option>
                    <option value="cng">CNG</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </label>

                <label>
                  Transmission
                  <select
                    name="transmission"
                    value={form.transmission}
                    onChange={handleChange}
                  >
                    <option value="manual">Manual</option>
                    <option value="automatic">Automatic</option>
                    <option value="cvt">CVT</option>
                    <option value="dct">DCT</option>
                  </select>
                </label>

                <label>
                  Launch Year
                  <input
                    type="number"
                    name="launchYear"
                    value={form.launchYear}
                    onChange={handleChange}
                    placeholder="e.g. 2026"
                    min="1900"
                    max="2100"
                  />
                </label>

                <label>
                  Price (₹) *
                  <input
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    placeholder="Enter price"
                    min="0"
                    step="0.01"
                    required
                  />
                </label>

                <label>
                  Expected Price (₹)
                  <input
                    type="number"
                    name="expectedPrice"
                    value={form.expectedPrice}
                    onChange={handleChange}
                    placeholder="Enter expected price"
                    min="0"
                    step="0.01"
                  />
                </label>

                <label>
                  Vehicle Status *
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    required
                  >
                    <option value="available">Available</option>
                    <option value="upcoming">Upcoming</option>
                    <option value="discontinued">Discontinued</option>
                  </select>
                </label>

                <label className="admin-vehicles-full-field">
                  Description
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Enter vehicle description..."
                    rows="4"
                  />
                </label>
              </div>

              <div className="admin-vehicles-images-card admin-vehicles-inline-images-card">
                <div className="admin-vehicles-section-heading">
                  <div>
                    <h3>Vehicle Image</h3>
                    <p>
                      Choose an image here. It will upload automatically when you
                      click {editingId ? "Update Vehicle" : "Add Vehicle"}.
                    </p>
                  </div>
                  {editingId && (
                    <span className="admin-vehicles-image-count">
                      {vehicleImages.length} {vehicleImages.length === 1 ? "Image" : "Images"}
                    </span>
                  )}
                </div>

                {imageError && (
                  <div className="admin-vehicles-message error">{imageError}</div>
                )}
                {imageSuccess && (
                  <div className="admin-vehicles-message success">{imageSuccess}</div>
                )}

                <div className="admin-vehicles-image-form">
                  <label>
                    Select Vehicle Image
                    <input
                      id="admin-vehicle-image-file"
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileChange}
                    />
                    <small>Image formats only · Maximum size 5 MB</small>
                  </label>

                  <label>
                    Image Type
                    <select value={imageType} onChange={(e) => setImageType(e.target.value)}>
                      <option value="exterior">Exterior</option>
                      <option value="interior">Interior</option>
                      <option value="engine">Engine</option>
                      <option value="other">Other</option>
                    </select>
                  </label>

                  <label>
                    Image Title
                    <input
                      type="text"
                      value={imageTitle}
                      onChange={(e) => setImageTitle(e.target.value)}
                      placeholder="e.g. Front View"
                      maxLength={100}
                    />
                  </label>

                  <label className="admin-vehicles-primary-checkbox">
                    <input
                      type="checkbox"
                      checked={isPrimary}
                      onChange={(e) => setIsPrimary(e.target.checked)}
                    />
                    Set as primary image
                  </label>
                </div>

                {selectedImage && (
                  <p className="admin-vehicles-selected-image">
                    Selected: {selectedImage.name}
                  </p>
                )}
              </div>

              <div className="admin-vehicles-form-actions">
                <button
                  type="button"
                  onClick={resetForm}
                  className="admin-vehicles-reset-btn"
                >
                  Reset
                </button>

                <button
                  type="submit"
                  disabled={saving || brands.length === 0}
                  className="admin-vehicles-submit-btn"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Vehicle"
                    : "+ Add Vehicle"}
                </button>
              </div>
            </form>
          </section>

          {editingId && (
            <section className="admin-vehicles-images-card">
              <div className="admin-vehicles-section-heading">
                <div>
                  <h3>Uploaded Vehicle Images</h3>
                  <p>Set a primary image or remove an image from this vehicle.</p>
                </div>
                <span className="admin-vehicles-image-count">
                  {vehicleImages.length} {vehicleImages.length === 1 ? "Image" : "Images"}
                </span>
              </div>

              {imageLoading ? (
                <div className="admin-vehicles-empty">Loading images...</div>
              ) : vehicleImages.length === 0 ? (
                <div className="admin-vehicles-empty">No images uploaded for this vehicle yet.</div>
              ) : (
                <div className="admin-vehicles-image-gallery">
                  {vehicleImages.map((image) => (
                    <article className="admin-vehicles-image-card" key={image.id}>
                      <div className="admin-vehicles-image-preview">
                        <img
                          src={image.imageUrl}
                          alt={image.title || `${image.imageType} vehicle view`}
                          loading="lazy"
                        />
                        {image.isPrimary && (
                          <span className="admin-vehicles-primary-badge">Primary</span>
                        )}
                      </div>
                      <div className="admin-vehicles-image-info">
                        <strong>{image.title || "Untitled image"}</strong>
                        <span>{image.imageType || "other"}</span>
                      </div>
                      <div className="admin-vehicles-image-actions">
                        {!image.isPrimary && (
                          <button
                            type="button"
                            onClick={() => handleSetPrimaryImage(image.id)}
                            className="admin-vehicles-set-primary-btn"
                          >
                            Set Primary
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteImage(image.id)}
                          className="admin-vehicles-delete-image-btn"
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          <section className="admin-vehicles-list-card">
            <div className="admin-vehicles-section-heading">
              <div>
                <h3>All Vehicles</h3>
                <p>Search, filter and manage your vehicle inventory.</p>
              </div>

              <button
                type="button"
                onClick={fetchVehicles}
                className="admin-vehicles-refresh-btn"
              >
                ↻ Refresh
              </button>
            </div>

            <div className="admin-vehicles-filters">
              <input
                type="text"
                placeholder="Search brand or model..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />

              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Categories</option>
                <option value="car">Cars</option>
                <option value="bike">Bikes</option>
                <option value="scooter">Scooters</option>
                <option value="ev">Electric Vehicles</option>
              </select>

              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Statuses</option>
                <option value="available">Available</option>
                <option value="upcoming">Upcoming</option>
                <option value="discontinued">Discontinued</option>
              </select>

              <select
                value={fuelType}
                onChange={(e) => {
                  setFuelType(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Fuel Types</option>
                <option value="petrol">Petrol</option>
                <option value="diesel">Diesel</option>
                <option value="electric">Electric</option>
                <option value="cng">CNG</option>
                <option value="hybrid">Hybrid</option>
              </select>

              <select
                value={transmission}
                onChange={(e) => {
                  setTransmission(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Transmissions</option>
                <option value="manual">Manual</option>
                <option value="automatic">Automatic</option>
                <option value="cvt">CVT</option>
                <option value="dct">DCT</option>
              </select>

              <input
                type="number"
                placeholder="Min price"
                min="0"
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setPage(1);
                }}
              />

              <input
                type="number"
                placeholder="Max price"
                min="0"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setPage(1);
                }}
              />

              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
              >
                <option value="createdAt">Date Added</option>
                <option value="brand">Brand Name</option>
                <option value="model">Model Name</option>
                <option value="price">Price</option>
                <option value="launchYear">Launch Year</option>
              </select>

              <select
                value={order}
                onChange={(e) => {
                  setOrder(e.target.value);
                  setPage(1);
                }}
              >
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>

              <button
                type="button"
                onClick={resetFilters}
                className="admin-vehicles-clear-btn"
              >
                Clear Filters
              </button>
            </div>

            <div className="admin-vehicles-results">
              Showing <strong>{vehicles.length}</strong> of{" "}
              <strong>{totalVehicles}</strong> vehicles
            </div>

            {loading ? (
              <div className="admin-vehicles-empty">
                Loading vehicles...
              </div>
            ) : vehicles.length === 0 ? (
              <div className="admin-vehicles-empty">
                <h3>No vehicles found</h3>
                <p>Try changing your search or filters.</p>
              </div>
            ) : (
              <div className="admin-vehicles-table-wrapper">
                <table className="admin-vehicles-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Brand & Model</th>
                      <th>Category</th>
                      <th>Fuel</th>
                      <th>Price</th>
                      <th>Year</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {vehicles.map((vehicle) => (
                      <tr key={vehicle.id}>
                        <td>#{vehicle.id}</td>

                        <td className="admin-vehicle-name">
                          <strong>{vehicle.brand?.name || "Unknown"}</strong>
                          <span>{vehicle.model}</span>
                        </td>

                        <td>{vehicle.category}</td>

                        <td>{vehicle.fuelType}</td>

                        <td>{formatPrice(vehicle.price)}</td>

                        <td>{vehicle.launchYear || "—"}</td>

                        <td>
                          <span
                            className={`admin-vehicle-status ${vehicle.status}`}
                          >
                            {vehicle.status}
                          </span>
                        </td>

                        <td>
                          <div className="admin-vehicle-actions">
                            <button
                              type="button"
                              onClick={() => handleEdit(vehicle)}
                              className="admin-vehicle-edit-btn"
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(vehicle)}
                              disabled={deletingId === vehicle.id}
                              className="admin-vehicle-delete-btn"
                            >
                              {deletingId === vehicle.id
                                ? "Deleting..."
                                : "Delete"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {!loading && totalPages > 1 && (
              <div className="admin-vehicles-pagination">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((previous) => previous - 1)}
                >
                  ← Previous
                </button>

                <span>
                  Page <strong>{page}</strong> of{" "}
                  <strong>{totalPages}</strong>
                </span>

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((previous) => previous + 1)}
                >
                  Next →
                </button>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

export default AdminVehicles;