import { useParams } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import axios from "axios";

import VehicleGallery from "../components/VehicleGallery";
import VehicleReviews from "../components/VehicleReviews";
import VehiclePriceHistory from "../components/VehiclePriceHistory";
import DealerInfo from "../components/DealerInfo";
import TestDriveForm from "../components/TestDriveForm";

import "./VehicleDetails.css";

const API_URL = (import.meta.env.VITE_API_URL || "https://autoverse-india-api.onrender.com")
    .replace(/\/api\/?$/, "");

const tabs = [
    { id: "overview", label: "Overview", icon: "📋" },
    { id: "specifications", label: "Specifications", icon: "⚙️" },
    { id: "gallery", label: "Gallery", icon: "📸" },
    { id: "reviews", label: "Reviews", icon: "⭐" },
    { id: "price", label: "Price History", icon: "📈" },
    { id: "dealers", label: "Dealers", icon: "📍" },
    { id: "testdrive", label: "Test Drive", icon: "🚗" }
];

const formatPrice = (value) => {
    if (value === null || value === undefined || value === "") {
        return "Price Not Available";
    }

    const amount = Number(value);

    if (!Number.isFinite(amount)) {
        return "Price Not Available";
    }

    return `₹${amount.toLocaleString("en-IN")}`;
};

const VehicleDetails = () => {
    const { id } = useParams();

    const [vehicle, setVehicle] = useState(null);
    const [specifications, setSpecifications] = useState(null);
    const [loading, setLoading] = useState(true);
    const [specLoading, setSpecLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeTab, setActiveTab] = useState("overview");

    useEffect(() => {
        const fetchVehicle = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await axios.get(
                    `${API_URL}/api/vehicles/${id}`
                );

                setVehicle(response.data.data);
            } catch (err) {
                console.error(err);
                setError("Unable to load vehicle details.");
            } finally {
                setLoading(false);
            }
        };


        const fetchSpecifications = async () => {
            try {
                setSpecLoading(true);

                const response = await axios.get(
                    `${API_URL}/api/specifications/${id}`
                );

                console.log("Specifications API Response:", response.data);

                const specData = response.data?.data;

                if (specData && typeof specData === "object") {
                    setSpecifications(specData);
                } else {
                    setSpecifications(null);
                }

            } catch (err) {
                console.error("Specifications Error:", err);
                setSpecifications(null);
            } finally {
                setSpecLoading(false);
            }
        };


        fetchVehicle();
        fetchSpecifications();
    }, [id]);

    const specificationFields = [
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

    const keyHighlights = useMemo(() => {
        if (!specifications) return [];

        return [
            ["Engine Capacity", specifications.engineCapacity],
            ["Maximum Power", specifications.maxPower],
            ["Mileage", specifications.mileage]
        ].filter(([, value]) => value);
    }, [specifications]);

    if (loading) {
        return (
            <div className="vehicle-loading">
                Loading Vehicle Details...
            </div>
        );
    }

    if (error || !vehicle) {
        return (
            <div className="vehicle-error">
                {error || "Vehicle not found."}
            </div>
        );
    }

    const vehicleName = `${vehicle.brand?.name || ""} ${vehicle.model || ""}`.trim();

    const vehicleStatus = (
        vehicle.status || "available"
    ).toLowerCase();

    const displayPrice =
        vehicleStatus === "upcoming" && vehicle.expectedPrice
            ? vehicle.expectedPrice
            : vehicle.price;

    const priceLabel =
        vehicleStatus === "upcoming" && vehicle.expectedPrice
            ? "Expected Price"
            : "Listed Price";

    const changeTab = (tabId) => {
        setActiveTab(tabId);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case "overview":
                return (
                    <section className="vehicle-tab-panel">

                        <div className="tab-section-heading">
                            <span>VEHICLE INFORMATION</span>
                            <h2>Vehicle Overview</h2>
                            <p>
                                Explore the important details and features
                                of {vehicleName}.
                            </p>
                        </div>

                        <div className="vehicle-overview-highlights">
                            {[
                                {
                                    icon: "🏷️",
                                    label: "Brand",
                                    value: vehicle.brand?.name
                                },
                                {
                                    icon: "🚘",
                                    label: "Category",
                                    value: vehicle.category
                                },
                                {
                                    icon: "⛽",
                                    label: "Fuel Type",
                                    value: vehicle.fuelType
                                },
                                {
                                    icon: "⚙️",
                                    label: "Transmission",
                                    value: vehicle.transmission
                                }
                            ].map((item) => (
                                <div
                                    className="vehicle-highlight-card"
                                    key={item.label}
                                >
                                    <span className="vehicle-highlight-icon">
                                        {item.icon}
                                    </span>

                                    <div>
                                        <span>{item.label}</span>
                                        <h3>{item.value || "N/A"}</h3>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {keyHighlights.length > 0 && (
                            <div className="vehicle-key-specs">
                                <div className="vehicle-subheading">
                                    <span>TECHNICAL HIGHLIGHTS</span>
                                    <h3>Key Specifications</h3>
                                </div>

                                <div className="vehicle-key-specs-grid">
                                    {keyHighlights.map(([label, value]) => (
                                        <div
                                            className="vehicle-key-spec-item"
                                            key={label}
                                        >
                                            <span>{label}</span>
                                            <strong>{value}</strong>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="vehicle-info-grid">
                            {[
                                ["Brand", vehicle.brand?.name],
                                ["Model", vehicle.model],
                                ["Category", vehicle.category],
                                ["Fuel Type", vehicle.fuelType],
                                ["Transmission", vehicle.transmission],
                                ["Launch Year", vehicle.launchYear],
                                ["Vehicle Status", vehicle.status]
                            ].map(([label, value]) => (
                                <div className="vehicle-info-item" key={label}>
                                    <span>{label}</span>
                                    <h3>{value || "N/A"}</h3>
                                </div>
                            ))}
                        </div>

                        <div className="vehicle-price-box">
                            <div>
                                <span>{priceLabel}</span>
                                <h2>{formatPrice(displayPrice)}</h2>
                            </div>

                            <span className="vehicle-id">
                                Vehicle ID: #{vehicle.id}
                            </span>
                        </div>

                        {vehicle.description && (
                            <div className="vehicle-description">
                                <h3>About This Vehicle</h3>
                                <p>{vehicle.description}</p>
                            </div>
                        )}

                    </section>
                );


            case "specifications":
                return (
                    <section className="vehicle-tab-panel">

                        <div className="tab-section-heading">
                            <span>TECHNICAL INFORMATION</span>
                            <h2>Vehicle Specifications</h2>
                            <p>
                                Explore complete technical details of {vehicleName}.
                            </p>
                        </div>

                        {specLoading ? (
                            <div className="spec-message">
                                Loading specifications...
                            </div>
                        ) : specifications ? (

                            <div className="specifications-grid">

                                {specificationFields.map(([label, key]) => (
                                    <div
                                        className="specification-item"
                                        key={key}
                                    >
                                        <span>{label}</span>

                                        <h3>
                                            {specifications[key] || "Not Available"}
                                        </h3>
                                    </div>
                                ))}

                            </div>

                        ) : (
                            <div className="spec-message">
                                Specifications are not available for this vehicle.
                            </div>
                        )}

                    </section>
                );

            case "gallery":
                return (
                    <section className="vehicle-tab-panel">
                        <div className="tab-section-heading">
                            <span>VISUAL EXPERIENCE</span>
                            <h2>Vehicle Gallery</h2>
                        </div>

                        <VehicleGallery vehicleId={id} />
                    </section>
                );

            case "reviews":
                return (
                    <section className="vehicle-tab-panel">
                        <div className="tab-section-heading">
                            <span>CUSTOMER EXPERIENCE</span>
                            <h2>Customer Reviews</h2>
                        </div>

                        <VehicleReviews vehicleId={id} />
                    </section>
                );

            case "price":
                return (
                    <section className="vehicle-tab-panel">
                        <div className="tab-section-heading">
                            <span>PRICE INFORMATION</span>
                            <h2>Price History</h2>
                        </div>

                        <VehiclePriceHistory vehicleId={id} />
                    </section>
                );

            case "dealers":
                return (
                    <section className="vehicle-tab-panel">
                        <div className="tab-section-heading">
                            <span>FIND A DEALER</span>
                            <h2>Available Dealers</h2>
                        </div>

                        <DealerInfo brandName={vehicle.brand?.name} />
                    </section>
                );

            case "testdrive":
                return (
                    <section className="vehicle-tab-panel">
                        <div className="tab-section-heading">
                            <span>BOOK YOUR EXPERIENCE</span>
                            <h2>Schedule a Test Drive</h2>
                            <p>
                                Choose a dealer and request your test drive.
                            </p>
                        </div>

                        <TestDriveForm
                            vehicleId={vehicle.id}
                            brandName={vehicle.brand?.name}
                        />
                    </section>
                );

            default:
                return null;
        }
    };

    return (
        <main className="vehicle-details-page">

            <header className="vehicle-details-heading">

                <div className="vehicle-hero-topline">
                    <span className="vehicle-breadcrumb">
                        AUTOVERSE INDIA / VEHICLE DETAILS
                    </span>

                    <span
                        className={`vehicle-status-badge status-${vehicleStatus}`}
                    >
                        <span className="vehicle-status-dot"></span>
                        {vehicleStatus}
                    </span>
                </div>

                <h1>{vehicleName}</h1>

                <p>
                    {vehicle.description ||
                        "Explore complete vehicle information, specifications, pricing and more."}
                </p>

                <div className="vehicle-heading-meta">
                    <span>{vehicle.category || "Vehicle"}</span>
                    <span>{vehicle.fuelType || "Fuel N/A"}</span>
                    <span>
                        {vehicle.transmission || "Transmission N/A"}
                    </span>
                    <span>{vehicle.launchYear || "Year N/A"}</span>
                </div>

                <div className="vehicle-hero-bottom">

                    <div className="vehicle-heading-price">
                        <span>{priceLabel}</span>
                        <strong>{formatPrice(displayPrice)}</strong>
                    </div>

                    <div className="vehicle-hero-actions">
                        <button
                            type="button"
                            className="vehicle-hero-btn secondary"
                            onClick={() => changeTab("specifications")}
                        >
                            ⚙️ View Specifications
                        </button>

                        <button
                            type="button"
                            className="vehicle-hero-btn primary"
                            onClick={() => changeTab("testdrive")}
                        >
                            🚗 Book Test Drive
                        </button>
                    </div>

                </div>

            </header>

            <nav className="vehicle-tabs" aria-label="Vehicle details sections">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        className={activeTab === tab.id ? "active" : ""}
                        aria-current={activeTab === tab.id ? "page" : undefined}
                        onClick={() => changeTab(tab.id)}
                    >
                        <span>{tab.icon}</span>
                        {tab.label}
                    </button>
                ))}
            </nav>

            <div className="vehicle-tab-content" key={activeTab}>
                {renderTabContent()}
            </div>

        </main>
    );
};

export default VehicleDetails;
