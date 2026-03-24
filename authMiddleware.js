// Import JWT library to verify tokens
const jwt = require("jsonwebtoken");

// Secret key used to sign and verify JWT tokens
// (Same key must be used during login token creation)
const SECRET_KEY = "mysecretkey";

// Middleware function to protect routes
const authMiddleware = (req, res, next) => {
    try {
        // 1. Get token from request headers
        // Usually sent as: Authorization: <token>
        const token = req.headers.authorization;

        // 2. If no token → block access
        if (!token) {
            return res.status(401).send("Access denied, No token");
        }

        // 3. Verify token using secret key
        // If valid → returns decoded data (payload)
        const decoded = jwt.verify(token, SECRET_KEY);

        // 4. Attach decoded user data to request object
        // So we can use it in next routes (req.user)
        req.user = decoded;

        // 5. Allow request to continue to next route
        next();

    } catch (error) {
        // If token is invalid or expired → block access
        return res.status(401).send("Invalid token ");
    }
};

// Export middleware to use in routes
module.exports = authMiddleware;