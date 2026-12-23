import {
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

// Public Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Menu from "./pages/Menu";

// Customer Pages
import CustomerDashboard from "./pages/CustomerDashboard";
import Cart from "./pages/Cart";
import MyOrders from "./pages/MyOrders";
import Reservations from "./pages/Reservations";

// Staff Pages
import StaffDashboard from "./pages/StaffDashboard";
import ManageMenu from "./pages/ManageMenu";
import ManageCategories from "./pages/ManageCategories";
import StaffOrders from "./pages/StaffOrders";
import StaffReservations from "./pages/StaffReservations";

import "./App.css";

function App() {

    return (
        <>

            <Navbar />

            <Routes>

                <Route path="/" element={<Home />} />
                <Route path="/menu" element={<Menu />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Customer Routes */}

                <Route
                    path="/customer/dashboard"
                    element={
                        <ProtectedRoute role="customer">
                            <CustomerDashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/cart"
                    element={
                        <ProtectedRoute role="customer">
                            <Cart />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/my-orders"
                    element={
                        <ProtectedRoute role="customer">
                            <MyOrders />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/reservations"
                    element={
                        <ProtectedRoute role="customer">
                            <Reservations />
                        </ProtectedRoute>
                    }
                />

                {/* Staff Routes */}

                <Route
                    path="/staff/dashboard"
                    element={
                        <ProtectedRoute role="staff">
                            <StaffDashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/staff/menu"
                    element={
                        <ProtectedRoute role="staff">
                            <ManageMenu />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/staff/categories"
                    element={
                        <ProtectedRoute role="staff">
                            <ManageCategories />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/staff/orders"
                    element={
                        <ProtectedRoute role="staff">
                            <StaffOrders />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/staff/reservations"
                    element={
                        <ProtectedRoute role="staff">
                            <StaffReservations />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>

            <footer className="footer">
                Food House © {new Date().getFullYear()}
            </footer>

        </>
    );
}

export default App;