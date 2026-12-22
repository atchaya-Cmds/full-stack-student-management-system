const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// TiDB Cloud Database Connection
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    port: Number(process.env.DB_PORT),
    ssl: {
        minVersion: "TLSv1.2"
    }
});

// Home Route
app.get("/", (req, res) => {
    res.send("Student Management REST API is Running!");
});

// 1. Register Student
app.post("/students", (req, res) => {
    const { name, email, course, age } = req.body;

    const sql = "INSERT INTO students (name, email, course, age) VALUES (?, ?, ?, ?)";

    db.query(sql, [name, email, course, age], (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.status(201).json({
            message: "Student registered successfully!",
            studentId: result.insertId
        });
    });
});

// 2. Get All Students
app.get("/students", (req, res) => {
    const sql = "SELECT * FROM students";

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.json(results);
    });
});

// 3. Search Students by Name
app.get("/students/search/:name", (req, res) => {
    const searchName = "%" + req.params.name + "%";
    const sql = "SELECT * FROM students WHERE name LIKE ?";

    db.query(sql, [searchName], (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.json(results);
    });
});

// 4. Update Student
app.put("/students/:id", (req, res) => {
    const { name, email, course, age } = req.body;

    const sql = "UPDATE students SET name = ?, email = ?, course = ?, age = ? WHERE id = ?";

    db.query(sql, [name, email, course, age, req.params.id], (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json({
            message: "Student updated successfully!"
        });
    });
});

// 5. Delete Student
app.delete("/students/:id", (req, res) => {
    const sql = "DELETE FROM students WHERE id = ?";

    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json({
            message: "Student deleted successfully!"
        });
    });
});

// Connect Database and Start Server
db.connect((err) => {
    if (err) {
        console.log("Database connection failed:", err.message);
        return;
    }

    console.log("TiDB Cloud Database Connected Successfully!");

    app.listen(process.env.PORT || 5000, () => {
        console.log("Server running on port " + (process.env.PORT || 5000));
    });
});