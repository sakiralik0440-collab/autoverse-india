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

const API_URL =
  "https://autoverse-india-api.onrender.com/api/vehicles";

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
// FALLBACK IMAGES
// ========================================

const fallbackImages = {
  car: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=900&auto=format&fit=crop",
  bike: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=900&auto=format&fit=crop",
  scooter: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=900&auto=format&fit=crop",
  ev: "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=900&auto=format&fit=crop"
};

// ========================================
// VEHICLE IMAGE MAP
// ========================================
// Add verified image URLs here.
// Exact model image gets priority over DB image.

const vehicleImageMap = {

  // ======================================
  // CARS
  // ======================================

  "swift":
    "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=900&auto=format&fit=crop",

  "baleno":
    "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=900&auto=format&fit=crop",

  "dzire":
    "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=900&auto=format&fit=crop",

  "fronx":
    "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=900&auto=format&fit=crop",

  "brezza":
    "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=900&auto=format&fit=crop",

  "wagon r":
    "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=900&auto=format&fit=crop",

  "punch":
    "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=900&auto=format&fit=crop",

  "nexon":
    "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=900&auto=format&fit=crop",

  "tiago":
    "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=900&auto=format&fit=crop",

  "altroz":
    "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=900&auto=format&fit=crop",

  "creta":
    "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=900&auto=format&fit=crop",

  "venue":
    "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=900&auto=format&fit=crop",

  "i20":
    "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=900&auto=format&fit=crop",

  "exter":
    "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=900&auto=format&fit=crop",

  "scorpio n":
    "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=900&auto=format&fit=crop",

  "thar roxx":
    "https://cdn-s3.autocarindia.com/legacy/cdni/ExtraImages/20240812014541_Mahindra_Thar_Roxx_white.jpg",

  "xuv 3xo":
    "https://imgd.aeplcdn.com/1600x900/n/cw/ec/175929/mahindra-xuv-3xo-left-front-three-quarter2.jpeg?isig=0&q=75",

  "ertiga":
    "https://cdn.cartoq.com/photos/maruti-suzuki-ertiga_exterior_front-view_abf4171e.webp",

  "grand vitara":
    "https://mc.bajajfinserv.in/media/catalog/product/g/r/grandvitaradeltasmarthybridnexablue_additional11_1.jpeg",

  "innova crysta":
    "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=900&auto=format&fit=crop",

  // ELECTRIC CARS

  "windsor ev":
    "https://img.gaadicdn.com/images/carexteriorimages/930x620/MG/Windsor-EV/12557/1746614801074/front-view-118.jpg",

  "comet ev":
    "https://allaboutevs.com/uploads/MG%20Comet%20EV%20under%2010%20lakh%20.webp",

  "nexon ev":
    "https://automobilehive.com/wp-content/uploads/2023/09/Tata-Nexon-EV-Price-In-Nepal-1-1024x759.jpg",

  "tiago ev":
    "https://img.gaadicdn.com/images/carexteriorimages/930x620/Tata/Tiago-EV/6279/1673512684922/front-view-118.jpg",

  "punch ev":
    "https://asset.autocarindia.com/static/models/colors/20260220_105920_c535f455.png",

  // ======================================
  // BIKES
  // ======================================

  "splendor plus":
    "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=900&auto=format&fit=crop",

  "hf deluxe":
    "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=900&auto=format&fit=crop",

  "shine 125":
    "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=900&auto=format&fit=crop",

  "sp 125":
    "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=900&auto=format&fit=crop",

  "pulsar 125":
    "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=900&auto=format&fit=crop",

  "pulsar ns200":
    "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=900&auto=format&fit=crop",

  "apache rtr 160 4v":
    "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=900&auto=format&fit=crop",

  "raider 125":
    "https://www.bikewale.com/tvs-bikes/raider-125/images/",

  "glamour x 125":
    "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=900&auto=format&fit=crop",

  "unicorn":
    "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=900&auto=format&fit=crop",

  "classic 350":
    "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=900&auto=format&fit=crop",

  "hunter 350":
    "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=900&auto=format&fit=crop",

  "meteor 350":
    "https://www.royalenfield.com/in/en/motorcycles/meteor/",

  "r15 v4":
    "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=900&auto=format&fit=crop",

  "mt-15 v2":
    "https://www.yamaha-motor-india.com/theme/v4/images/webp_images/mt_series/mt15v2/color/color_04.webp",

  // ======================================
  // SCOOTERS
  // ======================================

  "activa 6g":
    "https://www.bikewale.com/honda-bikes/activa-6g/images/",

  "activa 125":
    "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=900&auto=format&fit=crop",

  "jupiter 110":
    "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=900&auto=format&fit=crop",

  "jupiter 125":
    "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=900&auto=format&fit=crop",

  "access 125":
    "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=900&auto=format&fit=crop",

  "burgman street":
    "https://www.suzukimotorcycle.co.in/product-details/avenis",

  "avenis":
    "https://www.suzukimotorcycle.co.in/product-details/avenis",

  "ntorq 125":
    "https://www.bikewale.com/tvs-bikes/ntorq-125/images/",

  "rizta":
    "https://www.atherenergy.com/rizta",

  "iqube":
    "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=900&auto=format&fit=crop"
};

// ========================================
// NORMALIZE TEXT
// ========================================

function normalize(value = "") {
  return String(value).toLowerCase().trim();
}

// ========================================
// GET VEHICLE CATEGORY
// ========================================

function getFallbackCategory(vehicle, category) {
  const fuel = normalize(vehicle.fuelType);
  const model = normalize(vehicle.model);

  if (
    category === "ev" ||
    fuel.includes("electric") ||
    model.includes("ev") ||
    model.includes("iqube") ||
    model.includes("rizta")
  ) {
    return "ev";
  }

  return category;
}

// ========================================
// GET VEHICLE IMAGE
// ========================================

function getVehicleImage(vehicle, category) {
  const model = normalize(vehicle.model);

  const brandModel = normalize(
    `${vehicle.brand?.name || ""} ${vehicle.model || ""}`
  );

  // First priority: Exact model mapping
  if (vehicleImageMap[brandModel]) {
    return vehicleImageMap[brandModel];
  }

  if (vehicleImageMap[model]) {
    return vehicleImageMap[model];
  }

  // Second priority: Database image
  const databaseImages = vehicle.images || [];

  if (Array.isArray(databaseImages) && databaseImages.length > 0) {
    const primaryImage =
      databaseImages.find((image) => image.isPrimary) ||
      databaseImages[0];

    if (primaryImage?.imageUrl) {
      return primaryImage.imageUrl;
    }
  }

  // Third priority: Fallback
  const fallbackCategory = getFallbackCategory(vehicle, category);

  return fallbackImages[fallbackCategory] || fallbackImages.car;
}

// ========================================
// EXTRACT VEHICLES FROM API RESPONSE
// ========================================

function extractVehicles(result) {
  if (Array.isArray(result)) {
    return result;
  }

  if (Array.isArray(result?.data)) {
    return result.data;
  }

  if (Array.isArray(result?.data?.vehicles)) {
    return result.data.vehicles;
  }

  if (Array.isArray(result?.data?.data)) {
    return result.data.data;
  }

  if (Array.isArray(result?.vehicles)) {
    return result.vehicles;
  }

  return [];
}

// ========================================
// CHECK ELECTRIC VEHICLE
// ========================================

function isElectricVehicle(vehicle) {
  const fuel = normalize(vehicle.fuelType);
  const model = normalize(vehicle.model);
  const brand = normalize(vehicle.brand?.name);

  return (
    fuel.includes("electric") ||
    model.includes("ev") ||
    model.includes("iqube") ||
    model.includes("rizta") ||
    (brand === "ather" && model.includes("rizta"))
  );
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
  // FETCH ALL VEHICLES
  // ========================================

  useEffect(() => {
    let cancelled = false;

    const fetchVehicles = async () => {
      try {
        setLoading(true);
        setError("");

        let allVehicles = [];
        let page = 1;
        let totalPages = null;

        while (page <= 20) {
          const response = await axios.get(API_URL, {
            params: {
              ...(category !== "ev" ? { category } : {}),
              page
            }
          });

          const result = response.data;
          const pageVehicles = extractVehicles(result);

          if (!pageVehicles.length) {
            break;
          }

          allVehicles = [...allVehicles, ...pageVehicles];

          const pagination =
            result?.pagination ||
            result?.data?.pagination ||
            result?.meta ||
            {};

          totalPages =
            pagination.totalPages ||
            pagination.total_pages ||
            result?.totalPages ||
            result?.total_pages ||
            null;

          if (totalPages) {
            if (page >= Number(totalPages)) {
              break;
            }
          } else if (pageVehicles.length < 10) {
            break;
          }

          page++;
        }

        if (cancelled) return;

        // Filter electric vehicles
        if (category === "ev") {
          allVehicles = allVehicles.filter(isElectricVehicle);
        }

        // Remove duplicate IDs
        const uniqueVehicles = Array.from(
          new Map(
            allVehicles.map((vehicle) => [
              vehicle.id,
              vehicle
            ])
          ).values()
        );

        setVehicles(uniqueVehicles);

      } catch (err) {
        console.error("Vehicle Fetch Error:", err);

        if (!cancelled) {
          setError(
            "Unable to load vehicles. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchVehicles();

    return () => {
      cancelled = true;
    };
  }, [category]);

  // ========================================
  // BRAND FILTER
  // ========================================

  const brands = useMemo(() => {
    return [
      ...new Set(
        vehicles
          .map((vehicle) => vehicle.brand?.name)
          .filter(Boolean)
      )
    ].sort();
  }, [vehicles]);

  // ========================================
  // FUEL TYPES
  // ========================================

  const fuelTypes = useMemo(() => {
    return [
      ...new Set(
        vehicles
          .map((vehicle) => vehicle.fuelType)
          .filter(Boolean)
      )
    ].sort();
  }, [vehicles]);

  // ========================================
  // TRANSMISSIONS
  // ========================================

  const transmissions = useMemo(() => {
    return [
      ...new Set(
        vehicles
          .map((vehicle) => vehicle.transmission)
          .filter(Boolean)
      )
    ].sort();
  }, [vehicles]);

  // ========================================
  // FILTER AND SORT
  // ========================================

  const filteredVehicles = useMemo(() => {
    let result = vehicles.filter((vehicle) => {
      const vehicleName = normalize(
        `${vehicle.brand?.name || ""} ${vehicle.model || ""}`
      );

      const matchesSearch =
        vehicleName.includes(normalize(search));

      const matchesBrand =
        !brand || vehicle.brand?.name === brand;

      const matchesFuel =
        !fuelType ||
        normalize(vehicle.fuelType) === normalize(fuelType);

      const matchesTransmission =
        !transmission ||
        normalize(vehicle.transmission) === normalize(transmission);

      const price = Number(vehicle.price || 0);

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
        (a, b) =>
          (a.model || "").localeCompare(b.model || "")
      );
    } else if (sort === "year") {
      result.sort(
        (a, b) =>
          Number(b.launchYear || 0) -
          Number(a.launchYear || 0)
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

                {fuelTypes.map((item) => (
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
                onChange={(e) => setTransmission(e.target.value)}
              >
                <option value="">All Transmissions</option>

                {transmissions.map((item) => (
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
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="name">Model Name</option>
                <option value="year">Latest Launch Year</option>
              </select>
            </label>

            <label>
              Minimum Price (₹)

              <input
                type="number"
                min="0"
                placeholder="Minimum price"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
            </label>

            <label>
              Maximum Price (₹)

              <input
                type="number"
                min="0"
                placeholder="Maximum price"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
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

          <div className="category-vehicle-grid">

            {filteredVehicles.map((vehicle) => {
              const imageUrl =
                getVehicleImage(vehicle, category);

              const fallbackCategory =
                getFallbackCategory(vehicle, category);

              const fallbackImage =
                fallbackImages[fallbackCategory] ||
                fallbackImages.car;

              return (
                <div
                  className="category-vehicle-card"
                  key={vehicle.id}
                >

                  <div className="category-vehicle-placeholder">
                    <img
                      src={imageUrl}
                      alt={`${vehicle.brand?.name || ""} ${vehicle.model || ""}`}
                      loading="lazy"
                      onError={(event) => {
                        const img = event.currentTarget;

                        if (
                          img.dataset.fallbackAttempted !== "true"
                        ) {
                          img.dataset.fallbackAttempted = "true";
                          img.src = fallbackImage;
                        } else {
                          img.style.display = "none";
                        }
                      }}
                    />
                  </div>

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
                      {Number(vehicle.price || 0).toLocaleString(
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