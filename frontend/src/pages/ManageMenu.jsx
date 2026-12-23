import { useState, useEffect } from "react";
import API from "../api/axios";

const emptyForm = {
    category_id: "",
    name: "",
    description: "",
    price: "",
    image_url: "",
    is_available: true
};

// Shared request, no state updates here
const getMenuData = () =>
    Promise.all([
        API.get("/menu"),
        API.get("/categories")
    ]);

function ManageMenu() {
    const [items, setItems] = useState([]);
    const [categories, setCategories] = useState([]);

    const [form, setForm] = useState(emptyForm);
    const [editId, setEditId] = useState(null);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // Used after add / update / delete to refresh the list
    const fetchData = async () => {
        try {
            const [menuResponse, categoryResponse] = await getMenuData();

            setItems(menuResponse.data);
            setCategories(categoryResponse.data);
        } catch {
            setError("Failed to load menu");
        }
    };

    // Initial load: state is only set after the await
    useEffect(() => {
        let ignore = false;

        const loadData = async () => {
            try {
                const [menuResponse, categoryResponse] = await getMenuData();

                if (!ignore) {
                    setItems(menuResponse.data);
                    setCategories(categoryResponse.data);
                }
            } catch {
                if (!ignore) setError("Failed to load menu");
            }
        };

        loadData();

        return () => {
            ignore = true;
        };
    }, []);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setForm({
            ...form,
            [name]: type === "checkbox" ? checked : value
        });
    };

    const resetForm = () => {
        setForm(emptyForm);
        setEditId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError("");
        setMessage("");

        try {
            const data = {
                ...form,
                category_id: Number(form.category_id),
                price: Number(form.price),
                image_url: form.image_url || null
            };

            let response;

            if (editId !== null) {
                response = await API.put(`/menu/${editId}`, data);
            } else {
                response = await API.post("/menu", data);
            }

            setMessage(response.data.message);
            resetForm();
            await fetchData();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to save menu item");
        } finally {
            setLoading(false);
        }
    };

    const editItem = (item) => {
        setEditId(item.id);

        setForm({
            category_id: String(item.category_id),
            name: item.name,
            description: item.description || "",
            price: item.price,
            image_url: item.image_url || "",
            is_available: item.is_available
        });

        setError("");
        setMessage("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const deleteItem = async (id) => {
        if (!window.confirm("Delete this food item?")) return;

        setLoading(true);
        setError("");
        setMessage("");

        try {
            const response = await API.delete(`/menu/${id}`);

            setMessage(response.data.message);

            if (editId === id) resetForm();

            await fetchData();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to delete food item");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-container">
            <h1>Manage Menu Items</h1>

            {error && <p className="error">{error}</p>}
            {message && <p className="success">{message}</p>}

            <form className="management-form" onSubmit={handleSubmit}>
                <h2>{editId !== null ? "Edit Food" : "Add Food"}</h2>

                <div className="form-grid">
                    <div>
                        <label>Food Name</label>
                        <input
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            maxLength={100}
                            required
                        />
                    </div>

                    <div>
                        <label>Category</label>
                        <select
                            name="category_id"
                            value={form.category_id}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select Category</option>

                            {categories.map(category => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label>Price</label>
                        <input
                            type="number"
                            name="price"
                            min="0.01"
                            max="99999999.99"
                            step="0.01"
                            value={form.price}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div>
                        <label>Image URL</label>
                        <input
                            name="image_url"
                            value={form.image_url}
                            onChange={handleChange}
                            placeholder="/images/food.jpg"
                        />
                    </div>
                </div>

                <label>Description</label>
                <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows="4"
                />

                <label className="checkbox-label">
                    <input
                        type="checkbox"
                        name="is_available"
                        checked={form.is_available}
                        onChange={handleChange}
                    />
                    Available
                </label>

                <div className="action-buttons">
                    <button className="btn" type="submit" disabled={loading}>
                        {loading
                            ? "Saving..."
                            : editId !== null
                                ? "Update Food"
                                : "Add Food"}
                    </button>

                    {editId !== null && (
                        <button
                            type="button"
                            className="secondary-btn"
                            disabled={loading}
                            onClick={resetForm}
                        >
                            Cancel Edit
                        </button>
                    )}
                </div>
            </form>

            <div className="table-wrapper">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Category</th>
                            <th>Price</th>
                            <th>Availability</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {items.map(item => (
                            <tr key={item.id}>
                                <td>{item.id}</td>
                                <td>{item.name}</td>
                                <td>{item.category_name}</td>
                                <td>Rs. {Number(item.price)}</td>

                                <td>
                                    <span className={item.is_available ? "available" : "unavailable"}>
                                        {item.is_available ? "Available" : "Unavailable"}
                                    </span>
                                </td>

                                <td>
                                    <div className="action-buttons">
                                        <button
                                            className="edit-btn"
                                            disabled={loading}
                                            onClick={() => editItem(item)}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="danger-btn"
                                            disabled={loading}
                                            onClick={() => deleteItem(item.id)}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default ManageMenu;