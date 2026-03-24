// Import express framework
const express = require("express");

// Create express app instance
const app = express();

// Import DB connection (just to initialize connection)
const db = require("./config/db");

// Import all routes from routes file
const testRoutes = require("./routes/testRoutes");

// Middleware to parse incoming JSON data
// (needed to read req.body in POST requests)
app.use(express.json());

// This line is NOT needed (wrong usage)
// app.get("/", testRoutes);

// Correct way: use routes for all endpoints
// All routes inside testRoutes will be prefixed with "/"
app.use("/", testRoutes);

// Start server on port 3000
app.listen(3000, () => {
    console.log("server started on port 3000");
});

// Just a log to confirm server file is running
console.log("SERVER USING ROUTES FILE ");