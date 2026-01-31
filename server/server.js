import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import fetch from "node-fetch";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();
console.log("ENV KEY:", process.env.OPENROUTER_KEY);

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, "../client")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../client/index.html"));
});

app.post("/api/ai", async (req, res) => {
  try {
    const { goal } = req.body;

    if (!goal || goal.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Goal is required"
      });
    }

    if (!process.env.OPENROUTER_KEY) {
      return res.status(500).json({
        success: false,
        message: "AI key not configured"
      });
    }

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "http://localhost:3001",
          "X-Title": "Synapse AI"
        },
        body: JSON.stringify({
          model: "openai/gpt-3.5-turbo",
          messages: [
            {
              role: "system",
              content:
                "You are a productivity AI assistant. Return only 5 short bullet tasks."
            },
            {
              role: "user",
              content: `Generate 5 short actionable tasks for: ${goal}`
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("OpenRouter Error:", data);
      return res.status(500).json({
        success: false,
        message: data.error?.message || "AI request failed"
      });
    }

    const aiText = data.choices?.[0]?.message?.content || "";

    const tasks = aiText
      .split("\n")
      .filter((line) => line.trim() !== "")
      .map((line) => line.replace(/^\d+[\).\-\s]*/, "").trim());

    return res.json({
      success: true,
      tasks
    });

  } catch (err) {
    console.error("Server Error:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
});

app.listen(3001, () =>
  console.log("🚀 Server running at http://localhost:3001")
);
