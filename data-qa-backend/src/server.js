import express from "express";
import multer from "multer";
import cors from "cors"; // Install this: npm install cors
import path from "path";
import { fileURLToPath } from "url";
import { runQA } from "./services/qaProcessor.js";
import { askAi } from "./services/aiQaCopilot.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const upload = multer({ dest: "uploads/" });

// 1. Enable CORS so React can talk to Node
app.use(cors()); 
app.use(express.json());

// 2. Serve static files from the React build folder (after you run npm run build)
app.use(express.static(path.join(__dirname, "../frontend/build")));

// Analysis Route
app.post("/api/analyze/:type", upload.single("file"), async (req, res) => {
  try {
    const { type } = req.params;
    const outputClean = `./output/${type}_cleaned.csv`;
    const outputReport = `./output/${type}_report.csv`;
    const report = await runQA(req.file.path, outputClean, outputReport, type);
    res.json({ message: "Analysis complete", report });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Chat Route
app.post("/api/chat", async (req, res) => {
  try {
    const { question } = req.body;
    const answer = await askAi(question);
    res.json({ answer });
  } catch (error) {
    res.status(500).json({ error: "AI Service Error" });
  }
});

// 3. Catch-all route to serve React's index.html
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/build", "index.html"));
});

app.listen(3000, () => console.log("🚀 Server running on http://localhost:3000"));
// import express from "express";
// import multer from "multer";
// import path from "path";
// import { fileURLToPath } from "url";
// import cors from "cors"; // 1. Import CORS
// import { runQA } from "./services/qaProcessor.js";

// const app = express();
// const upload = multer({ dest: "uploads/" });

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);
// const frontendPath = path.join(__dirname, "../frontend/build");

// // --- MIDDLEWARE SECTION (Must be above routes) ---

// // 2. Enable CORS for your React Dev Server
// app.use(cors({
//   origin: "http://localhost:3001", // Allow your React app's URL
//   methods: ["GET", "POST"],
//   allowedHeaders: ["Content-Type"]
// }));

// app.use(express.json());

// // 3. Set Security Headers
// app.use((req, res, next) => {
//   res.setHeader(
//     "Content-Security-Policy",
//     "default-src 'self'; connect-src 'self' http://localhost:3000 http://localhost:3001; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline' 'unsafe-eval';"
//   );
//   next();
// });

// // 4. Serve static files
// app.use(express.static(frontendPath));

// // --- ROUTES SECTION ---

// app.post("/api/analyze/:type", upload.single("file"), async (req, res) => {
//   try {
//     const { type } = req.params;
//     const outputClean = `./output/${type}_cleaned.csv`;
//     const outputReport = `./output/${type}_report.csv`;

//     const report = await runQA(req.file.path, outputClean, outputReport, type);
//     res.json({ message: "Analysis complete", report });
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// });

// app.get("*", (req, res) => {
//   res.sendFile(path.join(frontendPath, "index.html"));
// });

// app.listen(3000, () => console.log("🚀 Server running on http://localhost:3000"));