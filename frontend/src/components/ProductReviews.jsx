import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "../services/api";
import useApi from "../hooks/useApi";
import ErrorState from "./ErrorState";
import LoadingSkeleton from "./LoadingSkeleton";

function ReviewForm({ review, path, onSaved }) {
  const [rating, setRating] = useState(review?.rating ?? 5);
  const [comment, setComment] = useState(review?.comment ?? "");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function save(event) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      if (event.nativeEvent.submitter?.value === "delete") await api.delete(path);
      else await api.put(path, { rating, comment });
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={save} className="surface panel grid gap-3 max-w-lg">
      <h3 className="font-semibold">{review ? "Edit your review" : "Write a review"}</h3>
      {review?.isVisible === false && <p className="text-sm">Your review is hidden by a moderator.</p>}
      <label>Rating <select value={rating} onChange={(event) => setRating(Number(event.target.value))} className="field">
        {[5, 4, 3, 2, 1].map((score) => <option key={score}>{score}</option>)}
      </select></label>
      <label>Comment <textarea className="field block mt-1 w-full" maxLength={2000} rows={3} value={comment} onChange={(event) => setComment(event.target.value)} /></label>
      <div className="flex gap-3">
        <button className="button button-primary" disabled={pending}>Save review</button>
        {review && <button className="button" value="delete" disabled={pending}>Delete review</button>}
      </div>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

export default function ProductReviews({ productId }) {
  const { pathname, search } = useLocation();
  const path = "/reviews/" + productId;
  const userId = useSelector((state) => state.auth.user?.id);
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi(() => api.get(path, { params: { page } }).then((res) => res.data), [path, page]);
  const mine = useApi(() => userId ? api.get(path + "/me").then((res) => res.data.data.review) : Promise.resolve(null), [path, userId]);
  return (
    <section className="surface panel mt-6 space-y-5">
      <h2 className="section-title">Customer reviews</h2>
      {loading && <LoadingSkeleton label="Loading reviews…" lines={2} />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data?.data.length === 0 && <p>No reviews yet.</p>}
      {data?.data.map((review) => (
        <article key={review._id} className="border-b border-gray-200 pb-3">
          <p className="font-medium">{review.user?.name || "Customer"} · {review.rating}/5</p>
          {review.verifiedPurchase && <p className="text-sm text-gray-600">Verified purchase</p>}
          <p className="whitespace-pre-wrap break-words">{review.comment}</p>
        </article>
      ))}
      <div className="flex gap-4">
        {page > 1 && <button onClick={() => setPage(page - 1)} className="text-link">Previous reviews</button>}
        {page < data?.meta?.totalPages && <button onClick={() => setPage(page + 1)} className="text-link">More reviews</button>}
      </div>
      {userId ? (
        mine.error ? <ErrorState message={mine.error} onRetry={mine.reload} /> : !mine.loading &&
          <ReviewForm review={mine.data} path={path + "/me"} onSaved={() => { reload(); mine.reload(); }} />
      ) : <Link to="/login" state={{ from: pathname + search }} className="text-link">Log in to review this product</Link>}
    </section>
  );
}
