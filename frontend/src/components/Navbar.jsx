import {
    Link,
    NavLink,
    useNavigate
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

function Navbar() {

    const { user, logout } = useAuth();
    const { totalQuantity, clearCart } = useCart();

    const navigate = useNavigate();

    const handleLogout = () => {

        clearCart();
        logout();
        navigate("/login");
    };

    return (
        <nav className="navbar">

            <Link to="/" className="logo">
                Food House
            </Link>

            <div className="nav-links">

                <NavLink to="/" end>Home</NavLink>

                <NavLink to="/menu">Menu</NavLink>

                {!user && (
                    <>
                        <NavLink to="/login">Login</NavLink>
                        <NavLink to="/register">Register</NavLink>
                    </>
                )}

                {user?.role === "customer" && (

                    <>

                        <NavLink to="/customer/dashboard">
                            Dashboard
                        </NavLink>

                        <NavLink to="/cart">
                            Cart ({totalQuantity})
                        </NavLink>

                        <NavLink to="/my-orders">
                            My Orders
                        </NavLink>

                        <NavLink to="/reservations">
                            Reservations
                        </NavLink>

                    </>

                )}

                {user?.role === "staff" && (

                    <>

                        <NavLink to="/staff/dashboard">
                            Dashboard
                        </NavLink>

                        <NavLink to="/staff/menu">
                            Manage Menu
                        </NavLink>

                        <NavLink to="/staff/categories">
                            Categories
                        </NavLink>

                        <NavLink to="/staff/orders">
                            Orders
                        </NavLink>

                        <NavLink to="/staff/reservations">
                            Reservations
                        </NavLink>

                    </>

                )}

                {user && (
                    <>
                        <span>Hi, {user.name}</span>

                        <button onClick={handleLogout}>
                            Logout
                        </button>
                    </>
                )}

            </div>

        </nav>
    );
}

export default Navbar;