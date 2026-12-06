import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addToWishlist, removeFromWishlist } from "../store/wishlistSlice";

// Heart toggle used on both ProductCard (overlay) and ProductDetailsView
// (inline). `variant="overlay"` positions it absolutely over a product image;
// `variant="inline"` is a normal flow element with a visible label.
export default function WishlistButton({ productId, variant = "overlay" }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const items = useSelector((state) => state.wishlist.wishlist?.items);
  const pending = useSelector((state) => state.wishlist.pendingProductIds.includes(productId));

  const isSaved = !!items?.some((i) => i._id === productId);

  const handleClick = () => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (pending) return;
    dispatch(isSaved ? removeFromWishlist(productId) : addToWishlist(productId));
  };

  const label = isSaved ? "Remove from wishlist" : "Add to wishlist";

  if (variant === "inline") {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        aria-pressed={isSaved}
        className="button"
      >
        <span aria-hidden="true">{isSaved ? "♥" : "♡"}</span>
        {label}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      aria-label={label}
      aria-pressed={isSaved}
      className="button absolute top-1.5 right-1.5 z-10 size-10 rounded-full p-0 text-lg leading-none"
    >
      <span aria-hidden="true" className={isSaved ? "text-red-600" : "text-gray-700"}>
        {isSaved ? "♥" : "♡"}
      </span>
    </button>
  );
}