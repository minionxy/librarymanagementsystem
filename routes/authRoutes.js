const express = require("express");
const bcrypt = require("bcrypt");
const User = require("../models/User");
const router = express.Router();

/* STUDENT & TEACHER SIGNUP */
router.post("/signup", async (req, res) => {
  const { name, admissionNo, role, password } = req.body;
  const hashed = bcrypt.hashSync(password, 10);

  await new User({ name, admissionNo, role, password: hashed }).save();
  res.json({ message: "Signup successful" });
});

/* LOGIN */
router.post("/login", async (req, res) => {
  const { admissionNo, password } = req.body;

  // ADMIN LOGIN (STATIC)
  if (admissionNo === "admin" && password === "admin123") {
    return res.json({ role: "admin" });
  }

  const user = await User.findOne({ admissionNo });
  if (!user) return res.status(400).json({ message: "User not found" });

  const match = bcrypt.compareSync(password, user.password);
  if (!match) return res.status(400).json({ message: "Invalid password" });

  res.json({ role: user.role, admissionNo });
});

module.exports = router;
