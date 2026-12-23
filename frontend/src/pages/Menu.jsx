import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import API from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

// Shows the food image, or the placeholder if there is no image or it fails to load
function FoodImage({ src, alt }) {
    const [failed, setFailed] = useState(false);

    if (!src || failed) {
        return <div className="food-placeholder">🍽️</div>;
    }

    return (
        <img
            src={src}
            alt={alt}
            loading="lazy"
            onError={() => setFailed(true)}
        />
    );
}

function Menu() {
    const navigate = useNavigate();

    const { user } = useAuth();
    const { addToCart, totalQuantity } = useCart();

    const [items, setItems] = useState([]);
    const [categories, setCategories] = useState([]);
    const [category, setCategory] = useState("all");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        let ignore = false;

        const fetchData = async () => {
            try {
                const [menuRes, categoryRes] = await Promise.all([
                    API.get("/menu"),
                    API.get("/categories")
                ]);

                if (!ignore) {
                    setItems(menuRes.data);
                    setCategories(categoryRes.data);
                }
            } catch {
                if (!ignore) setError("Failed to load menu");
            } finally {
                if (!ignore) setLoading(false);
            }
        };

        fetchData();

        return () => {
            ignore = true;
        };
    }, []);

    const filteredItems =
        category === "all"
            ? items
            : items.filter(
                item => Number(item.category_id) === Number(category)
            );

    const handleAdd = (item) => {
        if (!user) {
            navigate("/login");
            return;
        }

        if (user.role !== "customer") return;

        addToCart(item);

        setMessage(`${item.name} added to cart`);
    };

    if (loading) {
        return <h2 className="center">Loading Menu...</h2>;
    }

    if (error) {
        return <p className="error">{error}</p>;
    }

    return (
        <div className="page-container">
            <div className="page-heading">
                <h1>Our Menu</h1>

                {user?.role === "customer" && (
                    <button className="btn" onClick={() => navigate("/cart")}>
                        View Cart ({totalQuantity})
                    </button>
                )}
            </div>

            {message && <p className="success">{message}</p>}

            <div className="category-buttons">
                <button
                    className={category === "all" ? "active" : ""}
                    onClick={() => setCategory("all")}
                >
                    All
                </button>

                {categories.map(cat => (
                    <button
                        key={cat.id}
                        className={category === String(cat.id) ? "active" : ""}
                        onClick={() => setCategory(String(cat.id))}
                    >
                        {cat.name}
                    </button>
                ))}
            </div>

            <div className="menu-grid">
                {filteredItems.map(item => (
                    <div className="menu-card" key={item.id}>
                        <FoodImage
                            key={`${item.id}-${item.image_url}`}
                            src={item.image_url}
                            alt={item.name}
                        />

                        <div className="menu-content">
                            <small>{item.category_name}</small>

                            <h3>{item.name}</h3>

                            <p>{item.description}</p>

                            <h3>Rs. {Number(item.price)}</h3>

                            <p className={item.is_available ? "available" : "unavailable"}>
                                {item.is_available ? "Available" : "Unavailable"}
                            </p>

                            {user?.role !== "staff" && (
                                <button
                                    className="btn"
                                    disabled={!item.is_available}
                                    onClick={() => handleAdd(item)}
                                >
                                    Add to Cart
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {filteredItems.length === 0 && <p>No food items found.</p>}
        </div>
    );
}

export default Menu;