const express = require("express");
const db = require("../db");
const router = express.Router();

// Get reviews for a college
router.get("/:collegeId", (req, res) => {
  const { collegeId } = req.params;
  db.all("SELECT * FROM reviews WHERE college_id = ?", [collegeId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Add a review
router.post("/", (req, res) => {
  const { college_id, user, comment, rating } = req.body;
  db.run(
    "INSERT INTO reviews (college_id, user, comment, rating) VALUES (?, ?, ?, ?)",
    [college_id, user, comment, rating],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, college_id, user, comment, rating });
    }
  );
});

module.exports = router;
