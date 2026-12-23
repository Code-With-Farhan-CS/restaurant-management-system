
const pool = require("../config/db");

// Get All Categories
const getCategories = async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM categories ORDER BY id"
        );

        res.json(result.rows);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch categories"
        });
    }
};


// Add Category
const addCategory = async (req, res) => {
    try {
        const { name, description } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "Category name is required"
            });
        }

        const result = await pool.query(
            `INSERT INTO categories (name, description)
             VALUES ($1, $2)
             RETURNING *`,
            [name.trim(), description]
        );

        res.status(201).json({
            message: "Category added successfully",
            category: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(400).json({
                message: "Category already exists"
            });
        }

        res.status(500).json({
            message: "Failed to add category"
        });
    }
};


// Update Category
const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "Category name is required"
            });
        }

        const result = await pool.query(
            `UPDATE categories
             SET name = $1, description = $2
             WHERE id = $3
             RETURNING *`,
            [name.trim(), description, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        res.json({
            message: "Category updated successfully",
            category: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(400).json({
                message: "Category already exists"
            });
        }

        res.status(500).json({
            message: "Failed to update category"
        });
    }
};


// Delete Category
const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            "DELETE FROM categories WHERE id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        res.json({
            message: "Category deleted successfully"
        });

    } catch (error) {
        if (error.code === "23503") {
            return res.status(400).json({
                message: "Cannot delete category containing menu items"
            });
        }

        res.status(500).json({
            message: "Failed to delete category"
        });
    }
};

module.exports = {
    getCategories,
    addCategory,
    updateCategory,
    deleteCategory
};
