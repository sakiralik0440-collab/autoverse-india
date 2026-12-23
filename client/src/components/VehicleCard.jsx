import { useState } from "react";
import { Search, ArrowUpRight } from "lucide-react";

const vehicleData = {
  bike: {
    title: "Explore Motorcycles",
    subtitle: "Discover motorcycles from India's leading brands.",
    description: "Explore specifications, prices, images and complete histories of motorcycles.",
    examples: ["Hero Splendor Plus", "Bajaj Pulsar", "Royal Enfield Classic 350", "TVS Apache"]
  },
  car: {
    title: "Explore Cars",
    subtitle: "Find your perfect car.",
    description: "Discover hatchbacks, sedans, SUVs and luxury cars.",
    examples: ["Tata Nexon", "Maruti Swift", "Hyundai Creta", "Mahindra Scorpio"]
  },
  scooter: {
    title: "Explore Scooters",
    subtitle: "Find scooters for every journey.",
    description: "Explore petrol and electric scooters available in India.",
    examples: ["Honda Activa", "TVS Jupiter", "Suzuki Access", "TVS Ntorq"]
  },
  ev: {
    title: "Explore Electric Vehicles",
    subtitle: "Discover the future of mobility.",
    description: "Explore electric cars, bikes and scooters.",
    examples: ["Tata Nexon EV", "MG ZS EV", "Ather 450X", "TVS iQube"]
  }
};

function VehicleCategory({ category }) {
  const [search, setSearch] = useState("");

  const data = vehicleData[category];

  if (!data) {
    return <div className="category-page"><h2>Category not found</h2></div>;
  }

  const filteredVehicles = data.examples.filter((vehicle) =>
    vehicle.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="category-page">
      <div className="category-hero">
        <span className="section-label">AUTOVERSE INDIA COLLECTION</span>

        <h1>{data.title}</h1>

        <p>{data.subtitle}</p>

        <div className="category-search">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search vehicle or model..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>

      <section className="category-results">
        <h2>Popular Models</h2>
        <p>{data.description}</p>

        <div className="category-vehicle-grid">
          {filteredVehicles.length > 0 ? (
            filteredVehicles.map((vehicle) => (
              <div className="category-vehicle-card" key={vehicle}>
                <div className="category-vehicle-placeholder">
                  <span>IMAGE GALLERY COMING SOON</span>
                </div>

                <div className="category-vehicle-info">
                  <h3>{vehicle}</h3>
                  <span>Specifications and history coming soon</span>
                  <button type="button" disabled>
                    Explore Details <ArrowUpRight size={17} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="no-results">No matching vehicles found.</p>
          )}
        </div>
      </section>
    </main>
  );
}

export default VehicleCategory;