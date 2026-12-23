import {
  Search,
  ArrowUpRight,
  CarFront,
  Bike,
  Zap,
  Gauge,
  ShieldCheck
} from "lucide-react";

const categories = [
  { name: "Cars", icon: CarFront, count: "Explore Cars" },
  { name: "Bikes", icon: Bike, count: "Explore Bikes" },
  { name: "Scooters", icon: Gauge, count: "Explore Scooters" },
  { name: "Electric Vehicles", icon: Zap, count: "Explore EVs" }
];

const vehicles = [
  {
    name: "Tata Nexon",
    type: "COMPACT SUV",
    price: "₹7.32 Lakh onwards",
    image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=900"
  },
  {
    name: "Luxury Sports Car",
    type: "SPORTS CAR",
    price: "Explore specifications",
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=900"
  },
  {
    name: "Premium SUV",
    type: "SUV",
    price: "Explore specifications",
    image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=900"
  }
];

function Home() {
  return (
    <main>

      {/* HERO SECTION */}
      <section className="hero" id="home">

        <div className="hero-overlay"></div>

        <div className="hero-content">

          <span className="hero-label">
            DISCOVER YOUR NEXT DRIVE
          </span>

          <h1>
            Find Your
            <br />
            <span>Perfect Vehicle.</span>
          </h1>

          <p>
            Explore India's world of cars, bikes and electric vehicles.
            Compare specifications, discover prices and choose smarter.
          </p>

          <div className="hero-search">

            <Search size={21} />

            <input
              type="text"
              placeholder="Search brand or vehicle model..."
            />

            <button>
              Search
            </button>

          </div>

          <a href="#categories" className="hero-button">
            Explore Vehicles
            <ArrowUpRight size={19} />
          </a>

        </div>

        <div className="hero-bottom">
          <span>YOUR JOURNEY STARTS HERE</span>
          <span>01 / 04</span>
        </div>

      </section>

      {/* CATEGORIES */}
      <section className="section" id="categories">

        <div className="section-heading">
          <div>
            <span className="section-label">EXPLORE THE COLLECTION</span>
            <h2>Find Your <span>Category</span></h2>
          </div>

          <p>
            Everything you need to know before choosing your next vehicle.
          </p>
        </div>

        <div className="category-grid">

          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <div className="category-card" key={category.name}>

                <div className="category-icon">
                  <Icon size={30} />
                </div>

                <h3>{category.name}</h3>

                <span>{category.count}</span>

                <ArrowUpRight className="category-arrow" size={22} />

              </div>
            );
          })}

        </div>

      </section>

      {/* FEATURED VEHICLES */}
      <section className="section featured-section" id="featured">

        <div className="section-heading">
          <div>
            <span className="section-label">HANDPICKED FOR YOU</span>
            <h2>Featured <span>Vehicles</span></h2>
          </div>

          <a href="#categories" className="view-all">
            View All Vehicles <ArrowUpRight size={18} />
          </a>
        </div>

        <div className="vehicle-grid">

          {vehicles.map((vehicle) => (

            <div className="vehicle-card" key={vehicle.name}>

              <div className="vehicle-image">
                <img src={vehicle.image} alt={vehicle.name} />

                <span className="vehicle-tag">
                  {vehicle.type}
                </span>
              </div>

              <div className="vehicle-info">

                <h3>{vehicle.name}</h3>

                <p>{vehicle.price}</p>

                <button>
                  Explore Details
                  <ArrowUpRight size={17} />
                </button>

              </div>

            </div>

          ))}

        </div>

      </section>

      {/* WHY AUTOVERSE */}
      <section className="why-section" id="about">

        <span className="section-label">WHY AUTOVERSE INDIA</span>

        <h2>
          Your Vehicle Journey.
          <br />
          <span>Made Smarter.</span>
        </h2>

        <div className="why-grid">

          <div>
            <Search size={29} />
            <h3>Smart Discovery</h3>
            <p>Find vehicles according to your preferences.</p>
          </div>

          <div>
            <Gauge size={29} />
            <h3>Easy Comparison</h3>
            <p>Compare specifications and important features.</p>
          </div>

          <div>
            <ShieldCheck size={29} />
            <h3>Better Decisions</h3>
            <p>Explore vehicle information before buying.</p>
          </div>

        </div>

      </section>

    </main>
  );
}

export default Home;