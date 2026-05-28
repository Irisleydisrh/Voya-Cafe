import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import CartDrawer from "./components/CartDrawer";
import PWAInstallBanner from "./components/PWAInstallBanner";
import HomePage from "./pages/HomePage";
import MenuPage from "./pages/MenuPage";
import AboutPage from "./pages/AboutPage";
import ReviewsPage from "./pages/ReviewsPage";
import ReservationsPage from "./pages/ReservationsPage";
import OrderStatusPage from "./pages/OrderStatusPage";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminMenu from "./pages/admin/AdminMenu";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminReviews from "./pages/admin/AdminReviews";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminReservationConfig from "./pages/admin/AdminReservationConfig";
import AdminPreview from "./pages/admin/AdminPreview";
import ResetPassword from "./pages/admin/ResetPassword";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  const [cartOpen, setCartOpen] = useState(false);

  return (
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={
              <>
                <Navbar onCartOpen={() => setCartOpen(true)} />
                <HomePage />
              </>
            } />
            <Route path="/menu" element={
              <>
                <Navbar onCartOpen={() => setCartOpen(true)} />
                <MenuPage />
              </>
            } />
            <Route path="/nosotros" element={
              <>
                <Navbar onCartOpen={() => setCartOpen(true)} />
                <AboutPage />
              </>
            } />
            <Route path="/resenas" element={
              <>
                <Navbar onCartOpen={() => setCartOpen(true)} />
                <ReviewsPage />
              </>
            } />
            <Route path="/reservaciones" element={
              <>
                <Navbar onCartOpen={() => setCartOpen(true)} />
                <ReservationsPage />
              </>
            } />
            <Route path="/consultar-pedido" element={
              <>
                <Navbar onCartOpen={() => setCartOpen(true)} />
                <OrderStatusPage />
              </>
            } />
            {/* Admin Routes */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/reset-password/:token" element={<ResetPassword />} />
            <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
              <Route index element={<AdminDashboard />} />
              <Route path="menu" element={<AdminMenu />} />
              <Route path="pedidos" element={<AdminOrders />} />
              <Route path="resenas" element={<AdminReviews />} />
              <Route path="configuracion" element={<AdminSettings />} />
              <Route path="capacidad" element={<AdminReservationConfig />} />
              <Route path="preview" element={<AdminPreview />} />
            </Route>
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
          <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
          <PWAInstallBanner />
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
