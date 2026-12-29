import { Navigate, Outlet, useLocation } from "react-router";
import { useSelector } from "react-redux";

function ProtectedRoute({ allowedRoles }) {
  const { user, isAuthenticated, isInitialized } = useSelector(
    (state) => state.auth,
  );

  const location = useLocation();

  if (!isInitialized) {
    return <div>Loading All Market...</div>;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    const dashboard = {
      buyer: "/dashboard",
      seller: "/seller",
      super_admin: "/admin",
    };

    return <Navigate to={dashboard[user.role] || "/"} replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
