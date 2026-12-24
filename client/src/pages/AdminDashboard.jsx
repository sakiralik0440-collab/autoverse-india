import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Car,
  Bike,
  CalendarDays,
  CheckCircle,
  Clock,
  XCircle,
  Zap,
  Activity,
  TrendingUp,
  Package,
  Store,
  Tags,
  Image,
  SlidersHorizontal,
  ArrowRight,
  LayoutDashboard,
} from "lucide-react";

import "./AdminDashboard.css";

const API_URL = (import.meta.env.VITE_API_URL || "https://autoverse-india-api.onrender.com")
  .replace(/\/api\/?$/, "");

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("adminToken");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [bookingResponse, vehicleResponse] = await Promise.all([
        fetch(`${API_URL}/api/test-drives`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),

        fetch(`${API_URL}/api/vehicles?page=1&limit=100`),
      ]);

      if (!bookingResponse.ok || !vehicleResponse.ok) {
        throw new Error("Unable to load dashboard data.");
      }

      const bookingResult = await bookingResponse.json();
      const vehicleResult = await vehicleResponse.json();

      setBookings(
        Array.isArray(bookingResult.data) ? bookingResult.data : []
      );

      setVehicles(
        Array.isArray(vehicleResult.data) ? vehicleResult.data : []
      );
    } catch (err) {
      console.error("Dashboard error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  // ADMIN MANAGEMENT NAVIGATION
  const managementItems = [
    {
      title: "Vehicle Management",
      description: "Add, edit and manage your vehicle inventory.",
      icon: Car,
      path: "/admin/vehicles",
    },
    {
      title: "Dealer Management",
      description: "Manage dealers and their information.",
      icon: Store,
      path: "/admin/dealers",
    },
    {
      title: "Brand Management",
      description: "Manage vehicle brands.",
      icon: Tags,
      path: "/admin/brands",
    },
    {
      title: "Image Management",
      description: "Manage vehicle images and galleries.",
      icon: Image,
      path: "/admin/images",
    },
    {
      title: "Specifications",
      description: "Manage vehicle specifications.",
      icon: SlidersHorizontal,
      path: "/admin/specifications",
    },
    {
      title: "Test Drive Requests",
      description: "View and manage customer test drive bookings.",
      icon: CalendarDays,
      path: "/admin/test-drives",
    },
  ];

  // BOOKING ANALYTICS
  const totalBookings = bookings.length;

  const pendingBookings = bookings.filter(
    (item) => item.status === "pending"
  ).length;

  const approvedBookings = bookings.filter(
    (item) => item.status === "approved"
  ).length;

  const completedBookings = bookings.filter(
    (item) => item.status === "completed"
  ).length;

  const cancelledBookings = bookings.filter(
    (item) => item.status === "cancelled"
  ).length;

  const rejectedBookings = bookings.filter(
    (item) => item.status === "rejected"
  ).length;

  const cancellationRate =
    totalBookings > 0
      ? Math.round((cancelledBookings / totalBookings) * 100)
      : 0;

  // MONTHLY BOOKING DATA - LAST 6 MONTHS
  const monthlyBookings = [];

  for (let i = 5; i >= 0; i--) {
    const date = new Date();

    date.setDate(1);
    date.setMonth(date.getMonth() - i);

    const month = date.getMonth();
    const year = date.getFullYear();

    const count = bookings.filter((booking) => {
      if (!booking.createdAt) return false;

      const bookingDate = new Date(booking.createdAt);

      return (
        bookingDate.getMonth() === month &&
        bookingDate.getFullYear() === year
      );
    }).length;

    monthlyBookings.push({
      month: date.toLocaleString("en-IN", { month: "short" }),
      count,
    });
  }

  const maxMonthlyBookings = Math.max(
    ...monthlyBookings.map((item) => item.count),
    1
  );

  // VEHICLE STATISTICS
  const totalVehicles = vehicles.length;

  const carCount = vehicles.filter(
    (vehicle) => vehicle.category?.toLowerCase() === "car"
  ).length;

  const bikeCount = vehicles.filter(
    (vehicle) => vehicle.category?.toLowerCase() === "bike"
  ).length;

  const scooterCount = vehicles.filter(
    (vehicle) => vehicle.category?.toLowerCase() === "scooter"
  ).length;

  const electricCount = vehicles.filter(
    (vehicle) =>
      vehicle.category?.toLowerCase() === "ev" ||
      vehicle.fuelType?.toLowerCase() === "electric"
  ).length;

  const availableCount = vehicles.filter(
    (vehicle) => vehicle.status?.toLowerCase() === "available"
  ).length;

  const upcomingCount = vehicles.filter(
    (vehicle) => vehicle.status?.toLowerCase() === "upcoming"
  ).length;

  const discontinuedCount = vehicles.filter(
    (vehicle) => vehicle.status?.toLowerCase() === "discontinued"
  ).length;

  // RECENT BOOKINGS
  const recentBookings = [...bookings]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    )
    .slice(0, 5);

  const getCustomerName = (booking) =>
    booking.customerName || booking.name || "Customer";

  const getVehicleName = (booking) => {
    if (booking.vehicle?.brand?.name && booking.vehicle?.model) {
      return `${booking.vehicle.brand.name} ${booking.vehicle.model}`;
    }

    return (
      booking.vehicleName ||
      booking.vehicle?.model ||
      "Vehicle"
    );
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusClass = (status) =>
    status?.toLowerCase() || "pending";

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="dashboard-loading">
          Loading dashboard...
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">

      {/* DASHBOARD HEADER */}
      <div className="dashboard-header">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Welcome to your AutoVerse India admin dashboard.</p>
        </div>

        <button
          className="dashboard-refresh-btn"
          onClick={fetchDashboardData}
        >
          <Activity size={17} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="dashboard-error">
          {error}
        </div>
      )}

      {/* ADMIN MANAGEMENT */}
      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>Admin Management</h2>
            <p>Access and manage all website sections.</p>
          </div>

          <LayoutDashboard size={23} />
        </div>

        <div className="admin-management-grid">
          {managementItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                type="button"
                className="admin-management-card"
                key={item.path}
                onClick={() => navigate(item.path)}
              >
                <div className="admin-management-icon">
                  <Icon size={25} />
                </div>

                <div className="admin-management-content">
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>

                <ArrowRight
                  className="admin-management-arrow"
                  size={20}
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* VEHICLE STATISTICS */}
      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>Vehicle Statistics</h2>
            <p>Overview of vehicles in your inventory.</p>
          </div>

          <Package size={23} />
        </div>

        <div className="vehicle-statistics-grid">

          <button
            className="vehicle-stat-card dashboard-clickable-card"
            onClick={() => navigate("/admin/vehicles")}
          >
            <div className="vehicle-stat-icon">
              <Car size={22} />
            </div>
            <span>Total Vehicles</span>
            <strong>{totalVehicles}</strong>
          </button>

          <button
            className="vehicle-stat-card dashboard-clickable-card"
            onClick={() => navigate("/admin/vehicles")}
          >
            <div className="vehicle-stat-icon">
              <Car size={22} />
            </div>
            <span>Cars</span>
            <strong>{carCount}</strong>
          </button>

          <button
            className="vehicle-stat-card dashboard-clickable-card"
            onClick={() => navigate("/admin/vehicles")}
          >
            <div className="vehicle-stat-icon">
              <Bike size={22} />
            </div>
            <span>Bikes</span>
            <strong>{bikeCount}</strong>
          </button>

          <button
            className="vehicle-stat-card dashboard-clickable-card"
            onClick={() => navigate("/admin/vehicles")}
          >
            <div className="vehicle-stat-icon">
              <Bike size={22} />
            </div>
            <span>Scooters</span>
            <strong>{scooterCount}</strong>
          </button>

          <button
            className="vehicle-stat-card dashboard-clickable-card"
            onClick={() => navigate("/admin/vehicles")}
          >
            <div className="vehicle-stat-icon">
              <Zap size={22} />
            </div>
            <span>Electric Vehicles</span>
            <strong>{electricCount}</strong>
          </button>

          <button
            className="vehicle-stat-card dashboard-clickable-card"
            onClick={() => navigate("/admin/vehicles")}
          >
            <div className="vehicle-stat-icon">
              <CheckCircle size={22} />
            </div>
            <span>Available</span>
            <strong>{availableCount}</strong>
          </button>

          <button
            className="vehicle-stat-card dashboard-clickable-card"
            onClick={() => navigate("/admin/vehicles")}
          >
            <div className="vehicle-stat-icon">
              <Clock size={22} />
            </div>
            <span>Upcoming</span>
            <strong>{upcomingCount}</strong>
          </button>

          <button
            className="vehicle-stat-card dashboard-clickable-card"
            onClick={() => navigate("/admin/vehicles")}
          >
            <div className="vehicle-stat-icon">
              <XCircle size={22} />
            </div>
            <span>Discontinued</span>
            <strong>{discontinuedCount}</strong>
          </button>

        </div>
      </section>

      {/* BOOKING ANALYTICS */}
      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>Test Drive Booking Analytics</h2>
            <p>Monitor customer test drive requests.</p>
          </div>

          <TrendingUp size={23} />
        </div>

        <div className="booking-analytics-grid">

          <button
            className="booking-analytics-card dashboard-clickable-card"
            onClick={() => navigate("/admin/test-drives")}
          >
            <CalendarDays size={22} />
            <span>Total Bookings</span>
            <strong>{totalBookings}</strong>
          </button>

          <button
            className="booking-analytics-card dashboard-clickable-card"
            onClick={() => navigate("/admin/test-drives")}
          >
            <Clock size={22} />
            <span>Pending</span>
            <strong>{pendingBookings}</strong>
          </button>

          <button
            className="booking-analytics-card dashboard-clickable-card"
            onClick={() => navigate("/admin/test-drives")}
          >
            <CheckCircle size={22} />
            <span>Approved</span>
            <strong>{approvedBookings}</strong>
          </button>

          <button
            className="booking-analytics-card dashboard-clickable-card"
            onClick={() => navigate("/admin/test-drives")}
          >
            <CheckCircle size={22} />
            <span>Completed</span>
            <strong>{completedBookings}</strong>
          </button>

          <button
            className="booking-analytics-card dashboard-clickable-card"
            onClick={() => navigate("/admin/test-drives")}
          >
            <XCircle size={22} />
            <span>Cancelled</span>
            <strong>{cancelledBookings}</strong>
          </button>

          <button
            className="booking-analytics-card dashboard-clickable-card"
            onClick={() => navigate("/admin/test-drives")}
          >
            <XCircle size={22} />
            <span>Rejected</span>
            <strong>{rejectedBookings}</strong>
          </button>

        </div>

        <div className="booking-cancellation-card">
          <div className="cancellation-card-header">
            <span>Booking Cancellation Rate</span>
            <strong>{cancellationRate}%</strong>
          </div>

          <div className="cancellation-progress">
            <div
              className="cancellation-progress-fill"
              style={{ width: `${cancellationRate}%` }}
            />
          </div>
        </div>

        {/* MONTHLY CHART */}
        <div className="monthly-booking-card">
          <h3>Monthly Booking Activity</h3>

          <div className="monthly-booking-chart">
            {monthlyBookings.map((item, index) => (
              <div
                className="monthly-booking-column"
                key={`${item.month}-${index}`}
              >
                <strong>{item.count}</strong>

                <div className="monthly-booking-bar-wrapper">
                  <div
                    className="monthly-booking-bar"
                    style={{
                      height: `${(item.count / maxMonthlyBookings) * 100}%`,
                    }}
                  />
                </div>

                <span>{item.month}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RECENT BOOKING ACTIVITY */}
      <section className="dashboard-section">

        <div className="dashboard-section-heading">
          <div>
            <h2>Recent Booking Activity</h2>
            <p>Latest 5 customer test drive bookings.</p>
          </div>

          <Activity size={23} />
        </div>

        <div className="recent-bookings-table-wrapper">

          {recentBookings.length === 0 ? (
            <div className="dashboard-empty">
              No booking activity found.
            </div>
          ) : (
            <table className="recent-bookings-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Customer</th>
                  <th>Vehicle</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {recentBookings.map((booking, index) => (
                  <tr key={booking.id || index}>
                    <td>#{booking.id || "N/A"}</td>
                    <td>{getCustomerName(booking)}</td>
                    <td>{getVehicleName(booking)}</td>
                    <td>{formatDate(booking.createdAt)}</td>

                    <td>
                      <span
                        className={`recent-booking-status ${getStatusClass(
                          booking.status
                        )}`}
                      >
                        {booking.status || "pending"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

        </div>

        <button
          type="button"
          className="dashboard-view-all-btn"
          onClick={() => navigate("/admin/test-drives")}
        >
          View All Test Drive Requests
          <ArrowRight size={17} />
        </button>

      </section>
    </div>
  );
};

export default AdminDashboard;
