const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  isbn: { type: String, required: true },
  copies: { type: Number, default: 1 },
  availableCopies: { type: Number, default: 1 }
});

module.exports = mongoose.model("Book", bookSchema);