const express = require("express");
const Book = require("../models/Book");
const router = express.Router();

/* ADD BOOK (ADMIN) */
router.post("/add", async (req, res) => {
  const book = new Book(req.body);
  await book.save();
  res.json({ message: "Book added" });
});

/* VIEW BOOKS (ALL) */
router.get("/", async (req, res) => {
  res.json(await Book.find());
});

/* DELETE BOOK (ADMIN) */
router.delete("/:id", async (req, res) => {
  await Book.findByIdAndDelete(req.params.id);
  res.json({ message: "Book deleted" });
});

/* ISSUE BOOK (STUDENT) */
router.post("/issue/:id", async (req, res) => {
  const { admissionNo, role } = req.body;
  const book = await Book.findById(req.params.id);

  book.availableCopies--;
  book.issuedTo.push({
    admissionNo,
    role,
    issueDate: new Date(),
    returnDate: new Date(Date.now() + 7 * 86400000)
  });

  await book.save();
  res.json({ message: "Book issued" });
});

module.exports = router;
