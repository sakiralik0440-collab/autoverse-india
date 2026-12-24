import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import VehicleImageUpload from "../components/VehicleImageUpload";
import "./AdminImages.css";

const API_URL = (
    import.meta.env.VITE_API_URL || "https://autoverse-india-api.onrender.com"
).replace(/\/api\/?$/, "");

function AdminImages() {
    const navigate = useNavigate();

    const [vehicles, setVehicles] = useState([]);
    const [selectedVehicle, setSelectedVehicle] = useState("");
    const [images, setImages] = useState([]);
    const [loadingVehicles, setLoadingVehicles] = useState(true);
    const [loadingImages, setLoadingImages] = useState(false);
    const [error, setError] = useState("");

    const getHeaders = () => ({
        Authorization: `Bearer ${localStorage.getItem("adminToken")}`
    });

    const handleAuthError = (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem("adminToken");
            localStorage.removeItem("adminData");
            navigate("/admin/login");
            return true;
        }
        return false;
    };

    const fetchVehicles = async () => {
        try {
            setLoadingVehicles(true);

            const response = await axios.get(
                `${API_URL}/api/vehicles?limit=100`,
                { headers: getHeaders() }
            );

            setVehicles(response.data.data || []);
        } catch (error) {
            if (!handleAuthError(error)) {
                setError(error.response?.data?.message || "Unable to load vehicles.");
            }
        } finally {
            setLoadingVehicles(false);
        }
    };

    const fetchImages = useCallback(async () => {
        if (!selectedVehicle) {
            setImages([]);
            return;
        }

        try {
            setLoadingImages(true);
            setError("");

            const response = await axios.get(
                `${API_URL}/api/images/${selectedVehicle}`
            );

            setImages(response.data.data || []);
        } catch (error) {
            setError(error.response?.data?.message || "Unable to load vehicle images.");
        } finally {
            setLoadingImages(false);
        }
    }, [selectedVehicle]);

    useEffect(() => {
        if (!localStorage.getItem("adminToken")) {
            navigate("/admin/login");
            return;
        }

        fetchVehicles();
    }, []);

    useEffect(() => {
        fetchImages();
    }, [fetchImages]);

    const handleSetPrimary = async (imageId) => {
        try {
            await axios.patch(
                `${API_URL}/api/images/${imageId}/primary`,
                {},
                { headers: getHeaders() }
            );

            await fetchImages();
            alert("Primary image updated successfully.");
        } catch (error) {
            if (!handleAuthError(error)) {
                alert(error.response?.data?.message || "Unable to update primary image.");
            }
        }
    };

    const handleDelete = async (imageId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this image?"
        );

        if (!confirmed) return;

        try {
            await axios.delete(
                `${API_URL}/api/images/${imageId}`,
                { headers: getHeaders() }
            );

            await fetchImages();
            alert("Image deleted successfully.");
        } catch (error) {
            if (!handleAuthError(error)) {
                alert(error.response?.data?.message || "Unable to delete image.");
            }
        }
    };

    const selectedVehicleData = vehicles.find(
        (vehicle) => String(vehicle.id) === String(selectedVehicle)
    );

    const primaryCount = images.filter((image) => image.isPrimary).length;

    return (
        <div className="admin-images-page">
            <div className="admin-images-container">

                <header className="admin-images-header">
                    <div>
                        <span className="admin-images-eyebrow">
                            AUTOVERSE INDIA / ADMIN CONTROL CENTER
                        </span>

                        <h1>Image <span>Management</span></h1>

                        <p>Manage vehicle photography and visual assets.</p>
                    </div>

                    <button
                        onClick={() => navigate("/admin/dashboard")}
                        className="admin-images-back"
                    >
                        ← Dashboard
                    </button>
                </header>

                {error && (
                    <div className="admin-images-error">
                        {error}
                    </div>
                )}

                <section className="admin-images-selector">
                    <div className="admin-images-section-heading">
                        <span>01 / VEHICLE SELECTION</span>
                        <h2>Select Your Vehicle</h2>
                        <p>Choose a vehicle to manage its image gallery.</p>
                    </div>

                    {loadingVehicles ? (
                        <p className="admin-images-muted">Loading vehicles...</p>
                    ) : (
                        <select
                            value={selectedVehicle}
                            onChange={(e) => setSelectedVehicle(e.target.value)}
                            className="admin-images-select"
                        >
                            <option value="">Choose a vehicle</option>

                            {vehicles.map((vehicle) => (
                                <option key={vehicle.id} value={vehicle.id}>
                                    {vehicle.brand?.name || "Unknown Brand"} {vehicle.model}
                                </option>
                            ))}
                        </select>
                    )}

                    {selectedVehicleData && (
                        <div className="admin-images-selected-info">
                            <span className="admin-images-status-dot"></span>
                            Selected Vehicle:
                            <strong>
                                {selectedVehicleData.brand?.name} {selectedVehicleData.model}
                            </strong>
                        </div>
                    )}
                </section>

                {selectedVehicle && (
                    <>
                        <section className="admin-images-upload-section">
                            <div className="admin-images-section-heading">
                                <span>02 / MEDIA UPLOAD</span>
                                <h2>Upload New Image</h2>
                                <p>Add high-quality images to the vehicle gallery.</p>
                            </div>

                            <VehicleImageUpload
                                vehicleId={selectedVehicle}
                                onUploadSuccess={fetchImages}
                            />
                        </section>

                        <section className="admin-images-gallery-section">

                            <div className="admin-images-gallery-heading">
                                <div>
                                    <span>03 / MEDIA LIBRARY</span>
                                    <h2>Vehicle Gallery</h2>
                                    <p>Manage all uploaded vehicle images.</p>
                                </div>

                                <button
                                    onClick={fetchImages}
                                    className="admin-images-refresh"
                                    disabled={loadingImages}
                                >
                                    ↻ {loadingImages ? "Loading..." : "Refresh"}
                                </button>
                            </div>

                            <div className="admin-images-stats">
                                <div className="admin-images-stat-card">
                                    <span>Total Images</span>
                                    <strong>{images.length}</strong>
                                </div>

                                <div className="admin-images-stat-card">
                                    <span>Primary Images</span>
                                    <strong>{primaryCount}</strong>
                                </div>

                                <div className="admin-images-stat-card">
                                    <span>Other Images</span>
                                    <strong>{images.length - primaryCount}</strong>
                                </div>
                            </div>

                            {loadingImages ? (
                                <div className="admin-images-empty">
                                    <span>⏳</span>
                                    <p>Loading gallery...</p>
                                </div>
                            ) : images.length === 0 ? (
                                <div className="admin-images-empty">
                                    <span>🖼️</span>
                                    <h3>No Images Found</h3>
                                    <p>Upload the first image for this vehicle.</p>
                                </div>
                            ) : (
                                <div className="admin-images-grid">
                                    {images.map((image) => (
                                        <article
                                            key={image.id}
                                            className="admin-image-card"
                                        >
                                            <div className="admin-image-preview">
                                                <img
                                                    src={image.imageUrl}
                                                    alt={image.title || "Vehicle"}
                                                />

                                                {image.isPrimary && (
                                                    <span className="admin-image-primary-badge">
                                                        ★ PRIMARY IMAGE
                                                    </span>
                                                )}
                                            </div>

                                            <div className="admin-image-details">
                                                <h3>
                                                    {image.title || "Untitled Image"}
                                                </h3>

                                                <span className="admin-image-category">
                                                    {image.imageType}
                                                </span>

                                                <div className="admin-image-actions">
                                                    {!image.isPrimary && (
                                                        <button
                                                            onClick={() => handleSetPrimary(image.id)}
                                                            className="admin-image-primary-btn"
                                                        >
                                                            Set Primary
                                                        </button>
                                                    )}

                                                    <button
                                                        onClick={() => handleDelete(image.id)}
                                                        className="admin-image-delete-btn"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </section>
                    </>
                )}

            </div>
        </div>
    );
}

export default AdminImages;