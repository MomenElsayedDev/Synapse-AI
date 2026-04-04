let goals = [];
let currentUser = localStorage.getItem("proGoalSession");

async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

function logout() {
  localStorage.removeItem("proGoalSession");
  location.reload();
}

if (currentUser) {
  document.getElementById("authOverlay").style.display = "none";
  goals = JSON.parse(localStorage.getItem(`goals_${currentUser}`)) || [];
}

function save() {
  localStorage.setItem(`goals_${currentUser}`, JSON.stringify(goals));
}

function toggleMode() {
  const body = document.body;
  body.classList.toggle("dark");
  const themeBtn = document.querySelector('button[onclick="toggleMode()"]');
  const icon = themeBtn.querySelector("i");
  const text = themeBtn.querySelector("span");

  if (body.classList.contains("dark")) {
    icon.className = "fa-solid fa-sun";
    if (text) text.innerText = "Light Mode";
  } else {
    icon.className = "fa-solid fa-moon";
    if (text) text.innerText = "Dark Mode";
  }
}

// تحديث دالة التبديل لتشمل الأقسام الجديدة
function switchTab(tab) {
  const views = [
    "dashView",
    "boardView",
    "pomoView",
    "quoteView",
    "historyView",
  ];

  const btns = ["btnDash", "btnBoard", "btnPomo", "btnQuote", "btnHistory"];

  views.forEach((v) => (document.getElementById(v).style.display = "none"));
  btns.forEach((b) => {
    const el = document.getElementById(b);
    if (el) el.classList.remove("active");
  });

  document.getElementById(tab + "View").style.display = "block";

  const activeBtn = document.getElementById(
    "btn" + tab.charAt(0).toUpperCase() + tab.slice(1),
  );

  if (activeBtn) activeBtn.classList.add("active");

  if (tab === "dash" || tab === "board") render();
  if (tab === "history") renderHistory();
}

function updateStats() {
  const totalGoals = goals.length;
  let totalTasks = 0;
  let doneTasks = 0;

  goals.forEach((g) => {
    totalTasks += g.tasks.length;
    doneTasks += g.tasks.filter((t) => t.done).length;
  });

  const efficiency = totalTasks
    ? Math.round((doneTasks / totalTasks) * 100)
    : 0;

  document.getElementById("statTotalGoals").innerText = totalGoals;
  document.getElementById("statTasksDone").innerText = doneTasks;
  document.getElementById("statEfficiency").innerText = efficiency + "%";

  // 👇 ده المهم
  const scoreEl = document.getElementById("statProductivity");
  if (scoreEl) {
    scoreEl.innerText = calculateProductivityScore();
  }
}

function addGoal() {
  const val = document.getElementById("goalInput").value;
  if (!val) return;
  goals.push({ id: Date.now(), title: val, tasks: [] });
  document.getElementById("goalInput").value = "";
  save();
  render();
}

function deleteGoal(id) {
  if (confirm("Delete this goal?")) {
    goals = goals.filter((g) => g.id !== id);
    save();
    render();
  }
}

function addTask(goalId) {
  const t = prompt("Task description:");
  if (t) {
    goals
      .find((g) => g.id === goalId)
      .tasks.push({ id: Date.now(), text: t, done: false });
    save();
    render();
  }
}

function deleteTask(goalId, taskId) {
  const goal = goals.find((g) => g.id === goalId);
  goal.tasks = goal.tasks.filter((t) => t.id !== taskId);
  save();
  render();
}

function editTask(goalId, taskId) {
  const goal = goals.find((g) => g.id === goalId);
  const task = goal.tasks.find((t) => t.id === taskId);
  const newVal = prompt("Update task:", task.text);
  if (newVal) {
    task.text = newVal;
    save();
    render();
  }
}

function toggleTask(goalId, taskId) {
  const goal = goals.find((g) => g.id === goalId);
  const task = goal.tasks.find((t) => t.id === taskId);
  task.done = !task.done;
  const allDone = goal.tasks.length > 0 && goal.tasks.every((tk) => tk.done);

  if (allDone && task.done) {
    confetti({ particleCount: 200, spread: 80, origin: { y: 0.6 } });
    const popup = document.getElementById("congrats-popup");
    const goalName = document.getElementById("congrats-goal-name");
    if (popup) {
      goalName.innerText = "Completed: " + goal.title;
      popup.style.display = "block";
      setTimeout(() => (popup.style.display = "none"), 3000);
    }
  }
  save();
  render();
}

function createGoalHTML(goal) {
  const done = goal.tasks.filter((t) => t.done).length;
  const total = goal.tasks.length;
  const perc = total ? Math.round((done / total) * 100) : 0;
  return `
            <div class="goal-card">
                <div class="goal-header">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <h3 class="goal-title">${goal.title}</h3>
                        <i class="fa-solid fa-pen action-icon" onclick="editGoal(${goal.id})"></i>
                    </div>
                    <i class="fa-solid fa-trash-can action-icon" style="color:var(--danger)" onclick="deleteGoal(${goal.id})"></i>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${perc}%"></div></div>
                <div class="task-list">
                    ${goal.tasks
                      .map(
                        (tk) => `
                        <div class="task-row">
                            <div class="task-left">
                                <div class="check-btn ${tk.done ? "done" : ""}" onclick="toggleTask(${goal.id}, ${tk.id})">
                                    ${tk.done ? '<i class="fa-solid fa-check"></i>' : ""}
                                </div>
                                <span style="${tk.done ? "text-decoration:line-through; opacity:0.5" : ""}">${tk.text}</span>
                            </div>
                            <div class="task-actions">
                                <i class="fa-solid fa-pen action-icon" onclick="editTask(${goal.id}, ${tk.id})"></i>
                                <i class="fa-solid fa-xmark action-icon" style="color:var(--danger)" onclick="deleteTask(${goal.id}, ${tk.id})"></i>
                            </div>
                        </div>
                    `,
                      )
                      .join("")}
                </div>
                <button class="add-task-btn" onclick="addTask(${goal.id})"><i class="fa-solid fa-plus"></i> Add New Task</button>
                            <button class="add-task-btn"
        style="margin-top:8px;background:linear-gradient(45deg,#6366f1,#8b5cf6)"
        onclick="aiSuggestTasks(${goal.id})">
    🤖 AI Suggest Tasks
</button>

            </div>`;
}

function render() {
  const container = document.getElementById("goalsContainer");
  const colTodo = document.getElementById("colTodo");
  const colProgress = document.getElementById("colProgress");
  const colDone = document.getElementById("colDone");
  container.innerHTML = "";
  colTodo.innerHTML = "";
  colProgress.innerHTML = "";
  colDone.innerHTML = "";
  goals.forEach((g) => {
    const html = createGoalHTML(g);
    container.innerHTML += html;
    const done = g.tasks.filter((t) => t.done).length;
    const perc = g.tasks.length ? (done / g.tasks.length) * 100 : 0;
    if (perc === 0) colTodo.innerHTML += html;
    else if (perc === 100) colDone.innerHTML += html;
    else colProgress.innerHTML += html;
  });
  updateStats();
}

function editGoal(goalId) {
  const goal = goals.find((g) => g.id === goalId);
  const newTitle = prompt("Update Goal Title:", goal.title);
  if (newTitle && newTitle.trim() !== "") {
    goal.title = newTitle;
    save();
    render();
  }
}

let timerInterval;
let secondsLeft = 25 * 60;

function startPomo() {
  if (timerInterval) return;
  timerInterval = setInterval(() => {
    secondsLeft--;
    updateTimerUI();
    if (secondsLeft <= 0) {
      clearInterval(timerInterval);
      alert("Time to take a break!");
      resetPomo();
    }
  }, 1000);
}

function resetPomo() {
  clearInterval(timerInterval);
  timerInterval = null;
  secondsLeft = 25 * 60;
  updateTimerUI();
}

function updateTimerUI() {
  const m = Math.floor(secondsLeft / 60);
  const s = secondsLeft % 60;
  document.getElementById("timerDisplay").innerText =
    `${m}:${s < 10 ? "0" : ""}${s}`;
}

const quotesDB = [
  {
    t: "Believe you can and you're halfway there.",
    a: "Theodore Roosevelt",
  },
  {
    t: "Action is the foundational key to all success.",
    a: "Pablo Picasso",
  },
  {
    t: "Don't watch the clock; do what it does. Keep going.",
    a: "Sam Levenson",
  },
  {
    t: "Your big opportunity may be right where you are now.",
    a: "Napoleon Hill",
  },
];

function newQuote() {
  const q = quotesDB[Math.floor(Math.random() * quotesDB.length)];
  document.getElementById("textQ").innerText = `"${q.t}"`;
  document.getElementById("authorQ").innerText = `- ${q.a}`;
}

if (currentUser) {
  if (goals.length === 0) {
    goals = [
      {
        id: 1,
        title: "English Language",
        tasks: [
          { id: 11, text: "Read 5 pages", done: true },
          { id: 12, text: "Listen to BBC", done: false },
        ],
      },
      {
        id: 2,
        title: "Project Alpha",
        tasks: [
          { id: 21, text: "Setup DB", done: true },
          { id: 22, text: "Design Logo", done: true },
        ],
      },
    ];
    save();
  }
  render();
}

function renderHistory() {
  const historyList = document.getElementById("historyList");

  const completedGoals = goals.filter((g) => {
    return g.tasks.length > 0 && g.tasks.every((t) => t.done);
  });

  if (completedGoals.length === 0) {
    historyList.innerHTML = `<div style="text-align:center; padding:40px; color:var(--text-muted);">
            <i class="fa-solid fa-hourglass-start" style="font-size:2rem; margin-bottom:10px;"></i>
            <p>No completed goals yet. Keep pushing!</p>
        </div>`;
    return;
  }

  historyList.innerHTML = completedGoals
    .map(
      (g) => `
        <div class="history-item">
            <div>
                <strong style="color:var(--success)">${g.title}</strong>
                <div style="font-size:0.8rem; color:var(--text-muted); margin-top:4px;">
                    <i class="fa-solid fa-list-check"></i> ${g.tasks.length} Tasks Completed
                </div>
            </div>
            <div style="text-align:right">
                <span style="background:rgba(16, 185, 129, 0.1); color:var(--success); padding:5px 12px; border-radius:20px; font-size:0.75rem; font-weight:bold;">
                    FINISHED
                </span>
            </div>
        </div>
    `,
    )
    .join("");
}

let isRegisterMode = false;

function toggleAuthMode() {
  isRegisterMode = !isRegisterMode;
  const subtitle = document.getElementById("authSubtitle");
  const confirmWrapper = document.getElementById("confirmPassWrapper");
  const submitBtn = document.getElementById("authSubmitBtn");
  const switchText = document.getElementById("authSwitchText");
  const switchLink = document.getElementById("authSwitchLink");

  if (isRegisterMode) {
    subtitle.innerText = "Create your free account today.";
    confirmWrapper.style.display = "block";
    submitBtn.innerHTML = 'Register <i class="fa-solid fa-user-plus"></i>';
    switchText.innerText = "Already have an account?";
    switchLink.innerText = "Login";
  } else {
    subtitle.innerText = "Track your dreams with precision.";
    confirmWrapper.style.display = "none";
    submitBtn.innerHTML =
      'Login <i class="fa-solid fa-arrow-right-to-bracket"></i>';
    switchText.innerText = "Don't have an account?";
    switchLink.innerText = "Sign Up";
  }
}

// دالة المعالجة الرئيسية
async function handleAuthAction() {
  const user = document.getElementById("userEmail").value.trim();
  const pass = document.getElementById("userPass").value;
  const confirmPass = document.getElementById("userConfirmPass").value;

  if (!user || !pass) {
    alert("Please fill in all fields!");
    return;
  }

  let accounts = JSON.parse(localStorage.getItem("proGoalAccounts")) || {};

  if (isRegisterMode) {
    if (pass !== confirmPass) {
      alert("Passwords do not match!");
      return;
    }
    if (accounts[user]) {
      alert("Username already exists!");
      return;
    }

    const hashedPass = await hashPassword(pass);
    accounts[user] = hashedPass;

    localStorage.setItem("proGoalAccounts", JSON.stringify(accounts));
    alert("Registration successful! You can now login.");
    toggleAuthMode();
  } else {
    const hashedPass = await hashPassword(pass);

    if (accounts[user] && accounts[user] === hashedPass) {
      localStorage.setItem("proGoalSession", user);
      location.reload();
    } else {
      alert("Invalid username or password!");
    }
  }
}

// ==============================
// 🤖 AI SMART FEATURES
// ==============================

async function aiSuggestTasks(goalId) {
  const goal = goals.find((g) => g.id === goalId);
  if (!goal) return;

  alert("Generating AI tasks...");

  try {
    const response = await fetch("http://localhost:3001/api/ai", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        goal: goal.title
      })
    });

    const data = await response.json();

    if (!data.success) {
      alert("AI failed: " + data.message);
      return;
    }

    data.tasks.forEach((taskText) => {
      goal.tasks.push({
        id: Date.now() + Math.random(),
        text: taskText,
        done: false,
      });
    });

    save();
    render();

    alert("🤖 AI Generated Tasks Successfully!");

  } catch (err) {
    console.error(err);
    alert("AI Error. Make sure server is running.");
  }
}


function calculateProductivityScore() {
  let totalTasks = 0;
  let completedTasks = 0;
  let completedGoals = 0;

  goals.forEach((goal) => {
    totalTasks += goal.tasks.length;
    completedTasks += goal.tasks.filter((t) => t.done).length;

    if (goal.tasks.length > 0 && goal.tasks.every((t) => t.done)) {
      completedGoals++;
    }
  });

  const taskScore = totalTasks ? (completedTasks / totalTasks) * 70 : 0;
  const goalBonus = completedGoals * 10;
  const consistencyBonus = completedTasks > 5 ? 10 : 0;

  const finalScore = Math.min(
    Math.round(taskScore + goalBonus + consistencyBonus),
    100,
  );

  return finalScore;
}
