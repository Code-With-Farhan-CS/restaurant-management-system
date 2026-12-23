import { useState, useEffect } from "react";
import API from "../api/axios";

const emptyForm = {
    name: "",
    description: ""
};

function ManageCategories() {
    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editId, setEditId] = useState(null);

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Used after add / update / delete to refresh the list
    const fetchCategories = async () => {
        try {
            const response = await API.get("/categories");
            setCategories(response.data);
        } catch {
            setError("Failed to load categories");
        }
    };

    // Initial load: state is only set after the await
    useEffect(() => {
        let ignore = false;

        const loadCategories = async () => {
            try {
                const response = await API.get("/categories");
                if (!ignore) setCategories(response.data);
            } catch {
                if (!ignore) setError("Failed to load categories");
            }
        };

        loadCategories();

        return () => {
            ignore = true;
        };
    }, []);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const resetForm = () => {
        setEditId(null);
        setForm(emptyForm);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError("");
        setMessage("");

        try {
            let response;

            if (editId !== null) {
                response = await API.put(`/categories/${editId}`, form);
            } else {
                response = await API.post("/categories", form);
            }

            setMessage(response.data.message);
            resetForm();
            await fetchCategories();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to save category");
        } finally {
            setLoading(false);
        }
    };

    const editCategory = (category) => {
        setEditId(category.id);

        setForm({
            name: category.name,
            description: category.description || ""
        });

        setError("");
        setMessage("");
    };

    const deleteCategory = async (id) => {
        if (!window.confirm("Delete this category?")) return;

        setLoading(true);
        setError("");
        setMessage("");

        try {
            const response = await API.delete(`/categories/${id}`);

            setMessage(response.data.message);

            if (editId === id) {
                resetForm();
            }

            await fetchCategories();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to delete category");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-container">
            <h1>Manage Categories</h1>

            {error && <p className="error">{error}</p>}
            {message && <p className="success">{message}</p>}

            <form className="management-form" onSubmit={handleSubmit}>
                <h2>{editId !== null ? "Edit Category" : "Add Category"}</h2>

                <label>Category Name</label>
                <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    maxLength={100}
                    required
                />

                <label>Description</label>
                <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows="4"
                />

                <div className="action-buttons">
                    <button className="btn" type="submit" disabled={loading}>
                        {loading
                            ? "Saving..."
                            : editId !== null
                                ? "Update Category"
                                : "Add Category"}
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
                            <th>Description</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {categories.map(category => (
                            <tr key={category.id}>
                                <td>{category.id}</td>
                                <td>{category.name}</td>
                                <td>{category.description}</td>
                                <td>
                                    <div className="action-buttons">
                                        <button
                                            className="edit-btn"
                                            disabled={loading}
                                            onClick={() => editCategory(category)}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="danger-btn"
                                            disabled={loading}
                                            onClick={() => deleteCategory(category.id)}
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

export default ManageCategories;