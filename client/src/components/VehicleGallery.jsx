import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import {
  ChevronLeft,
  ChevronRight,
  X,
  Image as ImageIcon,
  Rotate3D,
  Maximize2
} from "lucide-react";

import "./VehicleGallery.css";

const API_URL = (import.meta.env.VITE_API_URL || "https://autoverse-india-api.onrender.com")
  .replace(/\/api\/?$/, "");

const categories = [
  { label: "All Images", value: "all" },
  { label: "Exterior", value: "exterior" },
  { label: "Interior", value: "interior" },
  { label: "Engine", value: "engine" },
  { label: "Other", value: "other" }
];

// Supports viewAngle values such as 360-01, 360-02 ... 360-24
const get360FrameNumber = (viewAngle) => {
  const match = String(viewAngle || "").match(
    /^(?:360|frame)[-_ ]?(\d{1,2})$/i
  );

  return match ? Number(match[1]) : null;
};

const VehicleGallery = ({ vehicleId }) => {
  const [images, setImages] = useState([]);
  const [brokenImages, setBrokenImages] = useState([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [activeView, setActiveView] = useState("gallery");
  const [frameIndex, setFrameIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const dragRef = useRef({
    active: false,
    lastX: 0,
    accumulated: 0
  });

  // FETCH IMAGES
  useEffect(() => {
    let cancelled = false;

    const fetchImages = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `${API_URL}/api/images/${vehicleId}`
        );

        const result = response.data;

        const imageList = Array.isArray(result)
          ? result
          : result?.data?.images ||
            result?.data ||
            result?.images ||
            [];

        if (!Array.isArray(imageList)) {
          throw new Error("Invalid gallery response");
        }

        const sortedImages = [...imageList].sort((a, b) => {
          return (
            (a.sortOrder ?? 0) - (b.sortOrder ?? 0) ||
            a.id - b.id
          );
        });

        if (!cancelled) {
          setImages(sortedImages);
          setBrokenImages([]);
        }

      } catch (err) {
        console.error("Gallery Error:", err);

        if (!cancelled) {
          setError("Unable to load vehicle gallery.");
        }

      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    if (vehicleId) {
      fetchImages();
    }

    return () => {
      cancelled = true;
    };
  }, [vehicleId]);

  // HIDE BROKEN IMAGES
  const visibleImages = useMemo(() => {
    return images.filter(
      (image) => !brokenImages.includes(image.id)
    );
  }, [images, brokenImages]);

  // PRIMARY IMAGE
  const primaryImage = useMemo(() => {
    return (
      visibleImages.find((image) => image.isPrimary) ||
      visibleImages[0] ||
      null
    );
  }, [visibleImages]);

  // CATEGORY FILTER
  const filteredImages = useMemo(() => {
    if (activeCategory === "all") {
      return visibleImages;
    }

    return visibleImages.filter(
      (image) =>
        image.imageType?.toLowerCase() === activeCategory
    );
  }, [visibleImages, activeCategory]);

  // 360 DEGREE FRAMES
  const frames360 = useMemo(() => {
    return visibleImages
      .map((image) => ({
        ...image,
        frameNumber: get360FrameNumber(image.viewAngle)
      }))
      .filter((image) => image.frameNumber !== null)
      .sort((a, b) => a.frameNumber - b.frameNumber);
  }, [visibleImages]);

  const has360View = frames360.length >= 24;

  const selectedImage =
    selectedIndex !== null
      ? filteredImages[selectedIndex]
      : null;

  // IMAGE ERROR HANDLING
  const handleImageError = (imageId) => {
    setBrokenImages((current) =>
      current.includes(imageId)
        ? current
        : [...current, imageId]
    );
  };

  // CATEGORY CHANGE
  const changeCategory = (category) => {
    setActiveCategory(category);
    setSelectedIndex(null);
  };

  // LIGHTBOX NAVIGATION
  const showPrevious = () => {
    setSelectedIndex((current) =>
      current === 0
        ? filteredImages.length - 1
        : current - 1
    );
  };

  const showNext = () => {
    setSelectedIndex((current) =>
      current === filteredImages.length - 1
        ? 0
        : current + 1
    );
  };

  const closeLightbox = () => {
    setSelectedIndex(null);
  };

  // KEYBOARD NAVIGATION
  useEffect(() => {
    if (!selectedImage) return;

    const handleKeyDown = (event) => {
      if (event.key === "ArrowRight" && filteredImages.length > 1) {
        showNext();
      }

      if (event.key === "ArrowLeft" && filteredImages.length > 1) {
        showPrevious();
      }

      if (event.key === "Escape") {
        closeLightbox();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedImage, filteredImages.length]);

  // 360 VIEW NAVIGATION
  const changeFrame = (direction) => {
    setFrameIndex((current) => {
      return (
        current + direction + frames360.length
      ) % frames360.length;
    });
  };

  // DRAG TO ROTATE
  const handlePointerDown = (event) => {
    if (!has360View) return;

    dragRef.current = {
      active: true,
      lastX: event.clientX,
      accumulated: 0
    };

    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event) => {
    if (!dragRef.current.active) return;

    const delta = event.clientX - dragRef.current.lastX;

    dragRef.current.lastX = event.clientX;
    dragRef.current.accumulated += delta;

    if (Math.abs(dragRef.current.accumulated) >= 8) {
      const direction =
        dragRef.current.accumulated < 0 ? 1 : -1;

      changeFrame(direction);
      dragRef.current.accumulated = 0;
    }
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  // LOADING
  if (loading) {
    return (
      <div className="gallery-message">
        Loading Vehicle Gallery...
      </div>
    );
  }

  // ERROR
  if (error) {
    return (
      <div className="gallery-message gallery-error">
        {error}
      </div>
    );
  }

  return (
    <section className="vehicle-gallery">

      {/* HEADER */}

      <div className="gallery-heading">
        <div>
          <span>EXPLORE THE VEHICLE</span>
          <h2>Photo Gallery</h2>
          <p>
            Explore every detail through our vehicle photography.
          </p>
        </div>

        <div className="gallery-count">
          {visibleImages.length} Photos
        </div>
      </div>

      {/* FEATURED IMAGE */}

      {primaryImage && (
        <div className="gallery-featured">

          <div className="gallery-featured-image">

            <img
              src={primaryImage.imageUrl}
              alt={primaryImage.title || "Vehicle"}
              onError={() => handleImageError(primaryImage.id)}
            />

            <span className="gallery-featured-badge">
              ★ PRIMARY IMAGE
            </span>

            <button
              type="button"
              className="gallery-featured-expand"
              onClick={() => {
                const index = filteredImages.findIndex(
                  (image) => image.id === primaryImage.id
                );

                if (index !== -1) {
                  setSelectedIndex(index);
                } else {
                  setActiveCategory("all");
                  setSelectedIndex(
                    visibleImages.findIndex(
                      (image) => image.id === primaryImage.id
                    )
                  );
                }
              }}
              aria-label="View featured image"
            >
              <Maximize2 size={19} />
            </button>

          </div>

          <div className="gallery-featured-info">
            <span>FEATURED VEHICLE IMAGE</span>

            <h3>
              {primaryImage.title || "Main Vehicle Image"}
            </h3>

            <p>
              {primaryImage.imageType || "Vehicle"}
            </p>

            <div className="gallery-featured-meta">
              <span>AutoVerse India</span>
              <span>Vehicle Photography</span>
            </div>
          </div>

        </div>
      )}

      {/* VIEW SWITCHER */}

      <div className="gallery-view-switcher">

        <button
          type="button"
          className={activeView === "gallery" ? "active" : ""}
          onClick={() => setActiveView("gallery")}
        >
          <ImageIcon size={17} />
          Photo Gallery
        </button>

        <button
          type="button"
          className={activeView === "360" ? "active" : ""}
          disabled={!has360View}
          onClick={() => {
            setActiveView("360");
            setFrameIndex(0);
          }}
          title={
            has360View
              ? "Explore 360 degree view"
              : "24 sequential 360 degree images required"
          }
        >
          <Rotate3D size={17} />
          360° View
          {!has360View && <span className="coming-soon">Soon</span>}
        </button>

      </div>

      {/* 360 VIEWER */}

      {activeView === "360" && has360View && (
        <div className="gallery-360-viewer">

          <div
            className="gallery-360-image"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onLostPointerCapture={handlePointerUp}
          >

            <img
              src={frames360[frameIndex]?.imageUrl}
              alt="Vehicle 360 degree view"
              draggable="false"
              onError={() => {
                const failedId = frames360[frameIndex]?.id;
                if (failedId) handleImageError(failedId);
              }}
            />

            <span className="gallery-360-badge">
              <Rotate3D size={16} />
              360° INTERACTIVE VIEW
            </span>

            <div className="gallery-360-instruction">
              Drag left or right to rotate
            </div>

          </div>

          <div className="gallery-360-controls">

            <button
              type="button"
              onClick={() => changeFrame(-1)}
              aria-label="Rotate left"
            >
              <ChevronLeft />
            </button>

            <input
              type="range"
              min="0"
              max={frames360.length - 1}
              value={frameIndex}
              onChange={(event) =>
                setFrameIndex(Number(event.target.value))
              }
              aria-label="360 degree rotation"
            />

            <button
              type="button"
              onClick={() => changeFrame(1)}
              aria-label="Rotate right"
            >
              <ChevronRight />
            </button>

          </div>

          <p className="gallery-360-counter">
            Frame {frameIndex + 1} / {frames360.length}
          </p>

        </div>
      )}

      {/* NORMAL GALLERY */}

      {activeView === "gallery" && (
        <>

          <div className="gallery-filters">

            {categories.map((category) => (
              <button
                key={category.value}
                type="button"
                className={
                  activeCategory === category.value ? "active" : ""
                }
                onClick={() => changeCategory(category.value)}
              >
                {category.label}
              </button>
            ))}

          </div>

          {filteredImages.length === 0 ? (
            <div className="gallery-empty">
              <ImageIcon size={42} />

              <h3>No Images Available</h3>

              <p>
                Vehicle photos will appear here when available.
              </p>
            </div>
          ) : (

            <div className="gallery-grid">

              {filteredImages.map((image, index) => (
                <button
                  type="button"
                  className="gallery-item"
                  key={image.id}
                  onClick={() => setSelectedIndex(index)}
                  aria-label={`View ${image.title || "vehicle image"}`}
                >

                  <img
                    src={image.imageUrl}
                    alt={image.title || "Vehicle"}
                    loading="lazy"
                    onError={() => handleImageError(image.id)}
                  />

                  {image.isPrimary && (
                    <span className="primary-badge">
                      MAIN IMAGE
                    </span>
                  )}

                  <div className="gallery-item-info">
                    <h3>
                      {image.title || "Vehicle Image"}
                    </h3>

                    <span>
                      {image.imageType || "Other"}
                    </span>
                  </div>

                </button>
              ))}

            </div>
          )}

        </>
      )}

      {/* FULL SCREEN LIGHTBOX */}

      {selectedImage && (
        <div
          className="gallery-lightbox"
          onClick={closeLightbox}
        >

          <button
            type="button"
            className="lightbox-close"
            onClick={closeLightbox}
            aria-label="Close gallery"
          >
            <X size={25} />
          </button>

          {filteredImages.length > 1 && (
            <>

              <button
                type="button"
                className="lightbox-nav lightbox-prev"
                onClick={(event) => {
                  event.stopPropagation();
                  showPrevious();
                }}
                aria-label="Previous image"
              >
                <ChevronLeft size={32} />
              </button>

              <button
                type="button"
                className="lightbox-nav lightbox-next"
                onClick={(event) => {
                  event.stopPropagation();
                  showNext();
                }}
                aria-label="Next image"
              >
                <ChevronRight size={32} />
              </button>

            </>
          )}

          <div
            className="lightbox-content"
            onClick={(event) => event.stopPropagation()}
          >

            <img
              src={selectedImage.imageUrl}
              alt={selectedImage.title || "Vehicle"}
              onError={() => handleImageError(selectedImage.id)}
            />

            <div className="lightbox-caption">

              <p>
                {selectedImage.title || "Vehicle Image"}
              </p>

              <span>
                {selectedIndex + 1} of {filteredImages.length}
              </span>

            </div>

          </div>

        </div>
      )}

    </section>
  );
};

export default VehicleGallery;