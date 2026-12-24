import { useEffect, useState } from "react";
import axios from "axios";
import "./TestDriveForm.css";

const API_URL = (import.meta.env.VITE_API_URL || "https://autoverse-india-api.onrender.com")
    .replace(/\/api\/?$/, "");

const initialForm = {
    dealerId: "",
    customerName: "",
    phone: "",
    email: "",
    preferredDate: "",
    preferredTime: "",
    message: ""
};

const getTodayDate = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const TestDriveForm = ({ vehicleId, brandName }) => {
    const [dealers, setDealers] = useState([]);
    const [form, setForm] = useState(initialForm);

    const [dealerLoading, setDealerLoading] = useState(true);
    const [loading, setLoading] = useState(false);

    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");
    const [bookingId, setBookingId] = useState(null);

    const today = getTodayDate();

    useEffect(() => {
        const fetchDealers = async () => {
            try {
                setDealerLoading(true);
                setError("");

                const response = await axios.get(`${API_URL}/api/dealers`, {
                    params: { brandName }
                });

                setDealers(response.data.data || []);
            } catch (err) {
                console.error("Dealer Fetch Error:", err);
                setError("Unable to load dealers. Please refresh and try again.");
            } finally {
                setDealerLoading(false);
            }
        };

        fetchDealers();
    }, [brandName]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value
        }));

        setSuccess("");
        setError("");
        setBookingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSuccess("");
        setError("");
        setBookingId(null);

        if (!vehicleId) {
            setError("Vehicle information is missing.");
            return;
        }

        if (!form.dealerId) {
            setError("Please select a dealer.");
            return;
        }

        if (form.phone.length !== 10) {
            setError("Please enter a valid 10-digit phone number.");
            return;
        }

        if (form.preferredDate < today) {
            setError("Please select today or a future date.");
            return;
        }

        try {
            setLoading(true);

            const response = await axios.post(
                `${API_URL}/api/test-drives/book`,
                {
                    ...form,
                    customerName: form.customerName.trim(),
                    phone: form.phone.trim(),
                    email: form.email.trim(),
                    message: form.message.trim(),
                    vehicleId: Number(vehicleId),
                    dealerId: Number(form.dealerId)
                }
            );

            setSuccess(
                response.data.message ||
                "Your test drive request has been submitted successfully!"
            );

            setBookingId(response.data.data?.id || response.data.id || null);
            setForm(initialForm);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to submit your request. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="test-drive-section">
            <h2>Book a Test Drive</h2>
            <p>Fill in your details to request a test drive.</p>

            {dealerLoading ? (
                <p>Loading available dealers...</p>
            ) : dealers.length === 0 ? (
                <p>No dealers available for this brand.</p>
            ) : (
                <form onSubmit={handleSubmit}>
                    <select
                        name="dealerId"
                        value={form.dealerId}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select Dealer</option>

                        {dealers.map((dealer) => (
                            <option key={dealer.id} value={dealer.id}>
                                {dealer.name} - {dealer.city}
                            </option>
                        ))}
                    </select>

                    <input
                        name="customerName"
                        type="text"
                        placeholder="Your Full Name"
                        value={form.customerName}
                        onChange={handleChange}
                        maxLength={100}
                        required
                    />

                    <input
                        name="phone"
                        type="tel"
                        placeholder="10-Digit Phone Number"
                        value={form.phone}
                        onChange={handleChange}
                        pattern="[0-9]{10}"
                        maxLength={10}
                        inputMode="numeric"
                        required
                    />

                    <input
                        name="email"
                        type="email"
                        placeholder="Email Address (Optional)"
                        value={form.email}
                        onChange={handleChange}
                    />

                    <label>Preferred Date</label>
                    <input
                        name="preferredDate"
                        type="date"
                        min={today}
                        value={form.preferredDate}
                        onChange={handleChange}
                        required
                    />

                    <label>Preferred Time</label>
                    <input
                        name="preferredTime"
                        type="time"
                        value={form.preferredTime}
                        onChange={handleChange}
                    />

                    <textarea
                        name="message"
                        placeholder="Additional Message (Optional)"
                        value={form.message}
                        onChange={handleChange}
                        maxLength={1000}
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? "Submitting Request..." : "Confirm Test Drive Booking"}
                    </button>
                </form>
            )}

            {success && (
                <div className="test-drive-success" role="status">
                    <h3>✓ Booking Request Submitted!</h3>
                    <p>{success}</p>
                    {bookingId && <p>Booking Reference: #{bookingId}</p>}
                </div>
            )}

            {error && (
                <p className="test-drive-error" role="alert">
                    {error}
                </p>
            )}
        </section>
    );
};

export default TestDriveForm;