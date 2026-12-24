import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import "./VehicleStatus.css";

const VehicleStatus = () => {
  const { status } = useParams();

  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isUpcoming = status === "upcoming";

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `https://autoverse-india-api.onrender.com/api/vehicles?status=${status}`
        );

        setVehicles(response.data.data || []);
      } catch (err) {
        console.error("Vehicle Status Error:", err);
        setError("Unable to load vehicles.");
      } finally {
        setLoading(false);
      }
    };

    fetchVehicles();
  }, [status]);

  const formatPrice = (price) => {
    if (price === null || price === undefined) return "Price not announced";

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(price));
  };

  return (
    <main className="vehicle-status-page">
      <div className="status-hero">
        <span>AUTOVERSE INDIA</span>

        <h1>
          {isUpcoming ? "Upcoming Vehicles" : "Discontinued Vehicles"}
        </h1>

        <p>
          {isUpcoming
            ? "Explore vehicles expected to launch in India."
            : "Explore vehicles that are no longer available in the market."}
        </p>
      </div>

      {loading ? (
        <p className="status-message">Loading vehicles...</p>
      ) : error ? (
        <p className="status-message">{error}</p>
      ) : vehicles.length === 0 ? (
        <div className="status-empty">
          <h2>No Vehicles Found</h2>
          <p>Vehicle information will appear here when available.</p>
        </div>
      ) : (
        <div className="status-vehicle-grid">
          {vehicles.map((vehicle) => (
            <article className="status-vehicle-card" key={vehicle.id}>
              <div className="status-vehicle-info">
                <span>{vehicle.brand?.name || "Brand"}</span>

                <h2>{vehicle.model}</h2>

                <p>
                  Category: {vehicle.category}
                </p>

                <p>
                  {isUpcoming
                    ? `Expected Price: ${formatPrice(vehicle.expectedPrice)}`
                    : `Last Listed Price: ${formatPrice(vehicle.price)}`}
                </p>

                {vehicle.launchYear && (
                  <p>Launch Year: {vehicle.launchYear}</p>
                )}
              </div>

              <Link to={`/vehicle/${vehicle.id}`}>
                Explore Details →
              </Link>
            </article>
          ))}
        </div>
      )}
    </main>
  );
};

export default VehicleStatus;