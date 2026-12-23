
const pool = require("../config/db");

// Get All Menu Items
const getMenuItems = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT menu_items.*,
                    categories.name AS category_name
             FROM menu_items
             JOIN categories
             ON menu_items.category_id = categories.id
             ORDER BY menu_items.id`
        );

        res.json(result.rows);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch menu items"
        });
    }
};


// Get Single Menu Item
const getMenuItem = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            "SELECT * FROM menu_items WHERE id = $1",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Menu item not found"
            });
        }

        res.json(result.rows[0]);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch menu item"
        });
    }
};


// Add Menu Item
const addMenuItem = async (req, res) => {
    try {
        const {
            category_id,
            name,
            description,
            price,
            image_url,
            is_available = true
        } = req.body;

        if (!category_id || !name || !name.trim() ||
            !Number.isFinite(Number(price)) ||
            Number(price) <= 0) {

            return res.status(400).json({
                message: "Valid category, name and price are required"
            });
        }

        const result = await pool.query(
            `INSERT INTO menu_items
             (category_id, name, description, price,
              image_url, is_available)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [
                category_id,
                name.trim(),
                description,
                price,
                image_url,
                is_available
            ]
        );

        res.status(201).json({
            message: "Menu item added successfully",
            item: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23503") {
            return res.status(400).json({
                message: "Invalid category"
            });
        }

        res.status(500).json({
            message: "Failed to add menu item"
        });
    }
};


// Update Menu Item
const updateMenuItem = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            category_id,
            name,
            description,
            price,
            image_url,
            is_available = true
        } = req.body;

        if (!category_id || !name || !name.trim() ||
            !Number.isFinite(Number(price)) ||
            Number(price) <= 0) {

            return res.status(400).json({
                message: "Valid category, name and price are required"
            });
        }

        const result = await pool.query(
            `UPDATE menu_items
             SET category_id = $1,
                 name = $2,
                 description = $3,
                 price = $4,
                 image_url = $5,
                 is_available = $6
             WHERE id = $7
             RETURNING *`,
            [
                category_id,
                name.trim(),
                description,
                price,
                image_url,
                is_available,
                id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Menu item not found"
            });
        }

        res.json({
            message: "Menu item updated successfully",
            item: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23503") {
            return res.status(400).json({
                message: "Invalid category"
            });
        }

        res.status(500).json({
            message: "Failed to update menu item"
        });
    }
};


// Delete Menu Item
const deleteMenuItem = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            "DELETE FROM menu_items WHERE id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Menu item not found"
            });
        }

        res.json({
            message: "Menu item deleted successfully"
        });

    } catch (error) {
        if (error.code === "23503") {
            return res.status(400).json({
                message: "Item exists in order history. Mark it unavailable instead."
            });
        }

        res.status(500).json({
            message: "Failed to delete menu item"
        });
    }
};

module.exports = {
    getMenuItems,
    getMenuItem,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem
};
