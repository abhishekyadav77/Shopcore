import { lazy, Suspense, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import MainLayout from "./layouts/MainLayout";
import AdminLayout from "./layouts/AdminLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import LoadingSkeleton from "./components/LoadingSkeleton";
import Home from "./pages/Home";
import Cart from "./pages/Cart";
import Account from "./pages/Account";
import Wishlist from "./pages/Wishlist";
import NotFound from "./pages/NotFound";
import { fetchMe } from "./store/authSlice";
import { fetchCart, resetCart } from "./store/cartSlice";
import { fetchWishlist, resetWishlist } from "./store/wishlistSlice";

const Login = lazy(() => import("./pages/Login"));
const About = lazy(() => import("./pages/About"));
const Register = lazy(() => import("./pages/Register"));
const Orders = lazy(() => import("./pages/Orders"));
const Checkout = lazy(() => import("./pages/Checkout"));
const Products = lazy(() => import("./pages/Products"));
const CategoryPage = lazy(() => import("./pages/CategoryPage"));
const ProductDetails = lazy(() => import("./pages/ProductDetails"));
const Dashboard = lazy(() => import("./admin/AdminRecords").then((module) => ({ default: module.Dashboard })));
const AdminRecords = lazy(() => import("./admin/AdminRecords").then((module) => ({ default: module.AdminRecords })));
const AdminCatalog = lazy(() => import("./admin/AdminCatalog"));

function App() {
  const { pathname } = useLocation();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  // Runs once on app load: the frontend has no way to know if the httpOnly
  // JWT cookie is still valid except by asking the backend.
  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

  // Cart and wishlist are per-user and require auth, so they're fetched only
  // once we actually know who's logged in (after fetchMe resolves, or right
  // after a fresh login) — and reset the instant there's no user (logout, or
  // none to begin with), so nothing from a previous session lingers.
  useEffect(() => {
    if (user) {
      dispatch(fetchCart());
      dispatch(fetchWishlist());
    } else {
      dispatch(resetCart());
      dispatch(resetWishlist());
    }
  }, [user, dispatch]);

  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<Suspense fallback={<LoadingSkeleton label="Loading about page…" className="surface panel" />}><About /></Suspense>} />
        <Route path="/login" element={<Suspense fallback={<LoadingSkeleton label="Loading login…" className="surface panel" />}><Login /></Suspense>} />
        <Route path="/register" element={<Suspense fallback={<LoadingSkeleton label="Loading registration…" className="surface panel" />}><Register /></Suspense>} />
        <Route path="/forgot-password" element={<Account key="forgot" mode="forgot" />} />
        <Route path="/reset-password/:token" element={<Account key="reset" mode="reset" />} />
        <Route path="/verify-email/:token" element={<Account key="verify" mode="verify" />} />
        <Route path="/products" element={<Suspense fallback={<LoadingSkeleton label="Loading products…" className="surface panel" />}><Products /></Suspense>} />
        <Route path="/products/:slug" element={<Suspense fallback={<LoadingSkeleton label="Loading product…" className="surface panel" />}><ProductDetails /></Suspense>} />
        <Route path="/category/:slug" element={<Suspense fallback={<LoadingSkeleton label="Loading category…" className="surface panel" />}><CategoryPage /></Suspense>} />

        <Route element={<ProtectedRoute />}>
          <Route path="/account" element={<Account key="account" mode="account" />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Suspense fallback={<LoadingSkeleton label="Loading checkout…" className="surface panel" />}><Checkout /></Suspense>} />
          <Route path="/orders" element={<Suspense fallback={<LoadingSkeleton label="Loading orders…" className="surface panel" />}><Orders /></Suspense>} />
          <Route path="/orders/:id" element={<Suspense fallback={<LoadingSkeleton label="Loading orders…" className="surface panel" />}><Orders /></Suspense>} />
          <Route path="/wishlist" element={<Wishlist />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<AdminCatalog key="products" section="products" />} />
          <Route path="categories" element={<AdminCatalog key="categories" section="categories" />} />
          <Route path="coupons" element={<AdminCatalog key="coupons" section="coupons" />} />
          <Route path="orders" element={<AdminRecords key="orders" section="orders" />} />
          <Route path="customers" element={<AdminRecords key="customers" section="customers" />} />
          <Route path="reviews" element={<AdminRecords key="reviews" section="reviews" />} />
          <Route path="change-password" element={<Account key="admin-password" mode="adminPassword" />} />        </Route>
      </Route>
    </Routes>
  );
}

export default App;
