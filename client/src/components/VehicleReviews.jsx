import { useEffect, useState } from "react";
import axios from "axios";
import { Star } from "lucide-react";
import "./VehicleReviews.css";

const API_URL = "https://autoverse-india-api.onrender.com/api/reviews";

const VehicleReviews = ({ vehicleId }) => {
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const fetchReviews = async () => {
    try {
      const response = await axios.get(`${API_URL}/${vehicleId}`);

      setReviews(response.data.reviews || []);
      setAverageRating(response.data.averageRating || 0);
      setTotalReviews(response.data.totalReviews || 0);
    } catch (error) {
      console.error("Review Fetch Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (vehicleId) fetchReviews();
  }, [vehicleId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!name.trim() || !comment.trim()) {
      setMessage("Please fill all fields.");
      return;
    }

    try {
      setSubmitting(true);

      await axios.post(API_URL, {
        vehicleId: Number(vehicleId),
        name,
        rating,
        comment
      });

      setMessage("Review submitted successfully!");
      setName("");
      setComment("");
      setRating(5);

      await fetchReviews();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to submit review."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="vehicle-reviews">
      <div className="reviews-heading">
        <span>SHARE YOUR EXPERIENCE</span>
        <h2>Customer Reviews</h2>

        <div className="rating-summary">
          <h3>{averageRating.toFixed(1)}</h3>

          <div>
            <div className="review-stars">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={20}
                  fill={star <= Math.round(averageRating) ? "#ffb800" : "none"}
                  color="#ffb800"
                />
              ))}
            </div>
            <p>{totalReviews} Reviews</p>
          </div>
        </div>
      </div>

      <form className="review-form" onSubmit={handleSubmit}>
        <h3>Write a Review</h3>

        <label>Your Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your name"
          maxLength={100}
          required
        />

        <label>Your Rating</label>
        <div className="rating-input">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              size={30}
              fill={star <= rating ? "#ffb800" : "none"}
              color="#ffb800"
              onClick={() => setRating(star)}
            />
          ))}
        </div>

        <label>Your Review</label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your experience..."
          maxLength={2000}
          rows={4}
          required
        />

        {message && <p className="review-message">{message}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit Review"}
        </button>
      </form>

      <div className="reviews-list">
        <h3>Recent Reviews</h3>

        {loading ? (
          <p>Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <p>No reviews yet. Be the first to review!</p>
        ) : (
          reviews.map((review) => (
            <div className="review-card" key={review.id}>
              <div className="review-card-header">
                <h4>{review.name}</h4>
                <span>
                  {new Date(review.createdAt).toLocaleDateString()}
                </span>
              </div>

              <div className="review-stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={16}
                    fill={star <= review.rating ? "#ffb800" : "none"}
                    color="#ffb800"
                  />
                ))}
              </div>

              <p>{review.comment}</p>
            </div>
          ))
        )}
      </div>
    </section>
  );
};

export default VehicleReviews;