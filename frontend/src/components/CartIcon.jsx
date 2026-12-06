import { NavLink, useMatch } from "react-router-dom";
import { useSelector } from "react-redux";

export default function CartIcon() {
  const itemCount = useSelector((state) => state.cart.cart?.itemCount || 0);

  const inCheckout = Boolean(useMatch("/checkout"));

  return (
    <NavLink to="/cart" className="nav-link" data-section-active={inCheckout || undefined} aria-label={`Cart, ${itemCount} item${itemCount === 1 ? "" : "s"}`}>
      Cart
      {itemCount > 0 && (
        <span className="nav-count">
          {itemCount > 99 ? "99+" : itemCount}
        </span>
      )}
    </NavLink>
  );
}