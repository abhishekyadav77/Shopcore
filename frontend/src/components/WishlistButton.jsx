import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addToWishlist, removeFromWishlist } from "../store/wishlistSlice";

// Heart toggle used on both ProductCard (overlay) and ProductDetailsView
// (inline). `variant="overlay"` positions it absolutely over a product image;
// `variant="inline"` is a normal flow element with a visible label.
export default function WishlistButton({ productId, variant = "overlay" }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const [error, setError] = useState(null);
  const user = useSelector((state) => state.auth.user);
  const items = useSelector((state) => state.wishlist.wishlist?.items);
  const pending = useSelector((state) => state.wishlist.pendingProductIds.includes(productId));

  const isSaved = !!items?.some((i) => i._id === productId);

  const handleClick = async () => {
    if (!user) {
      navigate("/login", { state: { from: pathname + search } });
      return;
    }
    if (pending) return;
    setError(null);
    try {
      await dispatch(isSaved ? removeFromWishlist(productId) : addToWishlist(productId)).unwrap();
    } catch (err) {
      setError(err);
    }
  };

  const label = isSaved ? "Remove from wishlist" : "Add to wishlist";

  const inline = variant === "inline";

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        aria-label={label}
        aria-pressed={isSaved}
        className={inline ? "button" : "button absolute top-1.5 right-1.5 z-10 size-10 rounded-full p-0 text-lg leading-none"}
      >
        <span aria-hidden="true" className={isSaved ? "text-red-600" : "text-gray-700"}>
          {isSaved ? "♥" : "♡"}
        </span>
        {inline && label}
      </button>
      {error && <p role="alert" className={`text-xs text-red-700 ${inline ? "basis-full" : "surface absolute top-12 inset-x-1.5 z-10 p-2"}`}>{error}</p>}
    </>
  );
}
