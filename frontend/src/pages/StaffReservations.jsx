import { useState, useEffect } from "react";
import API from "../api/axios";

const transitions = {
    pending: ["confirmed", "cancelled"],
    confirmed: ["completed", "cancelled"],
    completed: [],
    cancelled: []
};

function StaffReservations() {
    const [reservations, setReservations] = useState([]);
    const [filter, setFilter] = useState("all");
    const [busy, setBusy] = useState(true); // true because we load on mount
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // Used by the Refresh button (event handler, so setState is fine here)
    const fetchReservations = async () => {
        setBusy(true);
        setError("");

        try {
            const response = await API.get("/reservations");
            setReservations(response.data);
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to load reservations"
            );
        } finally {
            setBusy(false);
        }
    };

    // Initial load: no synchronous setState, only after the await
    useEffect(() => {
        let ignore = false;

        const loadReservations = async () => {
            try {
                const response = await API.get("/reservations");
                if (!ignore) setReservations(response.data);
            } catch (err) {
                if (!ignore) {
                    setError(
                        err.response?.data?.message ||
                        "Failed to load reservations"
                    );
                }
            } finally {
                if (!ignore) setBusy(false);
            }
        };

        loadReservations();

        return () => {
            ignore = true;
        };
    }, []);

    const updateStatus = async (id, status) => {
        if (busy) return;

        if (
            status === "cancelled" &&
            !window.confirm("Cancel this reservation?")
        ) return;

        setBusy(true);
        setError("");
        setMessage("");

        try {
            const response = await API.patch(`/reservations/${id}/status`, {
                status
            });

            setReservations(previous =>
                previous.map(r =>
                    r.id === id
                        ? { ...r, status: response.data.reservation.status }
                        : r
                )
            );

            setMessage(response.data.message);
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to update reservation"
            );
        } finally {
            setBusy(false);
        }
    };

    const filtered =
        filter === "all"
            ? reservations
            : reservations.filter(r => r.status === filter);

    return (
        <div className="page-container">
            <div className="page-heading">
                <h1>Manage Reservations</h1>

                <button className="btn" disabled={busy} onClick={fetchReservations}>
                    Refresh
                </button>
            </div>

            {error && <p className="error">{error}</p>}
            {message && <p className="success">{message}</p>}

            <div className="filter-bar">
                <label>Status</label>

                <select value={filter} onChange={e => setFilter(e.target.value)}>
                    <option value="all">All</option>

                    {Object.keys(transitions).map(status => (
                        <option key={status} value={status}>
                            {status}
                        </option>
                    ))}
                </select>
            </div>

            {filtered.map(r => (
                <div className="order-card" key={r.id}>
                    <div className="order-header">
                        <h2>Reservation #{r.id}</h2>

                        <span className={`status ${r.status}`}>{r.status}</span>
                    </div>

                    <p>Customer: {r.customer_name}</p>
                    <p>Email: {r.customer_email}</p>
                    <p>Table: {r.table_number}</p>
                    <p>Date: {r.reservation_date}</p>

                    <p>
                        Time: {r.start_time.slice(0, 5)}
                        {" - "}
                        {r.end_time.slice(0, 5)}
                    </p>

                    <p>Guests: {r.guests}</p>

                    <div className="action-buttons">
                        {(transitions[r.status] || []).map(status => (
                            <button
                                key={status}
                                className={status === "cancelled" ? "danger-btn" : "btn"}
                                disabled={busy}
                                onClick={() => updateStatus(r.id, status)}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>
            ))}

            {!busy && filtered.length === 0 && <p>No reservations found.</p>}
        </div>
    );
}

export default StaffReservations;