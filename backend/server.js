require("dotenv").config();
const express = require("express");
const cors = require("cors");
const pool = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

// Database test
app.get("/api/test-db", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT current_database()"
        );

        res.json({
            message: "Database connected",
            database: result.rows[0].current_database
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.get("/api/db-version", async (req, res) => {
    try {
        const result = await pool.query("SELECT version()");
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Task routes
const taskRoutes = require("./routes/taskRoutes");
app.use("/api/tasks", taskRoutes);

app.listen(process.env.PORT || 5000, () => {
    console.log("Server running on port 5000");
});
