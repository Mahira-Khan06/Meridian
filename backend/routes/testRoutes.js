

import express from "express";
import mongoose from "mongoose";

const router = express.Router();

// Example schema
const TestSchema = new mongoose.Schema({
  name: String,
  message: String,
});

const TestModel = mongoose.model("Test", TestSchema);

// Route to get all test entries
router.get("/", async (req, res) => {
  try {
    const data = await TestModel.find();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// Route to add a test entry
router.post("/", async (req, res) => {
  try {
    const { name, message } = req.body;
    const newTest = new TestModel({ name, message });
    await newTest.save();
    res.json(newTest);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
