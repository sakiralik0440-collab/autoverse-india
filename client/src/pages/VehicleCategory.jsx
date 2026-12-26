import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  ArrowUpRight,
  SlidersHorizontal,
  X
} from "lucide-react";
import axios from "axios";

import "./VehicleCategory.css";

// ========================================
// CATEGORY INFORMATION
// ========================================

const categoryInfo = {
  bike: {
    title: "Explore Motorcycles",
    subtitle: "Discover motorcycles from India's leading brands.",
    description:
      "Explore specifications, prices, images and complete histories of motorcycles."
  },

  car: {
    title: "Explore Cars",
    subtitle: "Find your perfect car.",
    description:
      "Discover hatchbacks, sedans, SUVs and luxury cars."
  },

  scooter: {
    title: "Explore Scooters",
    subtitle: "Find scooters for every journey.",
    description:
      "Explore petrol and electric scooters available in India."
  },

  ev: {
    title: "Explore Electric Vehicles",
    subtitle: "Discover the future of mobility.",
    description:
      "Explore electric cars, bikes and scooters."
  }
};

// ========================================
// FALLBACK VEHICLE IMAGES
// ========================================

const fallbackImages = {
  car:
    "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=900&auto=format&fit=crop",

  bike:
    "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=900&auto=format&fit=crop",

  scooter:
    "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=900&auto=format&fit=crop",

  ev:
    "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=900&auto=format&fit=crop"
};

// Specific vehicle image mapping.
// Add verified model-specific image URLs here when available.

const vehicleImageMap = {
  "tata nexon":
    "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=900&auto=format&fit=crop",

  "tata nexon ev":
    "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=900&auto=format&fit=crop",

  "thar roxx":
    "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=900&auto=format&fit=crop",

  "innova crysta":
    "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=900&auto=format&fit=crop",

  "maruti swift":
    "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=900&auto=format&fit=crop",

  "grand vitara":
    "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=900&auto=format&fit=crop",

  "windsor ev":
    "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=900&auto=format&fit=crop",

  "comet ev":
    "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=900&auto=format&fit=crop",

  "tiago ev":
    "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=900&auto=format&fit=crop",

  "punch ev":
    "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=900&auto=format&fit=crop",

  "hero splendor plus":
    "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=900&auto=format&fit=crop",

  "bajaj pulsar":
    "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=900&auto=format&fit=crop",

  "classic 350":
    "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=900&auto=format&fit=crop",

  "tvs apache":
    "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=900&auto=format&fit=crop",

  "honda activa":
    "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=900&auto=format&fit=crop",

  "tvs jupiter":
    "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=900&auto=format&fit=crop",

  "ather 450x":
    "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=900&auto=format&fit=crop",

  "tvs iqube":
    "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=900&auto=format&fit=crop"
};

// ========================================
// GET VEHICLE IMAGE
// ========================================

function getVehicleImage(vehicle, category) {
  // First preference: Database image
  const databaseImages = vehicle.images || [];

  if (Array.isArray(databaseImages) && databaseImages.length > 0) {
    const primaryImage =
      databaseImages.find((image) => image.isPrimary) ||
      databaseImages[0];

    if (primaryImage?.imageUrl) {
      return primaryImage.imageUrl;
    }
  }

  // Second preference: Model-specific frontend image
  const modelName = `${vehicle.brand?.name || ""} ${vehicle.model || ""}`
    .toLowerCase()
    .trim();

  const model = (vehicle.model || "").toLowerCase().trim();

  if (vehicleImageMap[modelName]) {
    return vehicleImageMap[modelName];
  }

  if (vehicleImageMap[model]) {
    return vehicleImageMap[model];
  }

  // Third preference: Category fallback
  const imageCategory =
    category === "ev" ? "ev" : category;

  return fallbackImages[imageCategory] || fallbackImages.car;
}

// ========================================
// MAIN COMPONENT
// ========================================

function VehicleCategory({ category }) {
  const [vehicles, setVehicles] = useState([]);

  const [search, setSearch] = useState("");
  const [brand, setBrand] = useState("");
  const [fuelType, setFuelType] = useState("");
  const [transmission, setTransmission] = useState("");

  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const [sort, setSort] = useState("default");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const data = categoryInfo[category];

  // ========================================
  // FETCH VEHICLES
  // ========================================

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          "https://autoverse-india-api.onrender.com/api/vehicles",
          {
            params: { category }
          }
        );

        const result = response.data;

        const vehicleList = Array.isArray(result)
          ? result
          : result.data?.vehicles || result.data || [];

        setVehicles(
          Array.isArray(vehicleList) ? vehicleList : []
        );

      } catch (err) {
        console.error("Vehicle Fetch Error:", err);

        setError(
          "Unable to load vehicles. Please try again."
        );

      } finally {
        setLoading(false);
      }
    };

    fetchVehicles();
  }, [category]);

  // ========================================
  // BRAND FILTER
  // ========================================

  const brands = useMemo(
    () =>
      [
        ...new Set(
          vehicles
            .map((vehicle) => vehicle.brand?.name)
            .filter(Boolean)
        )
      ].sort(),
    [vehicles]
  );

  // ========================================
  // FILTER AND SORT VEHICLES
  // ========================================

  const filteredVehicles = useMemo(() => {
    let result = vehicles.filter((vehicle) => {
      const vehicleName =
        `${vehicle.brand?.name || ""} ${vehicle.model || ""}`
          .toLowerCase();

      const matchesSearch = vehicleName.includes(
        search.toLowerCase()
      );

      const matchesBrand =
        !brand || vehicle.brand?.name === brand;

      const matchesFuel =
        !fuelType ||
        vehicle.fuelType?.toLowerCase() ===
          fuelType.toLowerCase();

      const matchesTransmission =
        !transmission ||
        vehicle.transmission?.toLowerCase() ===
          transmission.toLowerCase();

      const price = Number(vehicle.price);

      const matchesMin =
        minPrice === "" || price >= Number(minPrice);

      const matchesMax =
        maxPrice === "" || price <= Number(maxPrice);

      return (
        matchesSearch &&
        matchesBrand &&
        matchesFuel &&
        matchesTransmission &&
        matchesMin &&
        matchesMax
      );
    });

    if (sort === "price-low") {
      result.sort(
        (a, b) => Number(a.price) - Number(b.price)
      );

    } else if (sort === "price-high") {
      result.sort(
        (a, b) => Number(b.price) - Number(a.price)
      );

    } else if (sort === "name") {
      result.sort(
        (a, b) => a.model.localeCompare(b.model)
      );

    } else if (sort === "year") {
      result.sort(
        (a, b) =>
          (b.launchYear || 0) - (a.launchYear || 0)
      );
    }

    return result;

  }, [
    vehicles,
    search,
    brand,
    fuelType,
    transmission,
    minPrice,
    maxPrice,
    sort
  ]);

  // ========================================
  // CLEAR FILTERS
  // ========================================

  const clearFilters = () => {
    setSearch("");
    setBrand("");
    setFuelType("");
    setTransmission("");
    setMinPrice("");
    setMaxPrice("");
    setSort("default");
  };

  // ========================================
  // INVALID CATEGORY
  // ========================================

  if (!data) {
    return (
      <div className="category-page">
        <h2>Category not found</h2>
      </div>
    );
  }

  // ========================================
  // RENDER
  // ========================================

  return (
    <main className="category-page">

      {/* HERO SECTION */}

      <div className="category-hero">

        <span className="section-label">
          AUTOVERSE INDIA COLLECTION
        </span>

        <h1>{data.title}</h1>

        <p>{data.subtitle}</p>

        <div className="category-search">

          <Search size={20} />

          <input
            type="text"
            placeholder="Search brand or vehicle model..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {search && (
            <button
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <X size={18} />
            </button>
          )}

        </div>

      </div>

      {/* VEHICLE RESULTS */}

      <section className="category-results">

        <div className="category-results-heading">

          <div>
            <h2>Explore Vehicles</h2>
            <p>{data.description}</p>
          </div>

          <span>
            {filteredVehicles.length} Vehicles Found
          </span>

        </div>

        {/* FILTER PANEL */}

        <div className="vehicle-filter-panel">

          <div className="filter-panel-heading">

            <h3>
              <SlidersHorizontal size={18} />
              Advanced Filters
            </h3>

            <button onClick={clearFilters}>
              Clear All <X size={15} />
            </button>

          </div>

          <div className="vehicle-filter-grid">

            <label>
              Brand

              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
              >
                <option value="">All Brands</option>

                {brands.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Fuel Type

              <select
                value={fuelType}
                onChange={(e) => setFuelType(e.target.value)}
              >
                <option value="">All Fuel Types</option>

                {[
                  ...new Set(
                    vehicles
                      .map((v) => v.fuelType)
                      .filter(Boolean)
                  )
                ].map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Transmission

              <select
                value={transmission}
                onChange={(e) =>
                  setTransmission(e.target.value)
                }
              >
                <option value="">All Transmissions</option>

                {[
                  ...new Set(
                    vehicles
                      .map((v) => v.transmission)
                      .filter(Boolean)
                  )
                ].map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Sort By

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="default">Default</option>
                <option value="price-low">
                  Price: Low to High
                </option>
                <option value="price-high">
                  Price: High to Low
                </option>
                <option value="name">Model Name</option>
                <option value="year">
                  Latest Launch Year
                </option>
              </select>
            </label>

            <label>
              Minimum Price (₹)

              <input
                type="number"
                min="0"
                placeholder="Minimum price"
                value={minPrice}
                onChange={(e) =>
                  setMinPrice(e.target.value)
                }
              />
            </label>

            <label>
              Maximum Price (₹)

              <input
                type="number"
                min="0"
                placeholder="Maximum price"
                value={maxPrice}
                onChange={(e) =>
                  setMaxPrice(e.target.value)
                }
              />
            </label>

          </div>
        </div>

        {/* LOADING */}

        {loading ? (

          <div className="category-status">
            Loading vehicles...
          </div>

        ) : error ? (

          <div className="category-status category-error">
            {error}
          </div>

        ) : filteredVehicles.length > 0 ? (

          /* VEHICLE CARDS */

          <div className="category-vehicle-grid">

            {filteredVehicles.map((vehicle) => {

              const imageUrl = getVehicleImage(
                vehicle,
                category
              );

              return (

                <div
                  className="category-vehicle-card"
                  key={vehicle.id}
                >

                  {/* VEHICLE IMAGE */}

                  <div className="category-vehicle-placeholder">

                    <img
                      src={imageUrl}
                      alt={`${vehicle.brand?.name || ""} ${vehicle.model}`}
                      loading="lazy"
                      onError={(event) => {

                        const fallback =
                          fallbackImages[
                            category === "ev" ? "ev" : category
                          ] || fallbackImages.car;

                        if (
                          event.currentTarget.src !== fallback
                        ) {
                          event.currentTarget.src = fallback;
                        } else {
                          event.currentTarget.style.display =
                            "none";
                        }

                      }}
                    />

                  </div>

                  {/* VEHICLE INFORMATION */}

                  <div className="category-vehicle-info">

                    <span className="vehicle-brand-name">
                      {vehicle.brand?.name || "Unknown Brand"}
                    </span>

                    <h3>{vehicle.model}</h3>

                    <div className="vehicle-card-details">

                      <span>
                        {vehicle.fuelType || "N/A"}
                      </span>

                      <span>
                        {vehicle.transmission || "N/A"}
                      </span>

                    </div>

                    <h4>
                      ₹
                      {Number(vehicle.price).toLocaleString(
                        "en-IN"
                      )}
                    </h4>

                    <Link to={`/vehicle/${vehicle.id}`}>
                      Explore Details
                      <ArrowUpRight size={17} />
                    </Link>

                  </div>

                </div>

              );

            })}

          </div>

        ) : (

          <div className="category-status">

            <h3>No Matching Vehicles Found</h3>

            <p>
              Try changing your search or filters.
            </p>

            <button onClick={clearFilters}>
              Clear Filters
            </button>

          </div>

        )}

      </section>

    </main>
  );
}

export default VehicleCategory;