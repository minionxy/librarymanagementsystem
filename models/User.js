const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  admissionNo: { type: String },
  name: String,
  email: String,
  password: String,
  role: { type: String, enum: ["student", "teacher"] }
});

module.exports = mongoose.model("User", userSchema);
