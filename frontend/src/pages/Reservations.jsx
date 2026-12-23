import { useState, useEffect } from "react";
import API from "../api/axios";

function Reservations() {
    const [form, setForm] = useState({
        reservation_date: "",
        start_time: "",
        end_time: "",
        guests: 2
    });

    const [tables, setTables] = useState([]);
    const [selectedTable, setSelectedTable] = useState(null);
    const [reservations, setReservations] = useState([]);

    const [searched, setSearched] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // Used by the Refresh button and after booking
    const fetchReservations = async () => {
        try {
            const response = await API.get("/reservations/mine");
            setReservations(response.data);
        } catch {
            setError("Failed to load reservations");
        }
    };

    // Initial load: state is only set after the await
    useEffect(() => {
        let ignore = false;

        const loadReservations = async () => {
            try {
                const response = await API.get("/reservations/mine");
                if (!ignore) setReservations(response.data);
            } catch {
                if (!ignore) setError("Failed to load reservations");
            }
        };

        loadReservations();

        return () => {
            ignore = true;
        };
    }, []);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });

        setTables([]);
        setSelectedTable(null);
        setSearched(false);
        setError("");
        setMessage("");
    };

    const checkAvailability = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError("");
        setMessage("");
        setSelectedTable(null);
        setTables([]);
        setSearched(false);

        try {
            const response = await API.get("/reservations/available", {
                params: form
            });

            setTables(response.data);
            setSearched(true);
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to check availability"
            );
        } finally {
            setLoading(false);
        }
    };

    const bookTable = async () => {
        if (!selectedTable || loading) return;

        setLoading(true);
        setError("");
        setMessage("");

        try {
            const response = await API.post("/reservations", {
                ...form,
                guests: Number(form.guests),
                table_id: selectedTable
            });

            setMessage(response.data.message);
            setTables([]);
            setSelectedTable(null);
            setSearched(false);

            await fetchReservations();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to book table");

            if (err.response?.status === 409) {
                setTables([]);
                setSelectedTable(null);
                setSearched(false);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-container">
            <h1>Reserve a Table</h1>

            {error && <p className="error">{error}</p>}
            {message && <p className="success">{message}</p>}

            <form className="management-form" onSubmit={checkAvailability}>
                <fieldset disabled={loading}>
                    <div className="form-grid">
                        <div>
                            <label>Date</label>
                            <input
                                type="date"
                                name="reservation_date"
                                value={form.reservation_date}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div>
                            <label>Start Time</label>
                            <input
                                type="time"
                                name="start_time"
                                value={form.start_time}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div>
                            <label>End Time</label>
                            <input
                                type="time"
                                name="end_time"
                                value={form.end_time}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div>
                            <label>Guests</label>
                            <input
                                type="number"
                                name="guests"
                                min="1"
                                max="8"
                                value={form.guests}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <button className="btn" type="submit">
                        {loading ? "Please wait..." : "Check Availability"}
                    </button>
                </fieldset>
            </form>

            {searched && (
                <section className="section-space">
                    <h2>Available Tables</h2>

                    {tables.length === 0 ? (
                        <p className="empty-state">No tables available.</p>
                    ) : (
                        <>
                            <div className="table-grid">
                                {tables.map(table => (
                                    <button
                                        key={table.id}
                                        disabled={loading}
                                        className={
                                            selectedTable === table.id
                                                ? "table-card selected"
                                                : "table-card"
                                        }
                                        onClick={() => setSelectedTable(table.id)}
                                    >
                                        <h2>🍽️</h2>
                                        <h3>Table {table.table_number}</h3>
                                        <p>{table.capacity} Guests</p>
                                    </button>
                                ))}
                            </div>

                            <button
                                className="btn"
                                disabled={!selectedTable || loading}
                                onClick={bookTable}
                            >
                                Confirm Reservation
                            </button>
                        </>
                    )}
                </section>
            )}

            <section className="section-space">
                <div className="page-heading">
                    <h2>My Reservations</h2>

                    <button
                        className="btn"
                        disabled={loading}
                        onClick={fetchReservations}
                    >
                        Refresh
                    </button>
                </div>

                {reservations.length === 0 && <p>No reservations yet.</p>}

                {reservations.map(r => (
                    <div className="order-card" key={r.id}>
                        <div className="order-header">
                            <h3>Reservation #{r.id}</h3>

                            <span className={`status ${r.status}`}>
                                {r.status}
                            </span>
                        </div>

                        <p>Table: {r.table_number}</p>
                        <p>Date: {r.reservation_date}</p>

                        <p>
                            Time: {r.start_time.slice(0, 5)}
                            {" - "}
                            {r.end_time.slice(0, 5)}
                        </p>

                        <p>Guests: {r.guests}</p>
                    </div>
                ))}
            </section>
        </div>
    );
}

export default Reservations;