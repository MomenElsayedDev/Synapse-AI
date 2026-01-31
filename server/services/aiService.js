import fetch from "node-fetch";

export const callAI = async (goal) => {
  const response = await fetch(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.AI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "openai/gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are a productivity AI assistant."
          },
          {
            role: "user",
            content: `Generate 5 short actionable tasks for this goal: ${goal}`
          }
        ]
      })
    }
  );

  if (!response.ok) {
    throw new Error("AI API request failed");
  }

  const data = await response.json();

  return data.choices[0].message.content;
};
