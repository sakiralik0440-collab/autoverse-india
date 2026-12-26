import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  Fuel,
  Gauge,
  Settings,
  IndianRupee,
  X,
  Bike,
  Car,
  Zap,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const API_URL = "https://autoverse-india-api.onrender.com/api/vehicles";

// All 50 unique vehicle model image paths.
// Splendor Plus has three database records, so they share one image.
const vehicleImageMap = {
  // CARS
  "swift": "/images/vehicles/cars/swift.jpg",
  "baleno": "/images/vehicles/cars/baleno.jpg",
  "dzire": "/images/vehicles/cars/dzire.jpg",
  "fronx": "/images/vehicles/cars/fronx.jpg",
  "brezza": "/images/vehicles/cars/brezza.jpg",
  "wagon r": "/images/vehicles/cars/wagon-r.jpg",
  "punch": "/images/vehicles/cars/punch.jpg",
  "nexon": "/images/vehicles/cars/nexon.jpg",
  "tiago": "/images/vehicles/cars/tiago.jpg",
  "altroz": "/images/vehicles/cars/altroz.jpg",
  "creta": "/images/vehicles/cars/creta.jpg",
  "venue": "/images/vehicles/cars/venue.jpg",
  "i20": "/images/vehicles/cars/i20.jpg",
  "exter": "/images/vehicles/cars/exter.jpg",
  "scorpio n": "/images/vehicles/cars/scorpio-n.jpg",
  "thar roxx": "/images/vehicles/cars/thar-roxx.jpg",
  "xuv 3xo": "/images/vehicles/cars/xuv-3xo.jpg",
  "ertiga": "/images/vehicles/cars/ertiga.jpg",
  "grand vitara": "/images/vehicles/cars/grand-vitara.jpg",
  "innova crysta": "/images/vehicles/cars/innova-crysta.jpg",
  "nexon ev": "/images/vehicles/cars/nexon-ev.jpg",
  "punch ev": "/images/vehicles/cars/punch-ev.jpg",
  "tiago ev": "/images/vehicles/cars/tiago-ev.jpg",
  "comet ev": "/images/vehicles/cars/comet-ev.jpg",
  "windsor ev": "/images/vehicles/cars/windsor-ev.jpg",

  // BIKES
  "splendor plus": "/images/vehicles/bikes/splendor-plus.jpg",
  "hf deluxe": "/images/vehicles/bikes/hf-deluxe.jpg",
  "shine 125": "/images/vehicles/bikes/shine-125.jpg",
  "sp 125": "/images/vehicles/bikes/sp-125.jpg",
  "pulsar 125": "/images/vehicles/bikes/pulsar-125.jpg",
  "pulsar ns200": "/images/vehicles/bikes/pulsar-ns200.jpg",
  "apache rtr 160 4v": "/images/vehicles/bikes/apache-rtr-160-4v.jpg",
  "raider 125": "/images/vehicles/bikes/raider-125.jpg",
  "glamour x 125": "/images/vehicles/bikes/glamour-x-125.jpg",
  "unicorn": "/images/vehicles/bikes/unicorn.jpg",
  "classic 350": "/images/vehicles/bikes/classic-350.jpg",
  "hunter 350": "/images/vehicles/bikes/hunter-350.jpg",
  "meteor 350": "/images/vehicles/bikes/meteor-350.jpg",
  "r15 v4": "/images/vehicles/bikes/r15-v4.jpg",
  "mt-15 v2": "/images/vehicles/bikes/mt-15-v2.jpg",

  // SCOOTERS
  "activa 6g": "/images/vehicles/scooters/activa-6g.jpg",
  "activa 125": "/images/vehicles/scooters/activa-125.jpg",
  "jupiter 110": "/images/vehicles/scooters/jupiter-110.jpg",
  "jupiter 125": "/images/vehicles/scooters/jupiter-125.jpg",
  "access 125": "/images/vehicles/scooters/access-125.jpg",
  "burgman street": "/images/vehicles/scooters/burgman-street.jpg",
  "ntorq 125": "/images/vehicles/scooters/ntorq-125.jpg",
  "avenis": "/images/vehicles/scooters/avenis.jpg",
  "rizta": "/images/vehicles/scooters/rizta.jpg",
  "iqube": "/images/vehicles/scooters/iqube.jpg",
};

const fallbackSvg = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
  <rect width="800" height="500" fill="#182333"/>
  <text x="400" y="230" text-anchor="middle" font-size="95" fill="#64748b">🚘</text>
  <text x="400" y="310" text-anchor="middle" font-family="Arial" font-size="28" fill="#cbd5e1">AutoVerse India</text>
</svg>
`)}`;

const categoryInfo = {
  car: {
    title: "Explore Cars",
    subtitle: "Find your perfect car",
    icon: Car,
  },
  bike: {
    title: "Explore Bikes",
    subtitle: "Discover your next ride",
    icon: Bike,
  },
  scooter: {
    title: "Explore Scooters",
    subtitle: "Find your perfect scooter",
    icon: Bike,
  },
  ev: {
    title: "Electric Vehicles",
    subtitle: "Explore the future of mobility",
    icon: Zap,
  },
};

const normalize = (value) =>
  String(value || "").trim().toLowerCase();

const getBrandName = (vehicle) => {
  if (typeof vehicle?.brand === "string") return vehicle.brand;
  return vehicle?.brand?.name || vehicle?.brandName || "Unknown";
};

const getVehicleImage = (vehicle) => {
  const model = normalize(vehicle?.model);
  const localImage = vehicleImageMap[model];

  const databaseImage =
    vehicle?.images?.find((img) => img?.isPrimary)?.imageUrl ||
    vehicle?.images?.find((img) => img?.isPrimary)?.url ||
    vehicle?.images?.[0]?.imageUrl ||
    vehicle?.images?.[0]?.url ||
    vehicle?.imageUrl ||
    vehicle?.image;

  // Prefer model-specific local image, then database image.
  return localImage || databaseImage || fallbackSvg;
};

const isElectricVehicle = (vehicle) => {
  const fuel = normalize(vehicle?.fuelType);
  const model = normalize(vehicle?.model);

  return (
    fuel.includes("electric") ||
    fuel === "ev" ||
    model.includes(" ev") ||
    model === "iqube" ||
    model === "rizta"
  );
};

const formatPrice = (price) => {
  const amount = Number(price);

  if (!Number.isFinite(amount) || amount <= 0) {
    return "Price unavailable";
  }

  return `₹${amount.toLocaleString("en-IN")}`;
};

const getPrice = (vehicle) =>
  Number(
    vehicle?.price ||
    vehicle?.exShowroomPrice ||
    vehicle?.startingPrice ||
    0
  );

export default function VehicleCategory({ category = "car" }) {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [brandFilter, setBrandFilter] = useState("all");
  const [fuelFilter, setFuelFilter] = useState("all");
  const [transmissionFilter, setTransmissionFilter] = useState("all");
  const [sortBy, setSortBy] = useState("default");

  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const [page, setPage] = useState(1);
  const itemsPerPage = 12;

  useEffect(() => {
    let active = true;

    const fetchVehicles = async () => {
      setLoading(true);
      setError("");

      try {
        let allVehicles = [];

        // Fetch all API pages.
        for (let currentPage = 1; currentPage <= 20; currentPage++) {
          const response = await axios.get(API_URL, {
            params: { page: currentPage },
            timeout: 20000,
          });

          const body = response.data;

          const items = Array.isArray(body)
            ? body
            : Array.isArray(body?.data)
            ? body.data
            : Array.isArray(body?.vehicles)
            ? body.vehicles
            : Array.isArray(body?.results)
            ? body.results
            : [];

          if (!items.length) break;

          allVehicles = [...allVehicles, ...items];

          if (items.length < 1) break;
        }

        if (!active) return;

        // Remove accidental duplicate records by ID.
        const uniqueVehicles = Array.from(
          new Map(
            allVehicles.map((vehicle, index) => [
              vehicle.id ?? `vehicle-${index}`,
              vehicle,
            ])
          ).values()
        );

        let filtered = uniqueVehicles;

        if (category === "ev") {
          filtered = uniqueVehicles.filter(isElectricVehicle);
        } else {
          filtered = uniqueVehicles.filter(
            (vehicle) => normalize(vehicle.category) === normalize(category)
          );
        }

        setVehicles(filtered);
      } catch (err) {
        console.error("Vehicle API error:", err);
        if (active) {
          setError(
            "Vehicles load nahi ho paye. Please internet connection check karke refresh karein."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchVehicles();

    return () => {
      active = false;
    };
  }, [category]);

  const brands = useMemo(() => {
    return [
      ...new Set(vehicles.map(getBrandName).filter(Boolean)),
    ].sort();
  }, [vehicles]);

  const fuels = useMemo(() => {
    return [
      ...new Set(
        vehicles.map((vehicle) => vehicle.fuelType).filter(Boolean)
      ),
    ].sort();
  }, [vehicles]);

  const transmissions = useMemo(() => {
    return [
      ...new Set(
        vehicles
          .map((vehicle) => vehicle.transmission)
          .filter(Boolean)
      ),
    ].sort();
  }, [vehicles]);

  const filteredVehicles = useMemo(() => {
    let result = [...vehicles];

    if (search.trim()) {
      const query = normalize(search);

      result = result.filter((vehicle) => {
        const searchableText = [
          vehicle.model,
          getBrandName(vehicle),
          vehicle.category,
          vehicle.fuelType,
          vehicle.transmission,
        ]
          .map(normalize)
          .join(" ");

        return searchableText.includes(query);
      });
    }

    if (brandFilter !== "all") {
      result = result.filter(
        (vehicle) => getBrandName(vehicle) === brandFilter
      );
    }

    if (fuelFilter !== "all") {
      result = result.filter(
        (vehicle) => vehicle.fuelType === fuelFilter
      );
    }

    if (transmissionFilter !== "all") {
      result = result.filter(
        (vehicle) => vehicle.transmission === transmissionFilter
      );
    }

    if (minPrice !== "") {
      result = result.filter(
        (vehicle) => getPrice(vehicle) >= Number(minPrice)
      );
    }

    if (maxPrice !== "") {
      result = result.filter(
        (vehicle) =>
          getPrice(vehicle) <= Number(maxPrice)
      );
    }

    if (sortBy === "low") {
      result.sort((a, b) => getPrice(a) - getPrice(b));
    } else if (sortBy === "high") {
      result.sort((a, b) => getPrice(b) - getPrice(a));
    } else if (sortBy === "name") {
      result.sort((a, b) =>
        String(a.model).localeCompare(String(b.model))
      );
    }

    return result;
  }, [
    vehicles,
    search,
    brandFilter,
    fuelFilter,
    transmissionFilter,
    minPrice,
    maxPrice,
    sortBy,
  ]);

  useEffect(() => {
    setPage(1);
  }, [
    search,
    brandFilter,
    fuelFilter,
    transmissionFilter,
    minPrice,
    maxPrice,
    sortBy,
    category,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredVehicles.length / itemsPerPage)
  );

  const currentVehicles = filteredVehicles.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

  const clearFilters = () => {
    setSearch("");
    setBrandFilter("all");
    setFuelFilter("all");
    setTransmissionFilter("all");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("default");
  };

  const info = categoryInfo[category] || categoryInfo.car;
  const CategoryIcon = info.icon;

  return (
    <div className="av-page">
      <style>{`
        .av-page {
          min-height: 100vh;
          background: #0b1220;
          color: #f8fafc;
          padding: 35px 5%;
          font-family: Arial, sans-serif;
        }
        .av-hero {
          padding: 35px;
          border-radius: 18px;
          background: linear-gradient(120deg,#172554,#0f172a);
          margin-bottom: 30px;
        }
        .av-hero h1 { font-size: clamp(28px,4vw,42px); margin: 12px 0; }
        .av-hero p { color: #cbd5e1; margin: 0; }
        .av-search-row {
          display: flex;
          gap: 12px;
          margin: 25px 0;
          flex-wrap: wrap;
        }
        .av-search {
          flex: 1;
          min-width: 220px;
          position: relative;
        }
        .av-search input {
          width: 100%;
          box-sizing: border-box;
          padding: 15px 15px 15px 45px;
          border: 1px solid #334155;
          background: #172033;
          color: white;
          border-radius: 10px;
          outline: none;
        }
        .av-search svg {
          position: absolute;
          left: 15px;
          top: 14px;
          color: #94a3b8;
        }
        .av-button {
          border: 1px solid #334155;
          background: #172033;
          color: white;
          border-radius: 10px;
          padding: 12px 17px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        .av-filters {
          display: grid;
          grid-template-columns: repeat(auto-fit,minmax(150px,1fr));
          gap: 12px;
          padding: 18px;
          background: #111c2e;
          border: 1px solid #26364d;
          border-radius: 12px;
          margin-bottom: 25px;
        }
        .av-filters select, .av-filters input {
          min-width: 0;
          width: 100%;
          box-sizing: border-box;
          padding: 12px;
          color: white;
          background: #1e293b;
          border: 1px solid #475569;
          border-radius: 8px;
        }
        .av-results {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          margin: 20px 0;
        }
        .av-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill,minmax(245px,1fr));
          gap: 22px;
        }
        .av-card {
          background: #172033;
          border: 1px solid #26364d;
          border-radius: 14px;
          overflow: hidden;
          transition: transform .2s,border-color .2s;
        }
        .av-card:hover {
          transform: translateY(-5px);
          border-color: #38bdf8;
        }
        .av-image {
          width: 100%;
          height: 190px;
          object-fit: cover;
          background: #1e293b;
        }
        .av-card-body { padding: 17px; }
        .av-brand {
          color: #38bdf8;
          font-size: 13px;
          font-weight: bold;
          text-transform: uppercase;
        }
        .av-card h3 { margin: 8px 0 15px; font-size: 19px; }
        .av-specs {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
          color: #cbd5e1;
          font-size: 12px;
          margin: 14px 0;
        }
        .av-price {
          font-size: 21px;
          font-weight: bold;
          color: #4ade80;
          margin: 15px 0;
        }
        .av-details {
          display: block;
          text-align: center;
          padding: 12px;
          background: #0284c7;
          color: white;
          border-radius: 8px;
          text-decoration: none;
          font-weight: bold;
        }
        .av-details:hover { background: #0369a1; }
        .av-pagination {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 15px;
          margin: 35px 0;
        }
        .av-empty {
          padding: 50px 15px;
          text-align: center;
          color: #cbd5e1;
          background: #172033;
          border-radius: 12px;
        }
        .av-error { color: #fca5a5; padding: 20px; }
        @media(max-width:600px) {
          .av-page { padding: 20px 4%; }
          .av-hero { padding: 25px 18px; }
          .av-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      <section className="av-hero">
        <CategoryIcon size={38} color="#38bdf8" />
        <h1>{info.title}</h1>
        <p>{info.subtitle}</p>
      </section>

      <div className="av-search-row">
        <div className="av-search">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search vehicle, brand or model..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button
          className="av-button"
          onClick={() => setShowFilters(!showFilters)}
        >
          <SlidersHorizontal size={18} />
          Filters
        </button>

        <button className="av-button" onClick={clearFilters}>
          <X size={18} />
          Clear
        </button>
      </div>

      {showFilters && (
        <div className="av-filters">
          <select
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
          >
            <option value="all">All Brands</option>
            {brands.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>

          <select
            value={fuelFilter}
            onChange={(e) => setFuelFilter(e.target.value)}
          >
            <option value="all">All Fuel Types</option>
            {fuels.map((fuel) => (
              <option key={fuel} value={fuel}>
                {fuel}
              </option>
            ))}
          </select>

          <select
            value={transmissionFilter}
            onChange={(e) => setTransmissionFilter(e.target.value)}
          >
            <option value="all">All Transmissions</option>
            {transmissions.map((transmission) => (
              <option key={transmission} value={transmission}>
                {transmission}
              </option>
            ))}
          </select>

          <input
            type="number"
            placeholder="Minimum price"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
          />

          <input
            type="number"
            placeholder="Maximum price"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="default">Sort By</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>
      )}

      <div className="av-results">
        <h2>Available Vehicles</h2>
        <span>{filteredVehicles.length} vehicles found</span>
      </div>

      {loading && (
        <div className="av-empty">Loading vehicles...</div>
      )}

      {!loading && error && (
        <div className="av-error">{error}</div>
      )}

      {!loading && !error && currentVehicles.length === 0 && (
        <div className="av-empty">
          <Search size={35} />
          <h3>No vehicles found</h3>
          <p>Try changing your search or filters.</p>
          <button className="av-button" onClick={clearFilters}>
            Clear Filters
          </button>
        </div>
      )}

      {!loading && !error && currentVehicles.length > 0 && (
        <div className="av-grid">
          {currentVehicles.map((vehicle) => {
            const image = getVehicleImage(vehicle);

            return (
              <article className="av-card" key={vehicle.id}>
                <img
                  className="av-image"
                  src={image}
                  alt={`${getBrandName(vehicle)} ${vehicle.model}`}
                  loading="lazy"
                  onError={(e) => {
                    if (e.currentTarget.src !== fallbackSvg) {
                      e.currentTarget.src = fallbackSvg;
                    }
                  }}
                />

                <div className="av-card-body">
                  <div className="av-brand">
                    {getBrandName(vehicle)}
                  </div>

                  <h3>{vehicle.model}</h3>

                  <div className="av-specs">
                    {vehicle.fuelType && (
                      <span>
                        <Fuel size={14} /> {vehicle.fuelType}
                      </span>
                    )}

                    {vehicle.transmission && (
                      <span>
                        <Settings size={14} /> {vehicle.transmission}
                      </span>
                    )}

                    {vehicle.engine && (
                      <span>
                        <Gauge size={14} /> {vehicle.engine}
                      </span>
                    )}
                  </div>

                  <div className="av-price">
                    <IndianRupee size={17} />
                    {formatPrice(getPrice(vehicle))}
                  </div>

                  <Link
                    to={`/vehicle/${vehicle.id}`}
                    className="av-details"
                  >
                    View Details
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {!loading && !error && filteredVehicles.length > itemsPerPage && (
        <div className="av-pagination">
          <button
            className="av-button"
            disabled={page === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft size={18} />
            Previous
          </button>

          <span>
            Page {page} of {totalPages}
          </span>

          <button
            className="av-button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
