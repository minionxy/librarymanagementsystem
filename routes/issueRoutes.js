const express = require("express");
const Issue = require("../models/Issue");
const Book = require("../models/Book");
const router = express.Router();

/* STUDENT ISSUE BOOK */
router.post("/issue", async (req, res) => {
  const { userId, bookId } = req.body;
  await Issue.create({
    userId,
    bookId,
    issueDate: new Date(),
    returnDate: new Date(Date.now() + 7 * 86400000)
  });
  await Book.findByIdAndUpdate(bookId, { available: false });
  res.json({ message: "Book issued" });
});

/* TEACHER VIEW ISSUED */
router.get("/", async (req, res) => {
  const issued = await Issue.find().populate("bookId");
  res.json(issued);
});

module.exports = router;
