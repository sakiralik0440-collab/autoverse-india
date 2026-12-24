import { useEffect, useState } from "react";
import "./AdminTestDrives.css";

const API_URL = (import.meta.env.VITE_API_URL || "https://autoverse-india-api.onrender.com")
  .replace(/\/api\/?$/, "");

function AdminTestDrives() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const token = localStorage.getItem("adminToken");

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/test-drives`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load requests");
      }

      setRequests(result.data || []);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      setUpdatingId(id);
      setError("");

      const response = await fetch(
        `${API_URL}/api/test-drives/${id}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Status update failed");
      }

      setRequests((previous) =>
        previous.map((request) =>
          request.id === id ? result.data : request
        )
      );
    } catch (err) {
      setError(err.message || "Status update failed");
    } finally {
      setUpdatingId(null);
    }
  };

  const deleteRequest = async (id) => {
    if (!window.confirm("Are you sure you want to delete this request?")) {
      return;
    }

    try {
      setDeletingId(id);
      setError("");

      const response = await fetch(`${API_URL}/api/test-drives/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Delete failed");
      }

      setRequests((previous) =>
        previous.filter((request) => request.id !== id)
      );
    } catch (err) {
      setError(err.message || "Delete failed");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredRequests =
    filter === "all"
      ? requests
      : requests.filter((request) => request.status === filter);

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatDateTime = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return <div className="admin-test-drive-page">Loading requests...</div>;
  }

  return (
    <div className="admin-test-drive-page">
      <div className="test-drive-header">
        <div>
          <span className="test-drive-eyebrow">ADMIN MANAGEMENT</span>
          <h1>Test Drive Requests</h1>
          <p>Manage customer test drive bookings.</p>
        </div>

        <button className="test-drive-refresh" onClick={fetchRequests}>
          ↻ Refresh
        </button>
      </div>

      <div className="test-drive-stats">
        <div className="test-drive-stat">
          <span>Total Requests</span>
          <strong>{requests.length}</strong>
        </div>

        <div className="test-drive-stat">
          <span>Pending</span>
          <strong>
            {requests.filter((r) => r.status === "pending").length}
          </strong>
        </div>

        <div className="test-drive-stat">
          <span>Approved</span>
          <strong>
            {requests.filter((r) => r.status === "approved").length}
          </strong>
        </div>

        <div className="test-drive-stat">
          <span>Completed</span>
          <strong>
            {requests.filter((r) => r.status === "completed").length}
          </strong>
        </div>

        <div className="test-drive-stat cancelled-stat">
          <span>Cancelled</span>
          <strong>
            {requests.filter((r) => r.status === "cancelled").length}
          </strong>
        </div>
      </div>

      <div className="test-drive-toolbar">
        <h2>Booking List</h2>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label="Filter requests by status"
        >
          <option value="all">All Requests</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {error && <div className="test-drive-error">{error}</div>}

      {filteredRequests.length === 0 ? (
        <div className="test-drive-empty">
          <span>📅</span>
          <h3>No test drive requests found</h3>
          <p>Customer bookings will appear here.</p>
        </div>
      ) : (
        <div className="test-drive-table-wrapper">
          <table className="test-drive-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Customer</th>
                <th>Vehicle</th>
                <th>Dealer</th>
                <th>Preferred Date</th>
                <th>Booking Created</th>
                <th>Message</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredRequests.map((request) => (
                <tr key={request.id}>
                  <td>#{request.id}</td>

                  <td>
                    <strong>{request.customerName}</strong>
                    <small>{request.phone}</small>
                    {request.email && <small>{request.email}</small>}
                  </td>

                  <td>
                    {request.vehicle?.brandName || request.vehicle?.brand || ""}
                    {" "}
                    {request.vehicle?.name ||
                      request.vehicle?.model ||
                      `#${request.vehicleId}`}
                  </td>

                  <td>
                    <strong>{request.dealer?.name || "Dealer"}</strong>
                    <small>{request.dealer?.city || ""}</small>
                  </td>

                  <td>
                    {formatDate(request.preferredDate)}
                    <small>
                      {request.preferredTime || "Time not specified"}
                    </small>
                  </td>

                  <td>{formatDateTime(request.createdAt)}</td>

                  <td>
                    {request.message?.trim() || "No additional message"}
                  </td>

                  <td>
                    <span
                      className={`test-drive-status ${request.status}`}
                    >
                      {request.status}
                    </span>
                  </td>

                  <td>
                    <div className="test-drive-actions">
                      <select
                        value={request.status}
                        disabled={
                          request.status === "cancelled" ||
                          updatingId === request.id ||
                          deletingId === request.id
                        }
                        onChange={(e) =>
                          updateStatus(request.id, e.target.value)
                        }
                        aria-label={`Update status for ${request.customerName}`}
                      >
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                        <option value="completed">Completed</option>
                        {request.status === "cancelled" && (
                          <option value="cancelled">Cancelled</option>
                        )}
                      </select>

                      <button
                        className="test-drive-delete"
                        disabled={
                          deletingId === request.id ||
                          updatingId === request.id
                        }
                        onClick={() => deleteRequest(request.id)}
                      >
                        {deletingId === request.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>

                    {request.status === "cancelled" && (
                      <small className="cancelled-note">
                        Cancelled by customer
                      </small>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminTestDrives;
