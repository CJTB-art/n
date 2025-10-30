document.addEventListener("DOMContentLoaded", () => {
  function renderMathJax() {
    if (window.MathJax && MathJax.typesetPromise) {
      MathJax.typesetPromise().catch((e) =>
        console.warn("MathJax render failed:", e)
      );
    }
  }

  const screens = document.querySelectorAll(".screen");
  const show = (id) => {
    screens.forEach((s) => s.classList.remove("active"));
    document.getElementById(id).classList.add("active");
  };
  const btn = (id, fn) =>
    document.getElementById(id).addEventListener("click", fn);

  // Navigation
  btn("lesson-btn", () => show("lesson-menu"));
  document
    .querySelectorAll(".back-btn")
    .forEach((b) => b.addEventListener("click", () => show("home")));
  btn("history-btn", () => showHistory());
  btn("clear-history", () => {
    localStorage.removeItem("history");
    showHistory();
  });

  // Level 3 button in home
  const level3BtnHome = document.getElementById("level3-btn-home");
  if (level3BtnHome)
    level3BtnHome.onclick = () => (window.location.href = "level3.html");

  const variables = ["a", "b", "x", "y", "m", "n"];
  const randomVar = () =>
    variables[Math.floor(Math.random() * variables.length)];

  const laws = [
    {
      name: "Product Rule",
      generate: () => {
        const v = randomVar();
        const a = rand(-6, 0),
          b = rand(-2, 2);
        return {
          problem: `${v}<sup>${a}</sup> × ${v}<sup>${b}</sup>`,
          answer: `${v}<sup>${a + b}</sup>`,
        };
      },
    },
    {
      name: "Power Rule",
      generate: () => {
        const v = randomVar();
        const a = rand(-5, 5),
          b = rand(-5, 1);
        return {
          problem: `(${v}<sup>${a}</sup>)<sup>${b}</sup>`,
          answer: `${v}<sup>${a * b}</sup>`,
        };
      },
    },
    {
      name: "Quotient Rule",
      generate: () => {
        const v = randomVar();
        const a = rand(-4, 4),
          b = rand(-3, 1);
        return {
          problem: `${v}<sup>${a}</sup> ÷ ${v}<sup>${b}</sup>`,
          answer: `${v}<sup>${a - b}</sup>`,
        };
      },
    },
    {
      name: "Power of a Product Rule",
      generate: () => {
        const v = randomVar();
        const x = rand(-5, 1),
          y = rand(-5, 2),
          n = rand(-5, 2);
        return {
          problem: `(${v}<sup>${x}</sup> × ${v}<sup>${y}</sup>)<sup>${n}</sup>`,
          answer: `${v}<sup>${(x + y) * n}</sup>`,
        };
      },
    },
    {
      name: "Power of a Quotient Rule",
      generate: () => {
        const v = randomVar();
        const x = rand(-4, 3),
          y = rand(-4, 3),
          n = rand(-4, 3);
        return {
          problem: `(${v}<sup>${x}</sup> ÷ ${v}<sup>${y}</sup>)<sup>${n}</sup>`,
          answer: `${v}<sup>${(x - y) * n}</sup>`,
        };
      },
    },
  ];

  let score = 50,
    maxScore = 150,
    currentLaw = null,
    currentProblem = null,
    currentAnswerHidden = null,
    currentAnswer = null,
    phase = 1;

  btn("start-game-btn", startGame);
  btn("next-btn", nextProblem);

  function startGame() {
    score = 50;
    updateProgress();
    show("level2-screen");
    nextProblem();
  }

  function nextProblem() {
    phase = 1;
    const law = pick(laws);
    currentLaw = law.name;
    const { problem, answer } = law.generate();
    currentProblem = problem;
    currentAnswerHidden = answer;
    currentAnswer = null;

    document.getElementById("phase-title").textContent =
      "Level 2 (Intermediate) Phase 1: Identify the Law";
    document.getElementById("instructions").textContent =
      "Determine which law of exponents applies:";
    document.getElementById("problem").innerHTML = problem;
    document.getElementById("feedback").textContent = "";
    document.getElementById("next-btn").classList.add("hidden");

    showLawChoices();
  }

  function showLawChoices() {
    const container = document.getElementById("choices-container");
    container.innerHTML = "";
    shuffle(laws.map((l) => l.name)).forEach((lawName) => {
      const b = document.createElement("button");
      b.className = "secondary";
      b.textContent = lawName;
      b.onclick = () => checkLawAnswer(lawName);
      container.appendChild(b);
    });
  }

  function checkLawAnswer(selected) {
    const fb = document.getElementById("feedback");
    disableChoices();

    if (selected === currentLaw) {
      fb.textContent = "✅ Correct! Now simplify the expression.";
      fb.style.color = "green";
      phase = 2;
      showAnswerChoices();
    } else {
      fb.innerHTML = `❌ Wrong. The correct law is ${currentLaw}.`;
      fb.style.color = "red";
      document.getElementById("next-btn").classList.remove("hidden");
      saveHistory(selected, currentLaw, "Law");
    }

    renderMathJax();
  }

  function showAnswerChoices() {
    const container = document.getElementById("choices-container");
    container.innerHTML = "";
    document.getElementById("phase-title").textContent =
      "Level 2 (Intermediate) Phase 2: Simplify the Expression";
    document.getElementById("instructions").textContent =
      "Choose the correct simplified form:";

    const wrongAnswers = [];
    while (wrongAnswers.length < 3) {
      const ans = randomAnswer(currentAnswerHidden);
      if (!wrongAnswers.includes(ans) && ans !== currentAnswerHidden)
        wrongAnswers.push(ans);
    }

    const options = shuffle([currentAnswerHidden, ...wrongAnswers]);
    options.forEach((ans) => {
      const b = document.createElement("button");
      b.className = "secondary";
      b.innerHTML = ans;
      b.onclick = () => checkSimplifiedAnswer(ans);
      container.appendChild(b);
    });

    currentAnswer = null;
  }

  function checkSimplifiedAnswer(selected) {
    const fb = document.getElementById("feedback");
    disableChoices();
    currentAnswer = currentAnswerHidden;

    if (selected === currentAnswer) {
      fb.textContent = "🎯 Correct simplification!";
      fb.style.color = "green";
      score += 2;
      updateProgress();
    } else {
      fb.innerHTML = `❌ Wrong. Correct answer: ${currentAnswer}`;
      fb.style.color = "red";
    }

    saveHistory(selected, currentAnswer, "Simplification");
    document.getElementById("next-btn").classList.remove("hidden");
    renderMathJax();
  }

  function updateProgress() {
    const bar = document.getElementById("health-bar");
    const healthText = document.getElementById("health-text");
    const level3Btn = document.getElementById("level3-btn");
    const popup = document.getElementById("level-up-popup");

    // Unlock Level 3 if score reaches initial maxScore
    if (score >= maxScore && maxScore === 150) {
      // Increase maximum score to 200
      maxScore = 1000;

      // Show popup once
      if (popup && !popup.classList.contains("shown")) {
        popup.classList.remove("hidden");
        popup.classList.add("shown");
        const goBtn = document.getElementById("proceed-level3-btn");
        const closeBtn = document.getElementById("close-popup-btn");
        if (goBtn) goBtn.onclick = () => (window.location.href = "level3.html");
        if (closeBtn) closeBtn.onclick = () => popup.classList.add("hidden");
      }

      if (level3Btn) {
        level3Btn.disabled = false;
        level3Btn.style.opacity = "1";
        level3Btn.onclick = () => (window.location.href = "level3.html");
      }
    }

    // Update bar width and text
    bar.style.width = `${(score / maxScore) * 100}%`;
    healthText.textContent = `Progress: ${score} / ${maxScore}`;
  }

  function saveHistory(selected, correct, phase) {
    const data = JSON.parse(localStorage.getItem("history") || "[]");
    const problemHTML = document.getElementById("problem").innerHTML;

    data.unshift({
      problem: problemHTML,
      selected,
      correct,
      time: new Date().toLocaleTimeString(),
    });
    localStorage.setItem("history", JSON.stringify(data));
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

  // Helpers
  const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (a) => a.sort(() => Math.random() - 0.5);

  function randomAnswer(correct) {
    const match = correct.match(/<sup>(-?\d+)<\/sup>/);
    if (!match) return correct;
    const exp = parseInt(match[1]);
    let wrongExp = exp;
    while (wrongExp === exp) wrongExp = exp + rand(-3, 3);
    return correct.replace(/<sup>-?\d+<\/sup>/, `<sup>${wrongExp}</sup>`);
  }

  function disableChoices() {
    const buttons = document
      .getElementById("choices-container")
      .querySelectorAll("button");
    buttons.forEach((btn) => (btn.disabled = true));
  }
});
