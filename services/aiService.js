import fetch from "node-fetch";

export const callAI = async (goal) => {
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
                "You are a productivity assistant. Return ONLY 5 short tasks, one per line.",
            },
            {
              role: "user",
              content: goal,
            },
          ],
          temperature: 0.7,
        }),
      }
    );

    const data = await response.json();

    // لو فيه خطأ من Groq
    if (!response.ok) {
      console.error("❌ Groq Error:", data);
      throw new Error(data?.error?.message || "Groq API failed");
    }

    const content = data?.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("Empty response from Groq");
    }

    return content;
  } catch (err) {
    console.error("❌ callAI Error:", err.message);
    throw err;
  }
};