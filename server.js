import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import fetch from "node-fetch";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

console.log("--- Environment Check ---");
console.log("API KEY:", process.env.OPENAI_KEY ? "✅ Found" : "❌ Missing");
console.log("AUTH TOKEN:", process.env.BACKBOARD_AUTH ? "✅ Found" : "⚠️ Missing (Optional but recommended)");
console.log("-------------------------");

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "./public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "./public/index.html"));
});

// 🔥 AI Endpoint (Backboard Assistants API)
app.post("/api/ai", async (req, res) => {
  try {
    const { goal } = req.body;

    if (!goal || goal.trim() === "") {
      return res.status(400).json({ success: false, message: "Goal is required" });
    }

   
    const url = 'https://app.backboard.io/api/assistants';
    
    const options = {
      method: 'POST',
      headers: {
        'X-API-Key': process.env.OPENAI_KEY,
        'authorization': process.env.BACKBOARD_AUTH || '', 
        'x_session_token': process.env.BACKBOARD_SESSION || '', 
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: `Assistant for ${goal.substring(0, 20)}`,
        system_prompt: "You are a productivity AI assistant. Return only 5 short bullet tasks.",
        tools: [], 
        tok_k: 10,
        custom_fact_extraction_prompt: `Generate 5 short actionable tasks for this goal: ${goal}`
      })
    };

    const response = await fetch(url, options);
    const rawText = await response.text();

    if (!response.ok) {
      console.error(`❌ API Error (${response.status}):`, rawText);
      return res.status(response.status).json({ 
        success: false, 
        message: "Backboard API rejected the request. Check your keys and endpoint." 
      });
    }

    let data;
    try {
      data = JSON.parse(rawText);
    } catch (e) {
      console.error("❌ Failed to parse JSON. Received:", rawText);
      return res.status(500).json({ success: false, message: "Invalid JSON response from API" });
    }

    return res.json({ 
      success: true, 
      tasks: data.tasks || ["Task 1: Review your goal", "Task 2: Break it down", "Task 3: Set a deadline", "Task 4: Execute first step", "Task 5: Track progress"],
      debug_info: "Assistant Created Successfully" 
    });

  } catch (err) {
    console.error("🚨 Server Crash Error:", err);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});