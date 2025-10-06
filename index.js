const express = require('express');
const db = require('./db');
const app = express();
const port = 8080;
const bodyParser = require("body-parser");

// ✅ Fix BigInt serialization globally
BigInt.prototype.toJSON = function() {
  return this.toString();
};

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));

// 🟩 GET all tasks
app.get('/tasks', async (req, res) => {
  try {
    const rows = await db.pool.query("SELECT * FROM tasks");
    res.json({
      success: true,
      data: rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// 🟦 POST create task
app.post('/tasks', async (req, res) => {
  const { id, description } = req.body;

  if (!description) {
    return res.status(400).json({ success: false, message: "Description is required" });
  }

  try {
    // Insert a new task
    const result = await db.pool.query(
      "INSERT INTO tasks (id, description) VALUES (?, ?)",
      [id, description]
    );

    // Get inserted ID (MariaDB returns it in insertId)
    const insertedId = result.insertId;

    // Fetch the newly created task
    const taskRows = await db.pool.query("SELECT * FROM tasks WHERE id = ?", [insertedId]);

    res.json({
      success: true,
      message: "Task added successfully",
      task: taskRows[0]
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// 🟨 PUT update task
app.put('/tasks', async (req, res) => {
  const { id, description, completed } = req.body;

  if (!id) {
    return res.status(400).json({ success: false, message: "Task ID is required" });
  }

  try {
    const result = await db.pool.query(
      "UPDATE tasks SET description = ?, completed = ? WHERE id = ?",
      [description, completed, id]
    );

    res.json({
      success: true,
      message: result.affectedRows > 0
        ? "Task updated successfully"
        : "No task found with that ID"
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// 🟥 DELETE task
app.delete('/tasks', async (req, res) => {
  const id = req.query.id;

  if (!id) {
    return res.status(400).json({ success: false, message: "Task ID is required" });
  }

  try {
    const result = await db.pool.query("DELETE FROM tasks WHERE id = ?", [id]);

    res.json({
      success: true,
      message: result.affectedRows > 0
        ? "Task deleted successfully"
        : "No task found with that ID"
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

app.listen(port, () => console.log(`✅ Server running on http://localhost:${port}`));
