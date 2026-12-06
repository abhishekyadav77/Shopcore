import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";

export default function WishlistIcon() {
  const itemCount = useSelector((state) => state.wishlist.wishlist?.itemCount || 0);

  return (
    <NavLink to="/wishlist" className="nav-link" aria-label={`Wishlist, ${itemCount} item${itemCount === 1 ? "" : "s"}`}>
      Wishlist
      {itemCount > 0 && (
        <span className="nav-count">
          {itemCount > 99 ? "99+" : itemCount}
        </span>
      )}
    </NavLink>
  );
}