require("dotenv").config();
const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const DB_FILE = process.env.DB_FILE || "aspirenext.db";

// Connect to SQLite DB
const db = new sqlite3.Database(DB_FILE, (err) => {
  if (err) console.error("DB connection error:", err.message);
  else console.log(`Connected to SQLite DB: ${DB_FILE}`);
});

// ---------------------
// Colleges APIs
// ---------------------

// Get all colleges (with optional filters)
app.get("/colleges", (req, res) => {
  let { location, course, minFee, maxFee, search, sort } = req.query;

  let query = "SELECT * FROM colleges WHERE 1=1";
  let params = [];

  if (location) {
    query += " AND location = ?";
    params.push(location);
  }
  if (course) {
    query += " AND course = ?";
    params.push(course);
  }
  if (minFee) {
    query += " AND fee >= ?";
    params.push(minFee);
  }
  if (maxFee) {
    query += " AND fee <= ?";
    params.push(maxFee);
  }
  if (search) {
    query += " AND name LIKE ?";
    params.push(`%${search}%`);
  }
  if (sort === "low") query += " ORDER BY fee ASC";
  else if (sort === "high") query += " ORDER BY fee DESC";

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// ---------------------
// Reviews APIs
// ---------------------

// Get all reviews
app.get("/reviews", (req, res) => {
  const query = `
    SELECT r.id, r.user_id, r.college_id, r.rating, r.comment, c.name AS college_name
    FROM reviews r
    JOIN colleges c ON r.college_id = c.id
    ORDER BY r.created_at DESC
  `;
  db.all(query, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Add a review
app.post("/reviews", (req, res) => {
  const { user_id = 1, college_id, rating, comment } = req.body;
  if (!college_id || !rating) return res.status(400).json({ error: "college_id and rating required" });

  const query = "INSERT INTO reviews (user_id, college_id, rating, comment) VALUES (?, ?, ?, ?)";
  db.run(query, [user_id, college_id, rating, comment || ""], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, user_id, college_id, rating, comment });
  });
});

// ---------------------
// Favorites APIs
// ---------------------

// Get all favorites
app.get("/favorites", (req, res) => {
  const user_id = 1; // default user
  const query = `
    SELECT f.id, c.*
    FROM favorites f
    JOIN colleges c ON f.college_id = c.id
    WHERE f.user_id = ?
  `;
  db.all(query, [user_id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Add to favorites
app.post("/favorites", (req, res) => {
  const user_id = 1; // default user
  const { college_id } = req.body;
  if (!college_id) return res.status(400).json({ error: "college_id required" });

  // check if already favorite
  db.get("SELECT * FROM favorites WHERE user_id=? AND college_id=?", [user_id, college_id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (row) return res.status(400).json({ error: "Already in favorites" });

    const query = "INSERT INTO favorites (user_id, college_id) VALUES (?, ?)";
    db.run(query, [user_id, college_id], function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, user_id, college_id });
    });
  });
});

// Remove from favorites
app.delete("/favorites/:id", (req, res) => {
  const id = req.params.id;
  db.run("DELETE FROM favorites WHERE id = ?", [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Removed from favorites" });
  });
});

// ---------------------
// Start server
// ---------------------
app.get("/", (req, res) => res.send("Backend is running!"));

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
