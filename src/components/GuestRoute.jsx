import { Navigate, Outlet } from "react-router";
import { useSelector } from "react-redux";

function GuestRoute() {
  const { user, isAuthenticated, isInitialized } = useSelector(
    (state) => state.auth,
  );

  if (!isInitialized) {
    return <div>Loading All Market...</div>;
  }

  if (isAuthenticated && user) {
    const dashboard = {
      buyer: "/dashboard",
      seller: "/seller",
      super_admin: "/admin",
    };

    return <Navigate to={dashboard[user.role] || "/"} replace />;
  }

  return <Outlet />;
}

export default GuestRoute;
