import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchWishlist, removeFromWishlist, moveToCart } from "../store/wishlistSlice";
import useDocumentTitle from "../hooks/useDocumentTitle";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import PriceTag from "../components/PriceTag";
import { optimizeImage } from "../utils/image";
import { isOutOfStock } from "../utils/format";

function WishlistSkeleton() {
  return (
    <div className="catalog-grid motion-safe:animate-pulse" aria-hidden="true">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="surface overflow-hidden">
          <div className="aspect-square bg-gray-200" />
          <div className="p-3 flex flex-col gap-2">
            <div className="h-4 w-4/5 bg-gray-200 rounded" />
            <div className="h-4 w-1/2 bg-gray-200 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

function WishlistCard({ item }) {
  const dispatch = useDispatch();
  const pending = useSelector((state) => state.wishlist.pendingProductIds.includes(item._id));
  const [moveError, setMoveError] = useState(null);

  const image = item.images?.[0]?.url;
  const needsVariant = item.variants?.length > 0;
  const outOfStock = !item.isActive || isOutOfStock(item);

  const handleMoveToCart = async () => {
    setMoveError(null);
    try {
      await dispatch(moveToCart({ productId: item._id })).unwrap();
    } catch (err) {
      setMoveError(err);
    }
  };

  return (
    <div className="surface flex flex-col">
      <Link to={`/products/${item.slug}`} className="product-image">
        {image ? (
          <img src={optimizeImage(image, 500)} alt={item.name} loading="lazy" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-600 text-sm">No image</div>
        )}
        {!item.isActive && (
          <span className="absolute top-2 left-2 bg-gray-900 text-white text-xs font-medium px-2 py-1 rounded">
            No longer available
          </span>
        )}
      </Link>

      <div className="p-3 flex flex-col gap-2 flex-1">
        <Link to={`/products/${item.slug}`} className="text-sm font-semibold text-gray-900 hover:underline line-clamp-2 break-words">
          {item.name}
        </Link>
        <PriceTag price={item.price} discountPrice={item.discountPrice} />

        {moveError && <p className="text-xs text-red-600">{moveError}</p>}

        <div className="mt-auto flex flex-col gap-2">
          {item.isActive && (
            <button
              type="button"
              onClick={handleMoveToCart}
              disabled={pending || outOfStock || needsVariant}
              className="button button-primary"
            >
              {outOfStock ? "Out of stock" : needsVariant ? "Select options to add" : pending ? "Moving…" : "Move to cart"}
            </button>
          )}
          <button
            type="button"
            onClick={() => dispatch(removeFromWishlist(item._id))}
            disabled={pending}
            className="text-link danger-link text-xs disabled:opacity-50"
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
}

export default function WishlistPage() {
  useDocumentTitle("Wishlist");
  const dispatch = useDispatch();
  const { wishlist, status, error } = useSelector((state) => state.wishlist);

  // Same reasoning as Cart.jsx: don't assume App.jsx's effect already ran —
  // a direct deep link to /wishlist needs this page to fetch its own data.
  useEffect(() => {
    if (status === "idle") dispatch(fetchWishlist());
  }, [status, dispatch]);

  if ((status === "loading" || status === "idle") && !wishlist) return <WishlistSkeleton />;
  if (status === "failed" && !wishlist) return <ErrorState message={error} onRetry={() => dispatch(fetchWishlist())} />;

  const items = wishlist?.items || [];
  if (items.length === 0) {
    return (
      <EmptyState
        title="Your wishlist is empty"
        message="Save products you're interested in to find them here later."
        action={<Link to="/products" className="button button-primary">Browse products</Link>}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="page-title">Your wishlist</h1>
      <div className="catalog-grid">
        {items.map((item) => (
          <WishlistCard key={item._id} item={item} />
        ))}
      </div>
    </div>
  );
}