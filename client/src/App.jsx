import {
  BrowserRouter,
  Routes,
  Route,
  useLocation
} from "react-router-dom";

import Navbar from "./components/NavbarNew";

import Home from "./pages/Home";
import VehicleCategory from "./pages/VehicleCategory";
import VehicleDetails from "./pages/VehicleDetails";
import VehicleComparison from "./pages/VehicleComparison";
import VehicleStatus from "./pages/VehicleStatus";

import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import ProtectedAdminRoute from "./components/ProtectedAdminRoute";
import AdminVehicles from "./pages/AdminVehicles";
import AdminEditVehicle from "./pages/AdminEditVehicle";
import AdminAddVehicle from "./pages/AdminAddVehicle";
import AdminBrands from "./pages/AdminBrands";
import AdminImages from "./pages/AdminImages";
import AdminSpecifications from "./pages/AdminSpecifications";
import AdminDealers from "./pages/AdminDealers";
import AdminTestDrives from "./pages/AdminTestDrives";

import TestDriveTracking from "./pages/TestDriveTracking";

function AppContent() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");

  return (
    <>
      {!isAdminRoute && <Navbar />}

      <Routes>
        {/* PUBLIC WEBSITE ROUTES */}
        <Route path="/" element={<Home />} />

        <Route
          path="/bikes"
          element={<VehicleCategory category="bike" />}
        />

        <Route
          path="/cars"
          element={<VehicleCategory category="car" />}
        />

        <Route
          path="/scooters"
          element={<VehicleCategory category="scooter" />}
        />

        <Route
          path="/electric-vehicles"
          element={<VehicleCategory category="ev" />}
        />

        <Route
          path="/vehicles/:status"
          element={<VehicleStatus />}
        />

        <Route
          path="/vehicle/:id"
          element={<VehicleDetails />}
        />

        <Route
          path="/compare"
          element={<VehicleComparison />}
        />

        {/* ADMIN LOGIN */}
        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        {/* ADMIN DASHBOARD */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedAdminRoute>
              <AdminDashboard />
            </ProtectedAdminRoute>
          }
        />

        <Route
          path="/track-test-drive"
          element={<TestDriveTracking />}
        />

        <Route
          path="/admin/test-drives"
          element={
            <ProtectedAdminRoute>
              <AdminTestDrives />
            </ProtectedAdminRoute>
          }
        />

        {/* ADMIN DEALERS */}
        <Route
          path="/admin/dealers"
          element={
            <ProtectedAdminRoute>
              <AdminDealers />
            </ProtectedAdminRoute>
          }
        />

        {/* ADMIN VEHICLES */}
        <Route
          path="/admin/vehicles"
          element={
            <ProtectedAdminRoute>
              <AdminVehicles />
            </ProtectedAdminRoute>
          }
        />

        <Route
          path="/admin/vehicles/add"
          element={
            <ProtectedAdminRoute>
              <AdminAddVehicle />
            </ProtectedAdminRoute>
          }
        />

        <Route
          path="/admin/vehicles/edit/:id"
          element={
            <ProtectedAdminRoute>
              <AdminEditVehicle />
            </ProtectedAdminRoute>
          }
        />

        {/* ADMIN BRANDS */}
        <Route
          path="/admin/brands"
          element={
            <ProtectedAdminRoute>
              <AdminBrands />
            </ProtectedAdminRoute>
          }
        />

        {/* ADMIN IMAGES */}
        <Route
          path="/admin/images"
          element={
            <ProtectedAdminRoute>
              <AdminImages />
            </ProtectedAdminRoute>
          }
        />

        {/* ADMIN SPECIFICATIONS */}
        <Route
          path="/admin/specifications"
          element={
            <ProtectedAdminRoute>
              <AdminSpecifications />
            </ProtectedAdminRoute>
          }
        />
      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;