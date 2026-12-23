const pool = require("../config/db");

// Place Order
const placeOrder = async (req, res) => {

    const { items } = req.body;
    const userId = req.user.id;

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            message: "Cart is empty"
        });
    }

    if (items.length > 50) {
        return res.status(400).json({
            message: "Too many food items"
        });
    }

    const ids = new Set();

    for (const item of items) {

        if (
            !item ||
            !Number.isInteger(item.menu_item_id) ||
            item.menu_item_id <= 0 ||
            !Number.isInteger(item.quantity) ||
            item.quantity <= 0 ||
            item.quantity > 100 ||
            ids.has(item.menu_item_id)
        ) {
            return res.status(400).json({
                message: "Invalid cart items"
            });
        }

        ids.add(item.menu_item_id);
    }

    let client;

    try {

        client = await pool.connect();

        await client.query("BEGIN");

        let totalCents = 0;

        const verifiedItems = [];

        const sortedItems = [...items].sort(
            (a, b) => a.menu_item_id - b.menu_item_id
        );

        for (const item of sortedItems) {

            const result = await client.query(
                `SELECT id, name, price, is_available
                 FROM menu_items
                 WHERE id = $1
                 FOR SHARE`,
                [item.menu_item_id]
            );

            if (result.rows.length === 0) {

                await client.query("ROLLBACK");

                return res.status(404).json({
                    message: "Food item not found"
                });
            }

            const food = result.rows[0];

            if (!food.is_available) {

                await client.query("ROLLBACK");

                return res.status(400).json({
                    message: `${food.name} is unavailable`
                });
            }

            const priceCents = Math.round(
                Number(food.price) * 100
            );

            totalCents += priceCents * item.quantity;

            verifiedItems.push({
                menu_item_id: food.id,
                quantity: item.quantity,
                price: food.price
            });
        }

        if (totalCents > 9999999999) {

            await client.query("ROLLBACK");

            return res.status(400).json({
                message: "Order amount is too large"
            });
        }

        const totalAmount = (
            totalCents / 100
        ).toFixed(2);

        // Save main order
        const result = await client.query(
            `INSERT INTO orders
             (user_id, total_amount, status)
             VALUES ($1, $2, 'pending')
             RETURNING *`,
            [userId, totalAmount]
        );

        const order = result.rows[0];

        // Save order items
        for (const item of verifiedItems) {

            await client.query(
                `INSERT INTO order_items
                 (order_id, menu_item_id, quantity, price)
                 VALUES ($1, $2, $3, $4)`,
                [
                    order.id,
                    item.menu_item_id,
                    item.quantity,
                    item.price
                ]
            );
        }

        await client.query("COMMIT");

        res.status(201).json({
            message: "Order placed successfully",
            order
        });

    } catch (error) {

        if (client) {
            await client.query("ROLLBACK").catch(() => {});
        }

        console.log(error.message);

        res.status(500).json({
            message: "Failed to place order"
        });

    } finally {

        if (client) {
            client.release();
        }
    }
};


// Get Customer's Own Orders
const getMyOrders = async (req, res) => {

    try {

        const result = await pool.query(
            `SELECT o.*,
                COALESCE(
                    (
                        SELECT json_agg(
                            json_build_object(
                                'id', oi.id,
                                'name', mi.name,
                                'quantity', oi.quantity,
                                'price', oi.price
                            )
                            ORDER BY oi.id
                        )
                        FROM order_items oi
                        JOIN menu_items mi
                            ON oi.menu_item_id = mi.id
                        WHERE oi.order_id = o.id
                    ),
                    '[]'::json
                ) AS items
             FROM orders o
             WHERE o.user_id = $1
             ORDER BY o.id DESC`,
            [req.user.id]
        );

        res.json(result.rows);

    } catch (error) {

        console.log(error.message);

        res.status(500).json({
            message: "Failed to load orders"
        });
    }
};


// Get All Orders - Staff
const getAllOrders = async (req, res) => {

    try {

        const result = await pool.query(
            `SELECT o.*,
                u.name AS customer_name,
                u.email AS customer_email,
                COALESCE(
                    (
                        SELECT json_agg(
                            json_build_object(
                                'id', oi.id,
                                'name', mi.name,
                                'quantity', oi.quantity,
                                'price', oi.price
                            )
                            ORDER BY oi.id
                        )
                        FROM order_items oi
                        JOIN menu_items mi
                            ON oi.menu_item_id = mi.id
                        WHERE oi.order_id = o.id
                    ),
                    '[]'::json
                ) AS items
             FROM orders o
             JOIN users u ON o.user_id = u.id
             ORDER BY o.id DESC`
        );

        res.json(result.rows);

    } catch (error) {

        console.log(error.message);

        res.status(500).json({
            message: "Failed to fetch orders"
        });
    }
};


// Update Order Status
const updateOrderStatus = async (req, res) => {

    const id = Number(req.params.id);
    const { status } = req.body;

    const transitions = {
        pending: ["confirmed", "cancelled"],
        confirmed: ["preparing", "cancelled"],
        preparing: ["ready"],
        ready: ["completed"],
        completed: [],
        cancelled: []
    };

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid order ID"
        });
    }

    try {

        const currentResult = await pool.query(
            "SELECT * FROM orders WHERE id = $1",
            [id]
        );

        if (currentResult.rows.length === 0) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        const currentOrder = currentResult.rows[0];

        const allowed = transitions[currentOrder.status] || [];

        if (!allowed.includes(status)) {
            return res.status(400).json({
                message: "Invalid order status transition"
            });
        }

        const result = await pool.query(
            `UPDATE orders
             SET status = $1
             WHERE id = $2 AND status = $3
             RETURNING *`,
            [status, id, currentOrder.status]
        );

        if (result.rows.length === 0) {
            return res.status(409).json({
                message: "Order changed. Refresh and try again."
            });
        }

        res.json({
            message: "Order status updated successfully",
            order: result.rows[0]
        });

    } catch (error) {

        console.log(error.message);

        res.status(500).json({
            message: "Failed to update order"
        });
    }
};


module.exports = {
    placeOrder,
    getMyOrders,
    getAllOrders,
    updateOrderStatus
};