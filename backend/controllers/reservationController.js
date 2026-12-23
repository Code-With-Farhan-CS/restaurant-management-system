const pool = require("../config/db");

// Validate booking information
function validateBooking(data) {

    const date = data.reservation_date;
    const start = data.start_time;
    const end = data.end_time;
    const guests = Number(data.guests);

    const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (
        typeof date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        !timePattern.test(start) ||
        !timePattern.test(end) ||
        !Number.isInteger(guests) ||
        guests < 1 ||
        guests > 8 ||
        end <= start
    ) {
        return null;
    }

    const parsed = new Date(`${date}T00:00:00Z`);

    if (
        Number.isNaN(parsed.getTime()) ||
        parsed.toISOString().slice(0, 10) !== date
    ) {
        return null;
    }

    return { date, start, end, guests };
}

// Check future time in Pakistan
async function isFuture(client, date, start) {

    const result = await client.query(
        `SELECT (
            $1::date + $2::time >
            CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Karachi'
        ) AS is_future`,
        [date, start]
    );

    return result.rows[0].is_future;
}

// Get available tables
const getAvailableTables = async (req, res) => {

    const booking = validateBooking(req.query);

    if (!booking) {
        return res.status(400).json({
            message: "Invalid date, time or guests"
        });
    }

    const { date, start, end, guests } = booking;

    try {

        if (!(await isFuture(pool, date, start))) {
            return res.status(400).json({
                message: "Reservation must be in the future"
            });
        }

        const result = await pool.query(
            `SELECT t.*
             FROM restaurant_tables t
             WHERE t.is_active = TRUE
               AND t.capacity >= $1
               AND NOT EXISTS (
                   SELECT 1
                   FROM reservations r
                   WHERE r.table_id = t.id
                     AND r.reservation_date = $2
                     AND r.status IN ('pending', 'confirmed')
                     AND r.start_time < $3::time
                     AND r.end_time > $4::time
               )
             ORDER BY t.capacity, t.table_number`,
            [guests, date, end, start]
        );

        res.json(result.rows);

    } catch (error) {

        console.log(error.message);

        res.status(500).json({
            message: "Failed to check availability"
        });
    }
};

// Create reservation
const createReservation = async (req, res) => {

    const booking = validateBooking(req.body);
    const tableId = Number(req.body.table_id);

    if (
        !booking ||
        !Number.isInteger(tableId) ||
        tableId <= 0
    ) {
        return res.status(400).json({
            message: "Invalid reservation details"
        });
    }

    const { date, start, end, guests } = booking;

    let client;

    try {

        client = await pool.connect();

        await client.query("BEGIN");

        // Lock selected table while booking
        const tableResult = await client.query(
            `SELECT *
             FROM restaurant_tables
             WHERE id = $1
             FOR UPDATE`,
            [tableId]
        );

        const table = tableResult.rows[0];

        if (
            !table ||
            !table.is_active ||
            table.capacity < guests
        ) {

            await client.query("ROLLBACK");

            return res.status(400).json({
                message: "Selected table is not suitable"
            });
        }

        if (!(await isFuture(client, date, start))) {

            await client.query("ROLLBACK");

            return res.status(400).json({
                message: "Reservation must be in the future"
            });
        }

        const conflict = await client.query(
            `SELECT id
             FROM reservations
             WHERE table_id = $1
               AND reservation_date = $2
               AND status IN ('pending', 'confirmed')
               AND start_time < $3::time
               AND end_time > $4::time`,
            [tableId, date, end, start]
        );

        if (conflict.rows.length > 0) {

            await client.query("ROLLBACK");

            return res.status(409).json({
                message: "Table already reserved for this time"
            });
        }

        const result = await client.query(
            `INSERT INTO reservations
             (
                 user_id,
                 table_id,
                 reservation_date,
                 start_time,
                 end_time,
                 guests,
                 status
             )
             VALUES ($1, $2, $3, $4, $5, $6, 'pending')
             RETURNING *`,
            [
                req.user.id,
                tableId,
                date,
                start,
                end,
                guests
            ]
        );

        await client.query("COMMIT");

        res.status(201).json({
            message: "Reservation created successfully",
            reservation: result.rows[0]
        });

    } catch (error) {

        if (client) {
            await client.query("ROLLBACK").catch(() => {});
        }

        if (error.code === "23P01") {
            return res.status(409).json({
                message: "Table already reserved for this time"
            });
        }

        console.log(error.message);

        res.status(500).json({
            message: "Failed to create reservation"
        });

    } finally {

        if (client) client.release();
    }
};

// Customer reservations
const getMyReservations = async (req, res) => {

    try {

        const result = await pool.query(
            `SELECT
                r.id,
                r.table_id,
                r.reservation_date::text AS reservation_date,
                r.start_time,
                r.end_time,
                r.guests,
                r.status,
                t.table_number
             FROM reservations r
             JOIN restaurant_tables t
                ON r.table_id = t.id
             WHERE r.user_id = $1
             ORDER BY r.id DESC`,
            [req.user.id]
        );

        res.json(result.rows);

    } catch (error) {

        res.status(500).json({
            message: "Failed to load reservations"
        });
    }
};

// Get all reservations - Staff
const getAllReservations = async (req, res) => {

    try {

        const result = await pool.query(
            `SELECT
                r.id,
                r.table_id,
                r.reservation_date::text AS reservation_date,
                r.start_time,
                r.end_time,
                r.guests,
                r.status,
                t.table_number,
                u.name AS customer_name,
                u.email AS customer_email
             FROM reservations r
             JOIN restaurant_tables t
                ON r.table_id = t.id
             JOIN users u
                ON r.user_id = u.id
             ORDER BY r.id DESC`
        );

        res.json(result.rows);

    } catch (error) {

        res.status(500).json({
            message: "Failed to load reservations"
        });
    }
};

// Update reservation status - Staff
const updateReservationStatus = async (req, res) => {

    const id = Number(req.params.id);
    const { status } = req.body;

    const transitions = {
        pending: ["confirmed", "cancelled"],
        confirmed: ["completed", "cancelled"],
        completed: [],
        cancelled: []
    };

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid reservation ID"
        });
    }

    try {

        const result = await pool.query(
            `SELECT *,
                (
                    reservation_date + end_time <=
                    CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Karachi'
                ) AS has_ended
             FROM reservations
             WHERE id = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reservation not found"
            });
        }

        const current = result.rows[0];

        if (
            !(transitions[current.status] || []).includes(status)
        ) {

            return res.status(400).json({
                message: "Invalid reservation status"
            });
        }

        if (status === "completed" && !current.has_ended) {

            return res.status(400).json({
                message: "Reservation time has not ended yet"
            });
        }

        const updated = await pool.query(
            `UPDATE reservations
             SET status = $1
             WHERE id = $2 AND status = $3
             RETURNING *`,
            [status, id, current.status]
        );

        if (updated.rows.length === 0) {
            return res.status(409).json({
                message: "Reservation changed. Refresh and try again."
            });
        }

        res.json({
            message: "Reservation status updated",
            reservation: updated.rows[0]
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to update reservation"
        });
    }
};

module.exports = {
    getAvailableTables,
    createReservation,
    getMyReservations,
    getAllReservations,
    updateReservationStatus
};