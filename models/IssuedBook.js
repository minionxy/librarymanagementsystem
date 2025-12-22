const mongoose = require("mongoose");

const issuedBookSchema = new mongoose.Schema({
  admissionNo: { type: String, required: true },
  bookId: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
  issueDate: { type: Date, default: Date.now },
  returnDate: { type: Date, required: true },
  returned: { type: Boolean, default: false }
});

module.exports = mongoose.model("IssuedBook", issuedBookSchema);