import { useEffect, useState } from "react";
import axios from "axios";
import "./VehiclePriceHistory.css";

const VehiclePriceHistory = ({ vehicleId }) => {
    const [priceData, setPriceData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchPriceHistory = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await axios.get(
                    `https://autoverse-india-api.onrender.com/api/price-history/${vehicleId}`
                );

                setPriceData(response.data);
            } catch (err) {
                console.error("Price History Error:", err);
                setError("Unable to load price history.");
            } finally {
                setLoading(false);
            }
        };

        if (vehicleId) {
            fetchPriceHistory();
        }
    }, [vehicleId]);

    const formatPrice = (price) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        }).format(price);

    if (loading) {
        return <div className="price-history-message">Loading price history...</div>;
    }

    if (error) {
        return <div className="price-history-message">{error}</div>;
    }

    if (!priceData) return null;

    const chartData = [
        ...(priceData?.history || []).map((record) => ({
            price: Number(record.price),
            date: new Date(record.recordedAt).toLocaleDateString("en-IN")
        }))
    ];

    const chartWidth = 700;
    const chartHeight = 250;
    const chartPadding = 40;

    const prices = chartData.map((item) => item.price);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const priceRange = maxPrice - minPrice || 1;

    const chartPoints = chartData.map((item, index) => {
        const x =
            chartPadding +
            (index / Math.max(chartData.length - 1, 1)) *
            (chartWidth - chartPadding * 2);

        const y =
            chartHeight -
            chartPadding -
            ((item.price - minPrice) / priceRange) *
            (chartHeight - chartPadding * 2);

        return { x, y, ...item };
    });

    const chartLine = chartPoints
        .map((point) => `${point.x},${point.y}`)
        .join(" ");

    return (
        <section className="vehicle-price-history">
            <span className="price-history-label">PRICE INSIGHTS</span>
            <h2>Price History & Trends</h2>

            <div className="price-current-card">
                <p>Current Listed Price</p>
                <h3>{formatPrice(priceData.currentPrice)}</h3>
            </div>

            {priceData.previousPrice !== null && (
                <div className="price-change-card">
                    <p>Previous Recorded Price</p>
                    <h3>{formatPrice(priceData.previousPrice)}</h3>

                    <p>
                        Price Change:{" "}
                        {priceData.priceChange > 0 ? "+" : ""}
                        {formatPrice(priceData.priceChange)}
                    </p>

                    <strong>
                        {priceData.percentageChange > 0 ? "+" : ""}
                        {priceData.percentageChange}%
                    </strong>
                </div>
            )}

            <div className="price-history-records">
                <h3>Historical Records</h3>

                {priceData.history.length === 0 ? (
                    <p>
                        No historical price records available yet.
                    </p>
                ) : (
                    priceData.history.map((record) => (
                        <div className="price-history-record" key={record.id}>
                            <span>
                                {new Date(record.recordedAt).toLocaleDateString("en-IN")}
                            </span>

                            <strong>{formatPrice(Number(record.price))}</strong>

                            <small>{record.source || "Source not specified"}</small>
                        </div>
                    ))
                )}
            </div>

            <div className="price-trend-chart">
                <h3>Price Trend Chart</h3>

                {chartData.length < 2 ? (
                    <p>
                        At least two historical price records are needed
                        to display the price trend.
                    </p>
                ) : (
                    <div className="chart-container">
                        <svg
                            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                            role="img"
                            aria-label="Vehicle historical price trend chart"
                        >
                            <polyline
                                points={chartLine}
                                fill="none"
                                stroke="#55b8ff"
                                strokeWidth="4"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />

                            {chartPoints.map((point, index) => (
                                <g key={index}>
                                    <circle
                                        cx={point.x}
                                        cy={point.y}
                                        r="6"
                                        fill="#0878e8"
                                        stroke="#fff"
                                        strokeWidth="2"
                                    />
                                </g>
                            ))}
                        </svg>

                        <div className="chart-labels">
                            {chartPoints.map((point, index) => (
                                <div key={index}>
                                    <strong>
                                        {formatPrice(point.price)}
                                    </strong>
                                    <span>{point.date}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
};

export default VehiclePriceHistory;