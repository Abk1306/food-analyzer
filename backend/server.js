const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("./db");
const auth = require("./middleware/auth");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

/* =========================
   ROOT CHECK (optional)
========================= */
app.get("/", (req, res) => {
  res.send("API is running 🚀");
});

/* =========================
   REGISTER USER
========================= */
app.post("/api/register", async (req, res) => {
  const { name, email, password } = req.body;

  try {
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    const check = await db.query("SELECT * FROM users WHERE email=$1", [email]);

    if (check.rows.length > 0) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await db.query(
      `INSERT INTO users (name, email, password)
       VALUES ($1, $2, $3) RETURNING *`,
      [name, email, hashedPassword]
    );

    const user = result.rows[0];

    const token = jwt.sign({ id: user.id, role: user.role, role: user.role }, process.env.JWT_SECRET);

    res.json({ token, user });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Registration failed" });
  }
});

/* =========================
   LOGIN USER
========================= */
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const result = await db.query("SELECT * FROM users WHERE email=$1", [email]);

    if (result.rows.length === 0) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const user = result.rows[0];

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET);

    const userResponse = { ...user };
    delete userResponse.password;

    res.json({ token, user: userResponse });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Login failed" });
  }
});

/* =========================
   ADD DIET
========================= */
app.post("/api/diet", async (req, res) => {
  const { user_id, food_name, calories, meal_type } = req.body;

  try {
    await db.query(
      `INSERT INTO diet_logs (user_id, food_name, calories, meal_type, date)
       VALUES ($1,$2,$3,$4,CURRENT_DATE)`,
      [user_id, food_name, calories, meal_type]
    );

    res.json({ message: "Diet saved ✅" });
  } catch (err) {
    console.log(err);
    res.status(500).send("Error");
  }
});

/* =========================
   ADD WATER
========================= */
app.post("/api/water", async (req, res) => {
  const { user_id, amount } = req.body;

  try {
    await db.query(
      `INSERT INTO water_intake (user_id, amount, date)
       VALUES ($1,$2,CURRENT_DATE)`,
      [user_id, amount]
    );

    res.json({ message: "Water saved ✅" });
  } catch (err) {
    console.log(err);
  }
});

/* =========================
   DASHBOARD DATA
========================= */
app.get("/api/dashboard/:id", async (req, res) => {
  const user_id = req.params.id;

  try {
    const diet = await db.query(
      `SELECT * FROM diet_logs WHERE user_id=$1 AND date=CURRENT_DATE`,
      [user_id]
    );

    const water = await db.query(
      `SELECT COALESCE(SUM(amount),0) AS total FROM water_intake 
       WHERE user_id=$1 AND date=CURRENT_DATE`,
      [user_id]
    );

    res.json({
      diet: diet.rows,
      water: water.rows[0].total
    });
  } catch (err) {
    console.log(err);
    res.status(500).send("Error");
  }
});

/* =========================
   ADMIN GET ALL USERS
========================= */
app.get("/api/admin/users", auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: "Access denied" });
    }

    const users = await db.query("SELECT id, name, email, role FROM users");
    res.json(users.rows);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error fetching users" });
  }
});

/* =========================
   ADMIN DELETE USER
========================= */
app.delete("/api/admin/users/:id", auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: "Access denied" });
    }

    const userId = req.params.id;
    await db.query("DELETE FROM users WHERE id = $1", [userId]);
    res.json({ message: "User deleted successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error deleting user" });
  }
});

/* =========================
   ADMIN GET USER ACTIVITIES
========================= */
app.get("/api/admin/users/:id/activities", auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: "Access denied" });
    }

    const userId = req.params.id;

    const diet = await db.query("SELECT * FROM diet_logs WHERE user_id = $1 ORDER BY date DESC", [userId]);
    const water = await db.query("SELECT * FROM water_intake WHERE user_id = $1 ORDER BY date DESC", [userId]);
    const activities = await db.query("SELECT * FROM activities WHERE user_id = $1 ORDER BY date DESC", [userId]);

    res.json({
      diet: diet.rows,
      water: water.rows,
      activities: activities.rows
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error fetching user activities" });
  }
});

/* =========================
   SERVER START
========================= */
app.listen(5000, () => {
  console.log("Server running on port 5000 🚀");
});