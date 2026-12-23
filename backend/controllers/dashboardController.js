const pool = require("../config/db");

const getDashboardSummary = async (req, res) => {

    try {

        const summary = await pool.query(
            `SELECT

                (SELECT COUNT(*)::int
                 FROM orders) AS total_orders,

                (SELECT COUNT(*)::int
                 FROM orders
                 WHERE status = 'pending') AS pending_orders,

                (SELECT COUNT(*)::int
                 FROM orders
                 WHERE status = 'completed') AS completed_orders,

                (SELECT COUNT(*)::int
                 FROM orders
                 WHERE status = 'cancelled') AS cancelled_orders,

                (SELECT COALESCE(SUM(total_amount), 0)
                 FROM orders
                 WHERE status = 'completed') AS completed_sales,

                (SELECT COUNT(*)::int
                 FROM users
                 WHERE role = 'customer') AS total_customers,

                (SELECT COUNT(*)::int
                 FROM categories) AS total_categories,

                (SELECT COUNT(*)::int
                 FROM menu_items
                 WHERE is_available = TRUE) AS available_menu_items,

                (SELECT COUNT(*)::int
                 FROM reservations
                 WHERE status IN ('pending', 'confirmed')
                 AND reservation_date + end_time >
                    CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Karachi'
                ) AS upcoming_reservations`
        );

        const statusResult = await pool.query(
            `SELECT status, COUNT(*)::int AS count
             FROM orders
             GROUP BY status`
        );

        const recentOrders = await pool.query(
            `SELECT
                o.id,
                o.total_amount,
                o.status,
                o.created_at,
                u.name AS customer_name
             FROM orders o
             JOIN users u ON o.user_id = u.id
             ORDER BY o.id DESC
             LIMIT 5`
        );

        res.json({
            summary: summary.rows[0],
            order_status: statusResult.rows,
            recent_orders: recentOrders.rows
        });

    } catch (error) {

        console.log(error.message);

        res.status(500).json({
            message: "Failed to load dashboard"
        });
    }
};

module.exports = {
    getDashboardSummary
};