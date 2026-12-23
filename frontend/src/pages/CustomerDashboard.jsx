import { Link } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

function CustomerDashboard() {

    const { user } = useAuth();
    const { totalQuantity } = useCart();

    const cards = [
        {
            title: "Explore Menu",
            description: "Find your favourite meals.",
            path: "/menu",
            icon: "🍕"
        },
        {
            title: "Shopping Cart",
            description: `${totalQuantity} items in your cart.`,
            path: "/cart",
            icon: "🛒"
        },
        {
            title: "My Orders",
            description: "View and track your orders.",
            path: "/my-orders",
            icon: "📋"
        },
        {
            title: "Reservations",
            description: "Reserve a table for your next visit.",
            path: "/reservations",
            icon: "🍽️"
        }
    ];

    return (
        <div className="page-container">

            <h1>Customer Dashboard</h1>

            <p>Welcome, {user.name}!</p>

            <div className="dashboard-grid">

                {cards.map(card => (

                    <div className="dashboard-card" key={card.path}>

                        <h2>{card.icon}</h2>
                        <h3>{card.title}</h3>
                        <p>{card.description}</p>

                        <Link to={card.path} className="btn">
                            {card.title}
                        </Link>

                    </div>

                ))}

            </div>

        </div>
    );
}

export default CustomerDashboard;