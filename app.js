const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const cors = require("cors");
require("dotenv").config();

const User = require("./models/User");
const Book = require("./models/Book");
const IssuedBook = require("./models/IssuedBook");

const app = express();
app.use(express.json());
app.use(cors());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.error("MongoDB Error:", err));

/* ================= SIGNUP ================= */
app.post("/api/signup", async (req, res) => {
  try {
    const { admissionNo, name, email, password, role } = req.body;

    const exists = await User.findOne({ admissionNo });
    if (exists) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);
    await User.create({ admissionNo, name, email, password: hashed, role });

    res.json({ message: "Signup successful" });
  } catch (err) {
    res.status(500).json({ message: "Signup failed", error: err.message });
  }
});

/* ================= LOGIN (ALL ROLES) ================= */
app.post("/api/login", async (req, res) => {
  try {
    const { admissionNo, password } = req.body;

    // STATIC ADMIN
    if (admissionNo === "admin" && password === "admin123") {
      return res.json({ role: "admin", admissionNo: "admin" });
    }

    const user = await User.findOne({ admissionNo });
    if (!user) return res.status(404).json({ message: "User not found" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: "Invalid password" });

    res.json({ role: user.role, admissionNo: user.admissionNo });
  } catch (err) {
    res.status(500).json({ message: "Login failed", error: err.message });
  }
});

/* ================= BOOK CRUD ================= */
// Add Book (Admin)
app.post("/api/books", async (req, res) => {
  try {
    const { title, author, isbn, copies } = req.body;
    await Book.create({ 
      title, 
      author, 
      isbn, 
      copies: parseInt(copies), 
      availableCopies: parseInt(copies) 
    });
    res.json({ message: "Book added successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to add book", error: err.message });
  }
});

// Get All Books
app.get("/api/books", async (req, res) => {
  try {
    const books = await Book.find();
    res.json(books);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch books", error: err.message });
  }
});

// Update Book (Admin/Teacher)
app.put("/api/books/:id", async (req, res) => {
  try {
    const { title, author, isbn, copies } = req.body;
    await Book.findByIdAndUpdate(req.params.id, { 
      title, 
      author, 
      isbn, 
      copies: parseInt(copies)
    });
    res.json({ message: "Book updated successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to update book", error: err.message });
  }
});

// Delete Book (Admin)
app.delete("/api/books/:id", async (req, res) => {
  try {
    await Book.findByIdAndDelete(req.params.id);
    res.json({ message: "Book deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete book", error: err.message });
  }
});

/* ================= ISSUE BOOK ================= */
app.post("/api/issue", async (req, res) => {
  try {
    const { admissionNo, bookId } = req.body;

    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: "Book not found" });
    
    if (book.availableCopies <= 0) {
      return res.status(400).json({ message: "No copies available" });
    }

    // Check if already issued
    const alreadyIssued = await IssuedBook.findOne({ 
      admissionNo, 
      bookId, 
      returned: false 
    });
    if (alreadyIssued) {
      return res.status(400).json({ message: "Book already issued to you" });
    }

    const returnDate = new Date();
    returnDate.setDate(returnDate.getDate() + 14); // 14 days return

    await IssuedBook.create({
      admissionNo,
      bookId,
      issueDate: new Date(),
      returnDate
    });

    book.availableCopies -= 1;
    await book.save();

    res.json({ message: "Book issued successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to issue book", error: err.message });
  }
});

/* ================= GET ISSUED BOOKS ================= */
// Get issued books for specific student
app.get("/api/issued/:admissionNo", async (req, res) => {
  try {
    const data = await IssuedBook.find({ 
      admissionNo: req.params.admissionNo 
    }).populate("bookId");
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch issued books", error: err.message });
  }
});

// Get all issued books (for Teacher/Admin)
app.get("/api/issued", async (req, res) => {
  try {
    const data = await IssuedBook.find().populate("bookId");
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch issued books", error: err.message });
  }
});

/* ================= RETURN BOOK ================= */
app.post("/api/return/:id", async (req, res) => {
  try {
    const issuedBook = await IssuedBook.findById(req.params.id);
    if (!issuedBook) return res.status(404).json({ message: "Issue record not found" });

    issuedBook.returned = true;
    await issuedBook.save();

    const book = await Book.findById(issuedBook.bookId);
    if (book) {
      book.availableCopies += 1;
      await book.save();
    }

    res.json({ message: "Book returned successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to return book", error: err.message });
  }
});

const PORT = process.env.PORT || 3030;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));