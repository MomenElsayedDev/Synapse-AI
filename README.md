# 🚀 Synapse AI  
### AI-Powered Productivity Engine

Synapse AI is a smart productivity web application designed to help users break down their goals into actionable tasks using Artificial Intelligence.

It combines goal tracking, task management, and AI-powered task generation to improve focus, organization, and execution.

---

![Synapse AI Banner](assets/banner.png)

---

## ✨ Features

- 🎯 Create and manage personal goals
- ✅ Add, complete, and track tasks
- 🤖 AI-powered task generation (via OpenRouter API)
- 📊 Productivity score calculation
- 🔐 Authentication system (Login / Sign Up)
- 🎨 Clean and intuitive UI
- ⚡ Real-time updates

---

## 🧠 AI Integration

Synapse AI uses the OpenRouter API to generate:

- 5 short actionable tasks for any goal
- Clean formatted output
- Smart productivity assistance

---

## 🏗️ Project Structure

```
Synapse-AI/
│
├── client/                     # Frontend
├── assets/
│    └── banner.png
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── server/                     # Backend
│   │
│   ├── controllers/
│   │   └── aiController.js
│   │
│   ├── routes/
│   │   └── ai.js
│   │
│   ├── services/
│   │   └── aiService.js
│   │
│   ├── server.js               # Main Entry Point
│   └── .env
│
├── package.json
└── README.md
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the repository

```bash
git clone https://github.com/yourusername/synapse-ai.git
cd synapse-ai
```
```bash
2️⃣ Install dependencies
```
npm install
```bash
3️⃣ Setup Environment Variables
Inside the server folder, create a file:
.env
Add your OpenRouter API key:
OPENROUTER_KEY=your_api_key_here
```
```bash
4️⃣ Run the Server
cd server
node server.js
Server will run on:
```
```bash
http://localhost:3001
🔌 API Endpoint
POST /api/ai
Generates AI-based tasks.
```

```bash
4️⃣ Run the Server
http://localhost:3001
```

```bash
👨‍💻 Author
Moamen El-Sayed Abouhaty
```