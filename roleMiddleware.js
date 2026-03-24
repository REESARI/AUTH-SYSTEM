// Role-based middleware
// This function takes a role (like "admin" or "user")
// and returns a middleware function
const roleMiddleware = (role) => {

    // Actual middleware function
    return (req, res, next) => {

        // req.user comes from authMiddleware (decoded JWT)
        // It contains user info like id, email, role

        // Check if user's role matches required role
        if (req.user.role !== role) {
            // If not matching → block access
            return res.status(403).send("Access denied 🚫");
        }

        // If role matches → allow access to next route
        next();
    };
};

// Export middleware
module.exports = roleMiddleware;