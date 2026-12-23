
const pool = require("./config/db");
const bcrypt = require("bcryptjs");

const createStaff = async () => {
    try {
        const name = "Restaurant Staff";
        const email = "staff@restaurant.com";
        const password = process.env.STAFF_PASSWORD;

        if (!password || password.length < 6) {
            console.log("Set a valid STAFF_PASSWORD in .env");
            return;
        }

        const hashedPassword = await bcrypt.hash(
            password,
            10
        );

        const result = await pool.query(
            `INSERT INTO users (name, email, password, role)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (email) DO NOTHING
             RETURNING id, name, email, role`,
            [name, email, hashedPassword, "staff"]
        );

        if (result.rows.length === 0) {
            console.log("Email already exists");
        } else {
            console.log("Staff created successfully");
            console.log(result.rows[0]);
        }

    } catch (error) {
        console.log(error.message);

    } finally {
        await pool.end();
    }
};

createStaff();
