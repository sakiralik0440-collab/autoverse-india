import { useEffect, useState } from "react";
import axios from "axios";
import "./VehicleImageUpload.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "https://autoverse-india-api.onrender.com"
).replace(/\/api\/?$/, "");

const VehicleImageUpload = ({ vehicleId, onUploadSuccess }) => {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [imageType, setImageType] = useState("exterior");
  const [title, setTitle] = useState("");
  const [isPrimary, setIsPrimary] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleImageChange = (e) => {
    const selectedFile = e.target.files[0];

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      alert("Please select an image file");
      e.target.value = "";
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5 MB");
      e.target.value = "";
      return;
    }

    setImage(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  const handleUpload = async () => {
    if (!image) {
      alert("Please select an image first");
      return;
    }

    if (!vehicleId) {
      alert("Vehicle ID is required");
      return;
    }

    const adminToken = localStorage.getItem("adminToken");

    if (!adminToken) {
      alert("Admin login required. Please login again.");
      return;
    }

    try {
      setLoading(true);
      setProgress(0);

      const formData = new FormData();

      formData.append("vehicleId", String(vehicleId));
      formData.append("image", image);
      formData.append("imageType", imageType);
      formData.append("title", title);
      formData.append("isPrimary", String(isPrimary));

      const response = await axios.post(
        `${API_URL}/api/images/upload`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${adminToken}`
          },
          onUploadProgress: (event) => {
            if (event.total) {
              setProgress(
                Math.round((event.loaded * 100) / event.total)
              );
            }
          }
        }
      );

      alert(response.data.message || "Image uploaded successfully");

      setImage(null);
      setPreview("");
      setTitle("");
      setImageType("exterior");
      setIsPrimary(false);
      setProgress(0);

      if (onUploadSuccess) {
        onUploadSuccess(response.data.data);
      }

    } catch (error) {
      console.error("Image Upload Error:", error);

      if (error.response?.status === 401) {
        alert("Admin session expired. Please login again.");
      } else {
        alert(
          error.response?.data?.message || "Image upload failed"
        );
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="vehicle-upload-page">
      <div className="vehicle-upload-card">

        <div className="upload-header">
          <div>
            <span className="upload-eyebrow">
              AUTOVERSE INDIA / MEDIA CENTER
            </span>

            <h2>Vehicle Image Upload</h2>

            <p>
              Upload and manage premium vehicle photography.
            </p>
          </div>

          <div className="upload-header-icon">
            📸
          </div>
        </div>

        <div className="upload-content">

          <div className="upload-section">
            <label className="upload-label">
              Select Vehicle Image
            </label>

            <label className="upload-dropzone">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                disabled={loading}
              />

              <div className="upload-icon">☁️</div>

              <h3>
                {image ? "Image Selected" : "Choose an Image"}
              </h3>

              <p>
                Click to browse files from your device
              </p>

              <span className="upload-file-info">
                JPG, PNG, WEBP · Maximum 5 MB
              </span>

              {image && (
                <div className="selected-file">
                  ✓ {image.name}
                </div>
              )}
            </label>
          </div>

          <div className="preview-section">
            <label className="upload-label">
              Image Preview
            </label>

            <div className="image-preview-box">
              {preview ? (
                <img
                  src={preview}
                  alt="Vehicle Preview"
                />
              ) : (
                <div className="preview-placeholder">
                  <span>🚘</span>
                  <p>Preview will appear here</p>
                </div>
              )}
            </div>
          </div>

        </div>

        <div className="upload-form-fields">

          <div className="form-group">
            <label>Image Title</label>

            <input
              type="text"
              placeholder="Example: Front Exterior View"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Image Category</label>

            <select
              value={imageType}
              onChange={(e) => setImageType(e.target.value)}
              disabled={loading}
            >
              <option value="exterior">Exterior</option>
              <option value="interior">Interior</option>
              <option value="engine">Engine</option>
              <option value="other">Other</option>
            </select>
          </div>

        </div>

        <label className="primary-image-option">
          <input
            type="checkbox"
            checked={isPrimary}
            onChange={(e) => setIsPrimary(e.target.checked)}
            disabled={loading}
          />

          <span className="custom-checkbox"></span>

          <div>
            <strong>Set as Primary Image</strong>
            <p>Use this image as the main vehicle thumbnail.</p>
          </div>
        </label>

        {loading && (
          <div className="upload-progress">
            <div className="progress-heading">
              <span>Uploading Image</span>
              <span>{progress}%</span>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <button
          className="upload-submit-button"
          onClick={handleUpload}
          disabled={loading || !image || !vehicleId}
        >
          {loading ? "Uploading..." : "↑  Upload Vehicle Image"}
        </button>

        <p className="upload-security-note">
          🔒 Secure admin-only image upload powered by Cloudinary
        </p>

      </div>
    </section>
  );
};

export default VehicleImageUpload;