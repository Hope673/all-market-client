import { useEffect, lazy, Suspense } from "react";
import { Routes, Route } from "react-router";
import { useDispatch, useSelector } from "react-redux";

// Existing pages
import PublicShop from "./pages/shop/PublicShop";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import Landing from "./pages/Landing";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Marketplace from "./pages/Marketplace";
import ProductDetails from "./pages/ProductDetails";
const Cart = lazy(() => import("./pages/Cart"));
import Layout from "./components/Layout";

// Seller pages
const SellerSetup = lazy(() => import("./pages/seller/SellerSetup"));
const SellerDashboard = lazy(() => import("./pages/seller/SellerDashboard"));
const CreateProduct = lazy(() => import("./pages/seller/CreateProduct"));
const MyProducts = lazy(() => import("./pages/seller/MyProducts"));
const EditProduct = lazy(() => import("./pages/seller/EditProduct"));
const SellerAnalytics = lazy(() => import("./pages/seller/SellerAnalytics"));
const SellerOrders = lazy(() => import("./pages/seller/SellerOrders"));
const SellerSettings = lazy(() => import("./pages/seller/SellerSettings"));
const AccountSettings = lazy(() => import("./pages/AccountSettings"));
// Admin pages
const AdminProducts = lazy(() => import("./pages/admin/AdminProducts"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminOrders = lazy(() => import("./pages/admin/AdminOrders"));
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"));
// Public shop
const BuyerDashboard = lazy(() => import("./pages/BuyerDashboard"));
const BuyerOrders = lazy(() => import("./pages/BuyerOrders"));
const Wishlist = lazy(() => import("./pages/Wishlist"));
import {
  fetchWishlist,
  clearWishlist,
} from "./features/wishlist/wishlistSlice";
// Authentication
import { initializeAuth } from "./features/auth/authSlice";
import ProtectedRoute from "./components/auth/ProtectedRoute";
const Checkout = lazy(() => import("./pages/Checkout"));
import { fetchCart, clearCart } from "./features/cart/cartSlice";
import {
  fetchUnreadCount,
  resetNotifications,
} from "./features/notifications/notificationSlice";
const Notifications = lazy(() => import("./pages/Notifications"));

const App = () => {
  const dispatch = useDispatch();

  const { user, isAuthenticated, isInitialized } = useSelector(
    (state) => state.auth,
  );
  const userId = user?._id || user?.id;

  // INITIALIZE AUTHENTICATION
  useEffect(() => {
    dispatch(initializeAuth());
  }, [dispatch]);

  // INITIALIZE CART
  useEffect(() => {
    dispatch(clearCart());

    if (isInitialized && isAuthenticated && user?.role === "buyer") {
      dispatch(fetchCart());
    }
  }, [dispatch, isInitialized, isAuthenticated, userId, user?.role]);

  // INITIALIZE NOTIFICATIONS
  useEffect(() => {
    dispatch(resetNotifications());

    if (!isInitialized || !isAuthenticated || !userId) {
      return;
    }

    dispatch(fetchUnreadCount());

    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        dispatch(fetchUnreadCount());
      }
    }, 30000);

    return () => {
      clearInterval(interval);
      dispatch(resetNotifications());
    };
  }, [dispatch, isInitialized, isAuthenticated, userId]);

  // INITIALIZE WISHLIST
  useEffect(() => {
    dispatch(clearWishlist());

    if (isInitialized && isAuthenticated && user?.role === "buyer") {
      dispatch(fetchWishlist());
    }

    return () => {
      dispatch(clearWishlist());
    };
  }, [dispatch, isInitialized, isAuthenticated, userId, user?.role]);

  return (
    <div className="min-h-screen">
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center">
            Loading All Market...
          </div>
        }
      >
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/shop" element={<Marketplace />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/shops/:slug" element={<PublicShop />} />

          <Route
            element={
              <ProtectedRoute
                allowedRoles={["buyer", "seller", "super_admin"]}
              />
            }
          >
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/settings" element={<AccountSettings />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["buyer"]} />}>
            <Route path="/dashboard" element={<BuyerDashboard />} />
            <Route path="/dashboard/orders" element={<BuyerOrders />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/dashboard/wishlist" element={<Wishlist />} />
          </Route>
          {/* Buyer routes */}

          {/* Seller routes */}
          <Route element={<ProtectedRoute allowedRoles={["seller"]} />}>
            <Route path="/seller" element={<SellerDashboard />} />
            <Route path="/seller/setup" element={<SellerSetup />} />
            <Route path="/seller/products" element={<MyProducts />} />
            <Route path="/seller/products/new" element={<CreateProduct />} />
            <Route path="/seller/orders" element={<SellerOrders />} />
            <Route path="/seller/products/:id/edit" element={<EditProduct />} />
            <Route path="/seller/analytics" element={<SellerAnalytics />} />
            <Route path="/seller/settings" element={<SellerSettings />} />
          </Route>

          {/* Super Admin routes */}
          <Route element={<ProtectedRoute allowedRoles={["super_admin"]} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/products" element={<AdminProducts />} />
            <Route path="/admin/orders" element={<AdminOrders />} />
            <Route path="/admin/users" element={<AdminUsers />} />
          </Route>
          <Route path="*" element={<NotFound />} />
          {/* Existing layout route */}
          <Route element={<Layout />}>
            <Route path="/store" element={<Home />} />
          </Route>
        </Routes>
      </Suspense>
    </div>
  );
};

export default App;
