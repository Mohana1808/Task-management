
const express = require("express");
const router = express.Router();
const pool = require("../db");

// 1. CREATE TASK
router.post("/", async (req, res) => {
    try {
        const { title, description } = req.body;

        if (!title) {
            return res.status(400).json({
                message: "Title is required"
            });
        }

        const result = await pool.query(
            `INSERT INTO tasks (title, description)
             VALUES ($1, $2)
             RETURNING *`,
            [title, description || null]
        );

        res.status(201).json({
            message: "Task created successfully",
            data: result.rows[0]
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 2. READ ALL TASKS
router.get("/", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM tasks ORDER BY id DESC"
        );

        res.status(200).json({
            data: result.rows
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3. UPDATE TASK
router.put("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, status } = req.body;

        const result = await pool.query(
            `UPDATE tasks
             SET title = $1,
                 description = $2,
                 status = $3
             WHERE id = $4
             RETURNING *`,
            [title, description, status, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json({
            message: "Task updated successfully",
            data: result.rows[0]
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 4. DELETE TASK
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            "DELETE FROM tasks WHERE id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json({
            message: "Task deleted successfully"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
