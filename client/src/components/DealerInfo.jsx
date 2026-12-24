import { useEffect, useState } from "react";
import axios from "axios";
import "./DealerInfo.css";

const API_URL = (import.meta.env.VITE_API_URL || "https://autoverse-india-api.onrender.com").replace(/\/api\/?$/, "");

function DealerInfo({ brandName }) {
    const [dealers, setDealers] = useState([]);
    const [city, setCity] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDealers = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await axios.get(`${API_URL}/api/dealers`, {
                    params: {
                        city: city || undefined,
                        brandName: brandName || undefined
                    }
                });

                setDealers(response.data.data || []);
            } catch (err) {
                setError("Unable to load dealers.");
            } finally {
                setLoading(false);
            }
        };

        fetchDealers();
    }, [city, brandName]);

    return (
        <section className="dealer-section">
            <h2>Authorized Dealers</h2>
            <p>Find a dealer near your city.</p>

            <input
                type="text"
                placeholder="Search by city..."
                value={city}
                onChange={(e) => setCity(e.target.value)}
            />

            {loading && <p>Loading dealers...</p>}

            {error && <p>{error}</p>}

            {!loading && !error && dealers.length === 0 && (
                <p>No dealers found in this city.</p>
            )}

            <div className="dealer-list">
                {dealers.map((dealer) => (
                    <div className="dealer-card" key={dealer.id}>
                        <h3>{dealer.name}</h3>
                        <p>{dealer.brandName || "Multi-brand Dealer"}</p>
                        <p>{dealer.address}</p>
                        <p>{dealer.city}, {dealer.state}</p>

                        <a href={`tel:${dealer.phone}`}>
                            Call Dealer: {dealer.phone}
                        </a>
                    </div>
                ))}
            </div>
        </section>
    );
}

export default DealerInfo;