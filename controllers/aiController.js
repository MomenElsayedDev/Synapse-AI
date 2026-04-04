import { callAI } from "../services/aiService.js";

export const generateTasks = async (req, res) => {
  try {
    const { goal } = req.body;

    if (!goal || goal.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Goal is required"
      });
    }

    const aiResponse = await callAI(goal);

    const tasks = aiResponse
      .split("\n")
      .filter((line) => line.trim() !== "")
      .map((line) =>
        line.replace(/^\d+[\).\-\s]*/, "").trim()
      );

    return res.status(200).json({
      success: true,
      tasks
    });

  } catch (error) {
    console.error("AI Controller Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "AI generation failed"
    });
  }
};
