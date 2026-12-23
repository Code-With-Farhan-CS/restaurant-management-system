import { useState, useEffect } from "react";
import API from "../api/axios";

function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true); // true because we load on mount

    // Used by the Refresh button (event handler, so setState is fine here)
    const fetchOrders = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await API.get("/orders/mine");
            setOrders(response.data);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load orders");
        } finally {
            setLoading(false);
        }
    };

    // Initial load: no synchronous setState, only after the await
    useEffect(() => {
        let ignore = false;

        const loadOrders = async () => {
            try {
                const response = await API.get("/orders/mine");
                if (!ignore) setOrders(response.data);
            } catch (err) {
                if (!ignore) {
                    setError(
                        err.response?.data?.message || "Failed to load orders"
                    );
                }
            } finally {
                if (!ignore) setLoading(false);
            }
        };

        loadOrders();

        return () => {
            ignore = true;
        };
    }, []);

    return (
        <div className="page-container">
            <div className="page-heading">
                <h1>My Orders</h1>

                <button className="btn" disabled={loading} onClick={fetchOrders}>
                    Refresh Orders
                </button>
            </div>

            {loading && <p>Loading...</p>}
            {error && <p className="error">{error}</p>}

            {!loading && !error && orders.length === 0 && (
                <p>No orders found.</p>
            )}

            {orders.map(order => (
                <div className="order-card" key={order.id}>
                    <div className="order-header">
                        <h2>Order #{order.id}</h2>

                        <span className={`status ${order.status}`}>
                            {order.status}
                        </span>
                    </div>

                    <p>Date: {new Date(order.created_at).toLocaleString()}</p>

                    {(order.items || []).map(item => (
                        <div className="order-line" key={item.id}>
                            <span>
                                {item.name} x {item.quantity}
                            </span>

                            <strong>
                                Rs. {(Number(item.price) * item.quantity).toFixed(2)}
                            </strong>
                        </div>
                    ))}

                    <h3>Total: Rs. {Number(order.total_amount).toFixed(2)}</h3>
                </div>
            ))}
        </div>
    );
}

export default MyOrders;