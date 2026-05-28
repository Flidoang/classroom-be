import express from "express";
import cors from "cors";

import subjectRouter from "../src/routes/subject.js";

const app = express();
const PORT = 8000;

// Enable CORS
app.use(cors({
  origin: process.env.FE_URL,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  credentials: true,
}))

// Middleware
app.use(express.json());

// Routes
app.use("/api/v1/subjects", subjectRouter);

// Root GET route
app.get("/", (req, res) => {
  res.json({ message: "Welcome to the Classroom API" });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
