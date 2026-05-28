const Note = require("./models/Note");
const User = require("./models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");


const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();

app.use(express.json());

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

app.get("/", (req, res) => {
  res.send("Notes App Backend Working");
});
app.post("/signup", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      username,
      email,
      password: hashedPassword,
    });

    res.json({
      message: "User registered successfully",
      user: newUser,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "User not found",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid password",
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1h",
      }
    );

    res.json({
      message: "Login successful",
      token,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

app.get("/note/:id", async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    res.json(note);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

app.put("/archive/:id", async (req, res) => {
  try {
    const note = await Note.findByIdAndUpdate(
      req.params.id,
      {
        archived: true,
      },
      {
        new: true,
      }
    );

    res.json({
      message: "Note archived successfully",
      note,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});


app.listen(3000, () => {
  console.log("Server started");
});

app.get("/notes/:userId", async (req, res) => {
  try {
    const notes = await Note.find({
      user: req.params.userId,
    });

    res.json(notes);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

app.post("/notes", async (req, res) => {
  try {
    const { title, content, userId } = req.body;

    const newNote = await Note.create({
      title,
      content,
      user: userId,
    });

    res.json({
      message: "Note created successfully",
      note: newNote,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});