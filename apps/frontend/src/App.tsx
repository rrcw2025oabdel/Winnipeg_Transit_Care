
import {
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";

import { useAuth } from "@clerk/react";

import CreateComplaint from "./components/features/CreateComplaint/CreateComplaint";
import ViewMyComplaints from "./components/features/ViewMyComplaints/ViewMyComplaints";
import BusRoutes from "./components/features/busroutes/busRoutes";
import AdminDashboard from "./components/features/AdminDashboard/AdminDashboard";
import AdminRoute from "./components/auth/AdminRoute";
import Layout from "./components/layout/Layout";

import "./App.css";

function ProtectedRoute() {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return <p>Loading authentication...</p>;
  }

  if (!isSignedIn) {
    return <Navigate to="/routes" replace />;
  }

  return <Outlet />;
}

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<BusRoutes />} />

        <Route
          path="/routes"
          element={<BusRoutes />}
        />

        <Route element={<ProtectedRoute />}>
          <Route
            path="/complaints/new"
            element={<CreateComplaint />}
          />

          <Route
            path="/complaints"
            element={<ViewMyComplaints />}
          />

          <Route element={<AdminRoute />}>
            <Route
              path="/admin"
              element={<AdminDashboard />}
            />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
