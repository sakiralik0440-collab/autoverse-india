import { useEffect, useState } from "react";
import axios from "axios";
import "./VehicleComparison.css";

const API = "https://autoverse-india-api.onrender.com/api";

const specificationFields = [
  ["Price", "price"],
  ["Category", "category"],
  ["Fuel Type", "fuelType"],
  ["Transmission", "transmission"],
  ["Launch Year", "launchYear"],
  ["Engine Capacity", "engineCapacity"],
  ["Maximum Power", "maxPower"],
  ["Maximum Torque", "maxTorque"],
  ["Mileage", "mileage"],
  ["Fuel Tank", "fuelTank"],
  ["Cooling System", "coolingSystem"],
  ["Front Brake", "frontBrake"],
  ["Rear Brake", "rearBrake"],
  ["ABS", "abs"],
  ["Front Tyre", "frontTyre"],
  ["Rear Tyre", "rearTyre"],
  ["Kerb Weight", "kerbWeight"],
  ["Seat Height", "seatHeight"],
  ["Ground Clearance", "groundClearance"]
];

const VehicleComparison = () => {
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicles, setSelectedVehicles] = useState(["", "", ""]);
  const [comparisonData, setComparisonData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [comparing, setComparing] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const response = await axios.get(`${API}/vehicles`);
        const result = response.data;

        const vehicleList = Array.isArray(result)
          ? result
          : result.data?.vehicles || result.data || [];

        setVehicles(Array.isArray(vehicleList) ? vehicleList : []);
      } catch (err) {
        console.error("Vehicle API Error:", err);
        setError("Unable to load vehicles.");
      } finally {
        setLoading(false);
      }
    };

    fetchVehicles();
  }, []);

  const handleVehicleChange = (index, vehicleId) => {
    const updated = [...selectedVehicles];
    updated[index] = vehicleId;

    setSelectedVehicles(updated);
    setShowComparison(false);
    setComparisonData([]);
  };

  const handleCompare = async () => {
    const selectedIds = selectedVehicles.filter(Boolean);

    if (selectedIds.length < 2) {
      alert("Please select at least 2 vehicles.");
      return;
    }

    try {
      setComparing(true);
      setError("");

      const results = await Promise.all(
        selectedIds.map(async (id) => {
          const [vehicleResponse, specResponse] = await Promise.all([
            axios.get(`${API}/vehicles/${id}`),
            axios.get(`${API}/specifications/${id}`).catch(() => null)
          ]);

          const vehicle = vehicleResponse.data.data;
          const specifications = specResponse?.data?.data || {};

          return {
            ...vehicle,
            ...specifications,
            brand: vehicle.brand
          };
        })
      );

      setComparisonData(results);
      setShowComparison(true);
    } catch (err) {
      console.error("Comparison Error:", err);
      setError("Unable to compare vehicles. Please try again.");
    } finally {
      setComparing(false);
    }
  };

  const getValue = (vehicle, key) => {
    const value = vehicle[key];

    if (value === null || value === undefined || value === "") {
      return "Not Available";
    }

    if (key === "price") {
      return `₹${Number(value).toLocaleString("en-IN")}`;
    }

    return value;
  };

  return (
    <main className="comparison-page">
      <div className="comparison-heading">
        <span>AUTOVERSE INDIA / COMPARE</span>
        <h1>Compare Vehicles</h1>
        <p>Compare your favourite vehicles side by side.</p>
      </div>

      <section className="comparison-container">
        <h2>Select Vehicles</h2>
        <p>You can compare 2 or 3 vehicles at a time.</p>

        {loading ? (
          <p>Loading vehicles...</p>
        ) : error && vehicles.length === 0 ? (
          <p>{error}</p>
        ) : vehicles.length === 0 ? (
          <p>No vehicles available.</p>
        ) : (
          <>
            <div className="comparison-slots">
              {[0, 1, 2].map((index) => (
                <div className="comparison-slot" key={index}>
                  <span>Vehicle {index + 1}</span>

                  <select
                    value={selectedVehicles[index]}
                    onChange={(e) =>
                      handleVehicleChange(index, e.target.value)
                    }
                  >
                    <option value="">Select a Vehicle</option>

                    {vehicles
                      .filter(
                        (vehicle) =>
                          !selectedVehicles.includes(String(vehicle.id)) ||
                          String(vehicle.id) === selectedVehicles[index]
                      )
                      .map((vehicle) => (
                        <option
                          key={vehicle.id}
                          value={String(vehicle.id)}
                        >
                          {vehicle.brand?.name || "Unknown Brand"}{" "}
                          {vehicle.model}
                        </option>
                      ))}
                  </select>
                </div>
              ))}
            </div>

            <button
              className="compare-now-btn"
              onClick={handleCompare}
              disabled={comparing}
            >
              {comparing ? "Comparing..." : "Compare Now →"}
            </button>
          </>
        )}

        {error && vehicles.length > 0 && (
          <p className="comparison-error">{error}</p>
        )}
      </section>

      {showComparison && comparisonData.length >= 2 && (
        <section className="comparison-results">
          <div className="comparison-results-heading">
            <span>DETAILED ANALYSIS</span>
            <h2>Vehicle Comparison</h2>
            <p>Compare all selected vehicles side by side.</p>
          </div>

          <div className="comparison-table-wrapper">
            <table className="comparison-table">
              <thead>
                <tr>
                  <th>Specifications</th>

                  {comparisonData.map((vehicle) => (
                    <th key={vehicle.id}>
                      {vehicle.brand?.name} {vehicle.model}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {specificationFields.map(([label, key]) => (
                  <tr key={key}>
                    <td>{label}</td>

                    {comparisonData.map((vehicle) => (
                      <td key={vehicle.id}>
                        {getValue(vehicle, key)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
};

export default VehicleComparison;