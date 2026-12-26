import { useState } from "react";
import { Search, ArrowUpRight } from "lucide-react";

const vehicleData = {
  bike: {
    title: "Explore Motorcycles",
    subtitle: "Discover motorcycles from India's leading brands.",
    description: "Explore specifications, prices, images and complete histories of motorcycles.",
    examples: [
      { name: "Hero Splendor Plus", image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=900" },
      { name: "Bajaj Pulsar", image: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=900" },
      { name: "Royal Enfield Classic 350", image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=900" },
      { name: "TVS Apache", image: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=900" }
    ]
  },

  car: {
    title: "Explore Cars",
    subtitle: "Find your perfect car.",
    description: "Discover hatchbacks, sedans, SUVs and luxury cars.",
    examples: [
      { name: "Tata Nexon", image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=900" },
      { name: "Maruti Swift", image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=900" },
      { name: "Hyundai Creta", image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=900" },
      { name: "Mahindra Scorpio", image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=900" }
    ]
  },

  scooter: {
    title: "Explore Scooters",
    subtitle: "Find scooters for every journey.",
    description: "Explore petrol and electric scooters available in India.",
    examples: [
      { name: "Honda Activa", image: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=900" },
      { name: "TVS Jupiter", image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=900" },
      { name: "Suzuki Access", image: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=900" },
      { name: "TVS Ntorq", image: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=900" }
    ]
  },

  ev: {
    title: "Explore Electric Vehicles",
    subtitle: "Discover the future of mobility.",
    description: "Explore electric cars, bikes and scooters.",
    examples: [
      { name: "Tata Nexon EV", image: "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=900" },
      { name: "MG ZS EV", image: "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=900" },
      { name: "Ather 450X", image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=900" },
      { name: "TVS iQube", image: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=900" }
    ]
  }
};

function VehicleCategory({ category }) {
  const [search, setSearch] = useState("");

  const data = vehicleData[category];

  if (!data) {
    return <div className="category-page"><h2>Category not found</h2></div>;
  }

  const filteredVehicles = data.examples.filter((vehicle) =>
    vehicle.name.toLowerCase().includes(search.toLowerCase())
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
              <div className="category-vehicle-card" key={vehicle.name}>
                <div className="category-vehicle-placeholder">
                  <img
                    src={vehicle.image}
                    alt={vehicle.name}
                    loading="lazy"
                    style={{
                      width: "100%",
                      height: "220px",
                      objectFit: "cover",
                      display: "block"
                    }}
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                </div>

                <div className="category-vehicle-info">
                  <h3>{vehicle.name}</h3>
                  <span>Explore vehicle specifications and details</span>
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
