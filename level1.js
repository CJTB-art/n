document.addEventListener("DOMContentLoaded", () => {
  function renderMathJax() {
    if (window.MathJax && MathJax.typesetPromise) {
      MathJax.typesetPromise().catch((e) =>
        console.warn("MathJax render failed:", e)
      );
    }
  }

  // === SCREEN MANAGEMENT ===
  const screens = document.querySelectorAll(".screen");
  const show = (id) => {
    screens.forEach((s) => s.classList.remove("active"));
    document.getElementById(id).classList.add("active");
  };
  const btn = (id, fn) =>
    document.getElementById(id).addEventListener("click", fn);

  // === LESSON SETUP ===
  const lessonSets = {
    review: {
      "Product Rule": "product_rule.html",
      "Power Rule": "power_rule.html",
      "Power of a Product Rule": "power_of_a_product_rule.html",
      "Quotient Rule": "quotient_rule.html",
      "Power of a Quotient Rule": "power_of_a_quotient_rule.html",
    },
    new: {
      "Zero Exponent Rule": "zero_exponent.html",
      "Negative Exponent Rule": "negative_exponent.html",
    },
  };

  function loadLessonButtons(type) {
    const container = document.getElementById("law-buttons");
    container.innerHTML = ""; // clear old buttons

    for (let law in lessonSets[type]) {
      const button = document.createElement("button");
      button.className = "primary";
      button.textContent = law;
      button.onclick = () => {
        window.location.href = lessonSets[type][law];
      };
      container.appendChild(button);
    }

    document.getElementById("lesson-title").textContent =
      type === "review"
        ? "Review: Positive Exponents"
        : "New Topics: Zero & Negative Exponents";

    show("lesson-select");
  }

  // === BUTTON NAVIGATION ===
  btn("lesson-btn", () => show("lesson-menu"));
  btn("review-btn", () => loadLessonButtons("review"));
  btn("new-topic-btn", () => loadLessonButtons("new"));
  document
    .querySelectorAll(".back-btn")
    .forEach((b) => b.addEventListener("click", () => show("home")));

  // === GAME SETUP ===
  const variables = ["a", "b", "x", "y", "m", "n"];
  const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => arr.sort(() => Math.random() - 0.5);

  const laws = [
    {
      name: "Product Rule",
      generate: () => {
        const v = pick(variables);
        const a = rand(1, 5);
        const b = rand(1, 5);
        return {
          problem: `${v}<sup>${a}</sup> × ${v}<sup>${b}</sup>`,
          answer: `${v}<sup>${a + b}</sup>`,
        };
      },
    },
    {
      name: "Power Rule",
      generate: () => {
        const v = pick(variables);
        const a = rand(1, 5);
        const b = rand(1, 5);
        return {
          problem: `(${v}<sup>${a}</sup>)<sup>${b}</sup>`,
          answer: `${v}<sup>${a * b}</sup>`,
        };
      },
    },
    {
      name: "Quotient Rule",
      generate: () => {
        const v = pick(variables);
        const a = rand(4, 8);
        const b = rand(1, 3);
        return {
          problem: `${v}<sup>${a}</sup> ÷ ${v}<sup>${b}</sup>`,
          answer: `${v}<sup>${a - b}</sup>`,
        };
      },
    },
    {
      name: "Power of a Product Rule",
      generate: () => {
        const v = pick(variables);
        const x = rand(1, 5);
        const y = rand(1, 5);
        const n = rand(1, 5);
        return {
          problem: `(${v}<sup>${x}</sup> × ${v}<sup>${y}</sup>)<sup>${n}</sup>`,
          answer: `${v}<sup>${(x + y) * n}</sup>`,
        };
      },
    },
    {
      name: "Power of a Quotient Rule",
      generate: () => {
        const v = pick(variables);
        const x = rand(1, 5);
        const y = rand(1, 5);
        const n = rand(1, 5);
        return {
          problem: `(${v}<sup>${x}</sup> ÷ ${v}<sup>${y}</sup>)<sup>${n}</sup>`,
          answer: `${v}<sup>${(x - y) * n}</sup>`,
        };
      },
    },
  ];

  let score = 0; // testing start score
  let maxScore = 50;
  let level2Unlocked = false;
  let currentCorrectAnswer;

  btn("start-game-btn", startGame);
  btn("next-btn", nextProblem);

  function startGame() {
    updateProgress();
    show("level-screen");
    nextProblem();
  }

  function nextProblem() {
    currentCorrectAnswer = null;
    const selectedLaw = pick(laws);
    const prob = selectedLaw.generate();
    currentCorrectAnswer = selectedLaw.name;

    document.getElementById("problem").innerHTML = prob.problem;
    document.getElementById("answer-display").innerHTML = prob.answer; // show for testing

    const container = document.getElementById("choices-container");
    container.innerHTML = "";
    shuffle(laws.map((l) => l.name)).forEach((lawName) => {
      const b = document.createElement("button");
      b.className = "secondary";
      b.textContent = lawName;
      b.disabled = false;
      b.onclick = () => checkAnswer(lawName, currentCorrectAnswer, b);
      container.appendChild(b);
    });

    document.getElementById("feedback").textContent = "";
    document.getElementById("next-btn").classList.add("hidden");
  }

  function checkAnswer(selected, correct, btnClicked) {
    const fb = document.getElementById("feedback");
    const buttons = document.querySelectorAll("#choices-container button");

    buttons.forEach((b) => (b.disabled = true));
    const correctBtn = [...buttons].find((b) => b.textContent === correct);

    if (selected === correct) {
      fb.textContent = "✅ Correct!";
      fb.style.color = "green";
      score += 1;
      correctBtn.classList.add("correct");
    } else {
      fb.textContent = `❌ Correct answer: ${correct}`;
      fb.style.color = "red";
      btnClicked.classList.add("wrong");
      correctBtn.classList.add("correct");
    }

    updateProgress();
    document.getElementById("next-btn").classList.remove("hidden");
  }

  function updateProgress() {
    const bar = document.getElementById("health-bar");
    const healthText = document.getElementById("health-text");

    if (score > maxScore) score = maxScore; // safety
    bar.style.width = `${(score / maxScore) * 100}%`;
    healthText.textContent = `Progress: ${score} / ${maxScore}`;

    if (score >= 50 && !level2Unlocked) {
      level2Unlocked = true;
      document.getElementById("level2-btn").disabled = false;
      document.getElementById("level2-btn").style.opacity = "1";
      document.getElementById("level-up-popup").classList.remove("hidden");
      maxScore = 150; // expand for Level 2
      bar.style.width = `${(score / maxScore) * 100}%`;
      healthText.textContent = `Progress: ${score} / ${maxScore}`;
    }
  }

  function showHistory() {
    const list = document.getElementById("history-list");
    const data = JSON.parse(localStorage.getItem("history") || "[]");
    list.innerHTML = data.length
      ? data
          .map(
            (h) =>
              `<li><b>${h.problem}</b><br>(${h.phase})<br>You: ${h.selected}<br>Correct: ${h.correct}<br><small>${h.time}</small></li>`
          )
          .join("")
      : "<p>No history yet.</p>";
    show("history-screen");
  }

  btn("history-btn", () => showHistory());

  // LEVEL 2 NAVIGATION
  document.getElementById("level2-btn").onclick = () => {
    window.location.href = "level2.html";
  };
  document.getElementById("proceed-level2-btn").onclick = () => {
    window.location.href = "level2.html";
  };
  document.getElementById("close-popup-btn").onclick = () => {
    document.getElementById("level-up-popup").classList.add("hidden");
  };
});
