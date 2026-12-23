import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

const statuses = [
    "pending",
    "confirmed",
    "preparing",
    "ready",
    "completed",
    "cancelled"
];

const managementLinks = [
    {
        title: "Manage Menu",
        description: "Add, update and remove food items.",
        path: "/staff/menu",
        icon: "🍔"
    },
    {
        title: "Manage Categories",
        description: "Manage restaurant food categories.",
        path: "/staff/categories",
        icon: "📂"
    },
    {
        title: "Manage Orders",
        description: "View and update customer orders.",
        path: "/staff/orders",
        icon: "📋"
    },
    {
        title: "Manage Reservations",
        description: "Confirm and manage bookings.",
        path: "/staff/reservations",
        icon: "🍽️"
    }
];

function StaffDashboard() {
    const { user } = useAuth();

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true); // true because we load on mount
    const [error, setError] = useState("");

    // Used by the Refresh button (event handler, so setState is fine here)
    const fetchDashboard = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await API.get("/dashboard/summary");
            setData(response.data);
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to load dashboard"
            );
        } finally {
            setLoading(false);
        }
    };

    // Initial load: no synchronous setState, only after the await
    useEffect(() => {
        let ignore = false;

        const loadDashboard = async () => {
            try {
                const response = await API.get("/dashboard/summary");
                if (!ignore) setData(response.data);
            } catch (err) {
                if (!ignore) {
                    setError(
                        err.response?.data?.message ||
                        "Failed to load dashboard"
                    );
                }
            } finally {
                if (!ignore) setLoading(false);
            }
        };

        loadDashboard();

        return () => {
            ignore = true;
        };
    }, []);

    const s = data?.summary;

    const stats = s ? [
        ["Total Orders", s.total_orders],
        ["Pending Orders", s.pending_orders],
        ["Completed Orders", s.completed_orders],
        ["Cancelled Orders", s.cancelled_orders],
        [
            "Completed Order Value",
            `Rs. ${Number(s.completed_sales).toFixed(2)}`
        ],
        ["Available Foods", s.available_menu_items],
        ["Categories", s.total_categories],
        ["Customers", s.total_customers],
        ["Upcoming Reservations", s.upcoming_reservations]
    ] : [];

    return (
        <div className="page-container">
            <div className="page-heading">
                <div>
                    <h1>Staff Dashboard</h1>
                    <p>Welcome, {user.name}!</p>
                </div>

                <button
                    className="btn"
                    disabled={loading}
                    onClick={fetchDashboard}
                >
                    Refresh Dashboard
                </button>
            </div>

            {loading && <p>Loading dashboard...</p>}

            {error && <p className="error">{error}</p>}

            <div className="summary-grid">
                {stats.map(([label, value]) => (
                    <div className="stat-card" key={label}>
                        <p>{label}</p>
                        <h2>{value}</h2>
                    </div>
                ))}
            </div>

            <h2 className="section-space">Restaurant Management</h2>

            <div className="dashboard-grid">
                {managementLinks.map(link => (
                    <div className="dashboard-card" key={link.path}>
                        <h2>{link.icon}</h2>
                        <h3>{link.title}</h3>
                        <p>{link.description}</p>

                        <Link to={link.path} className="btn">
                            {link.title}
                        </Link>
                    </div>
                ))}
            </div>

            {data && (
                <>
                    <section className="section-space">
                        <h2>Order Status Summary</h2>

                        <div className="chart-card">
                            {statuses.map(status => {
                                const count =
                                    data.order_status.find(
                                        item => item.status === status
                                    )?.count || 0;

                                const percentage =
                                    s.total_orders > 0
                                        ? (count / s.total_orders) * 100
                                        : 0;

                                return (
                                    <div className="chart-row" key={status}>
                                        <span>{status}</span>

                                        <div className="bar-track">
                                            <div
                                                className={`chart-bar ${status}`}
                                                style={{
                                                    width: `${percentage}%`
                                                }}
                                            />
                                        </div>

                                        <strong>{count}</strong>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    <section className="section-space">
                        <h2>Recent Orders</h2>

                        <div className="table-wrapper">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Customer</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {data.recent_orders.map(order => (
                                        <tr key={order.id}>
                                            <td>#{order.id}</td>
                                            <td>{order.customer_name}</td>

                                            <td>
                                                Rs. {Number(order.total_amount).toFixed(2)}
                                            </td>

                                            <td>
                                                <span className={`status ${order.status}`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </>
            )}
        </div>
    );
}

export default StaffDashboard;