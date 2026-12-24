import { useState } from "react";
import {
  Search,
  CalendarDays,
  Clock,
  MapPin,
  CarFront,
  UserRound,
  CheckCircle2,
  Circle,
  XCircle,
  ShieldCheck,
  ArrowRight,
  ClipboardCheck,
  Ban,
} from "lucide-react";
import "./TestDriveTracking.css";

const API_URL = (import.meta.env.VITE_API_URL || "https://autoverse-india-api.onrender.com")
  .replace(/\/api\/?$/, "");

const TestDriveTracking = () => {
  const [bookingId, setBookingId] = useState("");
  const [phone, setPhone] = useState("");
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState("");
  const [cancelMessage, setCancelMessage] = useState("");

  const handleTrackBooking = async (e) => {
    e.preventDefault();
    setError("");
    setCancelMessage("");
    setBooking(null);

    if (
      !/^[1-9][0-9]*$/.test(bookingId.trim()) ||
      !/^[0-9]{10}$/.test(phone.trim())
    ) {
      setError("Please enter a valid Booking ID and 10-digit mobile number.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/api/test-drives/track`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          bookingId: Number(bookingId),
          phone: phone.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to find booking.");
      }

      setBooking(result.data);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this test drive booking?"
    );

    if (!confirmed) return;

    setError("");
    setCancelMessage("");

    try {
      setCancelling(true);

      const response = await fetch(`${API_URL}/api/test-drives/cancel`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          bookingId: Number(booking.bookingId),
          phone: phone.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to cancel booking.");
      }

      setBooking(result.data);
      setCancelMessage(
        result.message || "Your booking has been cancelled successfully."
      );
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setCancelling(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const getVehicleName = (vehicle) => {
    if (!vehicle) return "Vehicle information unavailable";

    return [vehicle.brand, vehicle.name || vehicle.model]
      .filter(Boolean)
      .join(" ") || `Vehicle #${vehicle.id}`;
  };

  const getDealerName = (dealer) => {
    if (!dealer) return "Dealer information unavailable";

    return dealer.name || dealer.dealerName || `Dealer #${dealer.id}`;
  };

  const status = booking?.status?.toLowerCase();

  const statusLabels = {
    pending: "Pending",
    approved: "Approved",
    rejected: "Rejected",
    completed: "Completed",
    cancelled: "Cancelled",
  };

  const statusSteps = [
    {
      key: "pending",
      title: "Booking Submitted",
      description: "Your booking request has been successfully received.",
    },
    {
      key: "approved",
      title: "Booking Approved",
      description: "Your test drive request has been approved.",
    },
    {
      key: "completed",
      title: "Test Drive Completed",
      description: "Your test drive has been successfully completed.",
    },
  ];

  const getStatusStep = () => {
    if (status === "pending") return 0;
    if (status === "approved") return 1;
    if (status === "completed") return 2;
    return -1;
  };

  const getStepState = (index) => {
    const currentStep = getStatusStep();

    if (status === "rejected") {
      return index === 0 ? "step-complete" : "step-rejected";
    }

    if (status === "cancelled") {
      return index === 0 ? "step-complete" : "step-rejected";
    }

    if (index < currentStep) return "step-complete";
    if (index === currentStep) return "step-current";
    return "step-upcoming";
  };

  return (
    <main className="tracking-page">
      <section className="tracking-hero">
        <div className="tracking-hero-content">
          <span className="tracking-eyebrow">
            <ShieldCheck size={15} />
            AUTOVERSE INDIA BOOKING ASSISTANCE
          </span>

          <h1>
            Track Your <span>Test Drive</span>
          </h1>

          <p>
            Your next drive is closer than you think.
            Check your booking status and stay updated.
          </p>
        </div>
      </section>

      <section className="tracking-container">
        <div className="tracking-search-card">
          <div className="tracking-card-heading">
            <div className="tracking-icon-box">
              <Search size={23} />
            </div>

            <div>
              <h2>Find Your Booking</h2>
              <p>Enter your booking details below.</p>
            </div>
          </div>

          <form onSubmit={handleTrackBooking}>
            <div className="tracking-form-grid">
              <div className="tracking-field">
                <label htmlFor="bookingId">Booking ID</label>
                <input
                  id="bookingId"
                  type="number"
                  min="1"
                  placeholder="Example: 1025"
                  value={bookingId}
                  onChange={(e) => setBookingId(e.target.value)}
                  required
                />
              </div>

              <div className="tracking-field">
                <label htmlFor="phone">Registered Mobile Number</label>
                <input
                  id="phone"
                  type="tel"
                  placeholder="Enter 10-digit mobile number"
                  value={phone}
                  onChange={(e) =>
                    setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                  }
                  maxLength={10}
                  required
                />
              </div>
            </div>

            {error && (
              <div className="tracking-error">
                <XCircle size={18} />
                {error}
              </div>
            )}

            <button
              type="submit"
              className="tracking-submit-btn"
              disabled={loading}
            >
              {loading ? "Checking Booking..." : "Track My Booking"}
              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <div className="tracking-security-note">
            <ShieldCheck size={16} />
            Your booking details are protected with mobile verification.
          </div>
        </div>

        {booking && (
          <div className="tracking-results">
            <div className="tracking-result-heading">
              <div>
                <span className="tracking-eyebrow">BOOKING INFORMATION</span>
                <h2>Your Booking Details</h2>
              </div>

              <span className={`tracking-status status-${status}`}>
                {statusLabels[status] || booking.status}
              </span>
            </div>

            <div className="tracking-booking-id">
              <span>BOOKING REFERENCE</span>
              <strong>#{booking.bookingId}</strong>
            </div>

            <div className="tracking-info-grid">
              <div className="tracking-info-item">
                <CarFront size={21} />
                <div>
                  <span>Selected Vehicle</span>
                  <strong>{getVehicleName(booking.vehicle)}</strong>
                </div>
              </div>

              <div className="tracking-info-item">
                <UserRound size={21} />
                <div>
                  <span>Customer Name</span>
                  <strong>{booking.customerName}</strong>
                </div>
              </div>

              <div className="tracking-info-item">
                <MapPin size={21} />
                <div>
                  <span>Selected Dealer</span>
                  <strong>{getDealerName(booking.dealer)}</strong>
                </div>
              </div>

              <div className="tracking-info-item">
                <CalendarDays size={21} />
                <div>
                  <span>Test Drive Date</span>
                  <strong>{formatDate(booking.preferredDate)}</strong>
                </div>
              </div>

              <div className="tracking-info-item">
                <Clock size={21} />
                <div>
                  <span>Preferred Time</span>
                  <strong>{booking.preferredTime || "Not specified"}</strong>
                </div>
              </div>
            </div>

            {cancelMessage && (
              <div className="tracking-cancel-success">
                <CheckCircle2 size={19} />
                {cancelMessage}
              </div>
            )}

            {status === "cancelled" && (
              <div className="tracking-cancelled-box">
                <Ban size={25} />
                <div>
                  <h3>Booking Cancelled</h3>
                  <p>
                    This test drive booking has been cancelled successfully.
                    You can contact your selected dealer if you need further
                    assistance.
                  </p>
                </div>
              </div>
            )}

            {status === "pending" && (
              <div className="tracking-cancel-action">
                <div>
                  <h3>Want to cancel your booking?</h3>
                  <p>
                    You can cancel your booking while it is still pending.
                  </p>
                </div>

                <button
                  type="button"
                  className="tracking-cancel-btn"
                  onClick={handleCancelBooking}
                  disabled={cancelling}
                >
                  <Ban size={18} />
                  {cancelling ? "Cancelling..." : "Cancel Booking"}
                </button>
              </div>
            )}

            <div className="tracking-timeline-section">
              <div className="tracking-timeline-heading">
                <div className="tracking-timeline-title-icon">
                  <ClipboardCheck size={21} />
                </div>

                <div>
                  <h3>Booking Progress</h3>
                  <p className="tracking-timeline-subtitle">
                    Follow your test drive booking journey.
                  </p>
                </div>
              </div>

              {status === "rejected" && (
                <div className="tracking-rejected-box">
                  <XCircle size={25} />
                  <div>
                    <h3>Booking Not Approved</h3>
                    <p>
                      Unfortunately, your booking could not be approved.
                      Please contact your selected dealer for assistance.
                    </p>
                  </div>
                </div>
              )}

              <div className="tracking-timeline">
                {statusSteps.map((step, index) => {
                  const stepState = getStepState(index);
                  const isRejected = stepState === "step-rejected";

                  return (
                    <div
                      className={`tracking-timeline-step ${stepState}`}
                      key={step.key}
                    >
                      <div className="tracking-timeline-marker">
                        {isRejected ? (
                          <XCircle size={25} />
                        ) : stepState === "step-complete" ? (
                          <CheckCircle2 size={25} />
                        ) : (
                          <Circle size={25} />
                        )}
                      </div>

                      <div className="tracking-timeline-content">
                        <h4>{step.title}</h4>
                        <p>
                          {isRejected
                            ? status === "cancelled"
                              ? "This step was cancelled."
                              : "This step was not approved."
                            : step.description}
                        </p>

                        {index === getStatusStep() &&
                          status !== "rejected" &&
                          status !== "cancelled" && (
                            <span className="tracking-current-label">
                              Current Status
                            </span>
                          )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  );
};

export default TestDriveTracking;
