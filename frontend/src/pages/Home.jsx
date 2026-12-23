import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Home() {

    const { user } = useAuth();

    return (
        <div>

            <section className="hero">

                <p className="hero-label">
                    Fresh Food · Great Taste
                </p>

                <h1>Delicious Food, Memorable Moments</h1>

                <p>
                    Order your favourite meals or reserve
                    a table for your next visit.
                </p>

                <div className="hero-buttons">

                    <Link to="/menu" className="btn">
                        Explore Menu
                    </Link>

                    {user?.role !== "staff" && (

                        <Link
                            to={user ? "/reservations" : "/login"}
                            className="outline-btn"
                        >
                            Book a Table
                        </Link>

                    )}

                </div>

            </section>

            <section className="features">

                <div className="feature-card">
                    <h2>🍕</h2>
                    <h3>Fresh Food</h3>
                    <p>Fresh and delicious meals.</p>
                </div>

                <div className="feature-card">
                    <h2>🛒</h2>
                    <h3>Online Ordering</h3>
                    <p>Choose and order your favourite food.</p>
                </div>

                <div className="feature-card">
                    <h2>🍽️</h2>
                    <h3>Table Reservation</h3>
                    <p>Reserve a table for your family.</p>
                </div>

            </section>

        </div>
    );
}

export default Home;