
const jwt = require("jsonwebtoken");

// Verify JWT Token
const authenticate = (req, res, next) => {

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Access denied. Token required"
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {
        res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};


// Allow Staff Only
const staffOnly = (req, res, next) => {

    if (req.user.role !== "staff") {
        return res.status(403).json({
            message: "Access denied. Staff only"
        });
    }

    next();
};


// Allow Customers Only
const customerOnly = (req, res, next) => {

    if (req.user.role !== "customer") {
        return res.status(403).json({
            message: "Access denied. Customers only"
        });
    }

    next();
};

module.exports = {
    authenticate,
    staffOnly,
    customerOnly
};
