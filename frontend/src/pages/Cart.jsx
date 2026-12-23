import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import API from "../api/axios";
import { useCart } from "../context/CartContext";

function Cart() {

    const navigate = useNavigate();

    const {
        cart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        clearCart,
        totalQuantity,
        totalAmount
    } = useCart();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const placeOrder = async () => {

        if (cart.length === 0 || loading) return;

        if (!window.confirm("Place this order?")) return;

        setLoading(true);
        setError("");

        try {

            const response = await API.post("/orders", {

                items: cart.map(item => ({
                    menu_item_id: item.id,
                    quantity: item.quantity
                }))

            });

            clearCart();

            alert(
                `Order placed successfully! Order #${response.data.order.id}`
            );

            navigate("/my-orders");

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Failed to place order"
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-container">

            <h1>Shopping Cart</h1>

            {error && <p className="error">{error}</p>}

            {cart.length === 0 ? (

                <div className="empty-state">

                    <h2>Your cart is empty</h2>

                    <Link to="/menu" className="btn">
                        Explore Menu
                    </Link>

                </div>

            ) : (

                <div className="cart-layout">

                    <div>

                        {cart.map(item => (

                            <div className="cart-item" key={item.id}>

                                <div>

                                    <h3>{item.name}</h3>

                                    <p>Rs. {Number(item.price)}</p>

                                </div>

                                <div className="quantity-controls">

                                    <button
                                        disabled={loading}
                                        onClick={() =>
                                            decreaseQuantity(item.id)
                                        }
                                    >
                                        -
                                    </button>

                                    <span>{item.quantity}</span>

                                    <button
                                        disabled={
                                            loading ||
                                            item.quantity >= 100
                                        }
                                        onClick={() =>
                                            increaseQuantity(item.id)
                                        }
                                    >
                                        +
                                    </button>

                                </div>

                                <strong>
                                    Rs. {
                                        (
                                            Number(item.price) *
                                            item.quantity
                                        ).toFixed(2)
                                    }
                                </strong>

                                <button
                                    className="danger-btn"
                                    disabled={loading}
                                    onClick={() =>
                                        removeFromCart(item.id)
                                    }
                                >
                                    Remove
                                </button>

                            </div>

                        ))}

                        <Link to="/menu" className="btn">
                            Continue Shopping
                        </Link>

                    </div>

                    <div className="order-summary">

                        <h2>Checkout</h2>

                        <p>Items: {totalQuantity}</p>

                        <h3>
                            Total: Rs. {totalAmount.toFixed(2)}
                        </h3>

                        <p>Payment: At restaurant</p>

                        <p>Final prices are checked by the server.</p>

                        <button
                            className="btn"
                            disabled={loading}
                            onClick={placeOrder}
                        >
                            {loading
                                ? "Placing Order..."
                                : "Place Order"}
                        </button>

                    </div>

                </div>

            )}

        </div>
    );
}

export default Cart;