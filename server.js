import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import fetch from "node-fetch";

dotenv.config();

const app = express();

// __dirname fix
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ── Middlewares ──
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ── Home ──
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ── Health ──
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "Synapse AI",
    model: "llama-3.1-8b-instant",
    timestamp: new Date().toISOString(),
  });
});

// ─────────────────────────────
// 🤖 AI TASK GENERATOR (GROQ)
// ─────────────────────────────
app.post("/api/ai", async (req, res) => {
  const { goal } = req.body;

  if (!goal || typeof goal !== "string" || !goal.trim()) {
    return res.status(400).json({
      success: false,
      error: "Goal is required",
    });
  }

  try {
    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: [
            {
              role: "system",
              content:
                "You are a productivity AI. Return ONLY 5 short tasks, one per line. No extra text.",
            },
            {
              role: "user",
              content: `Goal: ${goal}`,
            },
          ],
          temperature: 0.7,
          max_tokens: 300,
        }),
      }
    );

    if (!response.ok) {
      const err = await response.text();
      console.error("[Synapse] Groq error:", err);

      return res.status(502).json({
        success: false,
        error: err,
      });
    }

    const data = await response.json();

    const output = data?.choices?.[0]?.message?.content || "";

    const tasks = output
      .split("\n")
      .map(t => t.replace(/^-|\*/g, "").trim())
      .filter(Boolean);

    return res.json({
      success: true,
      tasks: tasks.length
        ? tasks
        : [
            "Analyze goal",
            "Break into steps",
            "Start first task",
            "Track progress",
            "Complete review",
          ],
    });

  } catch (error) {
    console.error("[Synapse] Server error:", error);

    return res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
});

// ── Start server ──
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`🚀 Synapse AI running → http://localhost:${PORT}`);
  console.log("GROQ:", process.env.GROQ_API_KEY ? "OK" : "MISSING");
});