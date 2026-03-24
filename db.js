// Import mysql2 with promise support (so we can use async/await)
const mysql = require("mysql2/promise");

// Create a connection pool (better than single connection)
// Pool = multiple reusable DB connections → faster & scalable
const db = mysql.createPool({
    host: "localhost",     // Database server (local machine)
    user: "root",          // MySQL username
    password: "Root1234@", // MySQL password
    database: "auth_db"    // Database name
});

// Just a log to confirm DB setup is initialized
console.log("MySQL pool created");

// Export this pool so we can use it in other files (routes, controllers)
module.exports = db;