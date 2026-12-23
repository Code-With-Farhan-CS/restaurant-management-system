import { useState, useEffect } from "react";
import API from "../api/axios";

const transitions = {
    pending: ["confirmed", "cancelled"],
    confirmed: ["preparing", "cancelled"],
    preparing: ["ready"],
    ready: ["completed"],
    completed: [],
    cancelled: []
};

function StaffOrders() {
    const [orders, setOrders] = useState([]);
    const [filter, setFilter] = useState("all");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [busy, setBusy] = useState(true); // true because we load on mount

    // Used by the Refresh button (event handler, so setState is fine here)
    const fetchOrders = async () => {
        setError("");
        setMessage("");
        setBusy(true);

        try {
            const response = await API.get("/orders");
            setOrders(response.data);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load orders");
        } finally {
            setBusy(false);
        }
    };

    // Initial load: no synchronous setState, only after the await
    useEffect(() => {
        let ignore = false;

        const loadOrders = async () => {
            try {
                const response = await API.get("/orders");
                if (!ignore) setOrders(response.data);
            } catch (err) {
                if (!ignore) {
                    setError(
                        err.response?.data?.message || "Failed to load orders"
                    );
                }
            } finally {
                if (!ignore) setBusy(false);
            }
        };

        loadOrders();

        return () => {
            ignore = true;
        };
    }, []);

    const updateStatus = async (id, status) => {
        if (busy) return;

        if (status === "cancelled" && !window.confirm("Cancel this order?")) {
            return;
        }

        setBusy(true);
        setError("");
        setMessage("");

        try {
            const response = await API.patch(`/orders/${id}/status`, { status });

            setOrders(previous =>
                previous.map(order =>
                    order.id === id
                        ? { ...order, status: response.data.order.status }
                        : order
                )
            );

            setMessage(response.data.message);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to update order");
        } finally {
            setBusy(false);
        }
    };

    const filteredOrders =
        filter === "all"
            ? orders
            : orders.filter(order => order.status === filter);

    return (
        <div className="page-container">
            <div className="page-heading">
                <h1>Manage Orders</h1>

                <button className="btn" disabled={busy} onClick={fetchOrders}>
                    Refresh
                </button>
            </div>

            {error && <p className="error">{error}</p>}
            {message && <p className="success">{message}</p>}

            <div className="filter-bar">
                <label>Filter Orders</label>

                <select value={filter} onChange={e => setFilter(e.target.value)}>
                    <option value="all">All Orders</option>

                    {Object.keys(transitions).map(status => (
                        <option key={status} value={status}>
                            {status}
                        </option>
                    ))}
                </select>
            </div>

            {filteredOrders.map(order => (
                <div className="order-card" key={order.id}>
                    <div className="order-header">
                        <h2>Order #{order.id}</h2>
                        <span className={`status ${order.status}`}>
                            {order.status}
                        </span>
                    </div>

                    <p>Customer: {order.customer_name}</p>
                    <p>Email: {order.customer_email}</p>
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

                    <div className="action-buttons">
                        {(transitions[order.status] || []).map(status => (
                            <button
                                key={status}
                                disabled={busy}
                                className={status === "cancelled" ? "danger-btn" : "btn"}
                                onClick={() => updateStatus(order.id, status)}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>
            ))}

            {!busy && filteredOrders.length === 0 && <p>No orders found.</p>}
        </div>
    );
}

export default StaffOrders;