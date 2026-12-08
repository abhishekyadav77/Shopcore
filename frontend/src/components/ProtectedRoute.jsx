import { useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import LoadingSkeleton from "./LoadingSkeleton";

export default function ProtectedRoute({ allowedRoles }) {
  const location = useLocation();
  const { user, checkedSession } = useSelector((state) => state.auth);

  if (!checkedSession) return <LoadingSkeleton label="Checking your session…" className="surface panel max-w-xl mx-auto mt-5" />;

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />;

  return <Outlet />;
}