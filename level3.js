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
    document.getElementById(id)?.addEventListener("click", fn);

  btn("lesson-btn", () => show("lesson-menu"));
  document
    .querySelectorAll(".back-btn")
    .forEach((b) => b.addEventListener("click", () => show("home")));
  btn("history-btn", () => showHistory());
  btn("clear-history", () => {
    localStorage.removeItem("history");
    showHistory();
  });

  let score = 150;
  let currentProblem = null;
  let currentAnswer = null;
  let phase = 1;

  /** --- PROBLEM GENERATOR --- **/
  function sameBase(...vars) {
    return vars.every((v) => v === vars[0]);
  }

  function generateProblem() {
    const vars = ["a", "b", "x", "y", "m", "n"];
    const v = pick(vars);

    // ✅ Allow negative & zero exponents
    const e1 = rand(-3, 5);
    const e2 = rand(-3, 5);
    const e3 = rand(2, 4); // outer powers still positive (avoid trivial 0^0)
    const e4 = rand(-3, 5);

    const type = pick([3, 5, 7, 9, 10, 11, 12, 13]);
    let expr = "",
      display = "",
      correctSets = [],
      simplified = "";

    const sup = (n) => `<sup>${n}</sup>`; // helper for cleaner display

    switch (type) {
      case 3:
        expr = `(${v}^${e1} × ${v}^${e2})^${e3} ÷ ${v}^${e2}`;
        display = `(${v}${sup(e1)} × ${v}${sup(e2)})${sup(e3)} ÷ ${v}${sup(
          e2
        )}`;
        simplified = `${v}${sup((e1 + e2) * e3 - e2)}`;
        correctSets = [
          ["Power of a Product Rule", "Quotient Rule"],
          ["Product Rule", "Power Rule", "Quotient Rule"],
        ];
        break;

      case 5:
        expr = `(${v}^${e1} ÷ ${v}^${e2})^${e3} ÷ ${v}^${e2}`;
        display = `(${v}${sup(e1)} ÷ ${v}${sup(e2)})${sup(e3)} ÷ ${v}${sup(
          e2
        )}`;
        simplified = `${v}${sup((e1 - e2) * e3 - e2)}`;
        correctSets = [
          ["Power of a Quotient Rule", "Quotient Rule"],
          ["Quotient Rule", "Power Rule", "Quotient Rule"],
        ];
        break;

      case 7:
        expr = `(${v}^${e1} ÷ ${v}^${e2})^${e3} × ${v}^${e2}`;
        display = `(${v}${sup(e1)} ÷ ${v}${sup(e2)})${sup(e3)} × ${v}${sup(
          e2
        )}`;
        simplified = `${v}${sup((e1 - e2) * e3 + e2)}`;
        correctSets = [
          ["Power of a Quotient Rule", "Product Rule"],
          ["Quotient Rule", "Power Rule", "Product Rule"],
        ];
        break;

      case 9:
        expr = `(${v}^${e1} × ${v}^${e2})^${e3} × ${v}^${e2}`;
        display = `(${v}${sup(e1)} × ${v}${sup(e2)})${sup(e3)} × ${v}${sup(
          e2
        )}`;
        simplified = `${v}${sup((e1 + e2) * e3 + e2)}`;
        correctSets = [
          ["Power of a Product Rule", "Product Rule"],
          ["Product Rule", "Power Rule", "Product Rule"],
        ];
        break;

      case 10:
        expr = `(( ${v}^${e1} × ${v}^${e2} )^${e3} ÷ ${v}^${e4})^${e2}`;
        display = `((${v}${sup(e1)} × ${v}${sup(e2)})${sup(e3)} ÷ ${v}${sup(
          e4
        )})${sup(e2)}`;
        simplified = `${v}${sup(((e1 + e2) * e3 - e4) * e2)}`;
        correctSets = [
          ["Power of a Product Rule", "Quotient Rule", "Power Rule"],
          ["Product Rule", "Power Rule", "Quotient Rule", "Power Rule"],
        ];
        break;

      case 11:
        expr = `(( ${v}^${e1} ÷ ${v}^${e2} )^${e3} × ${v}^${e4})^${e2}`;
        display = `((${v}${sup(e1)} ÷ ${v}${sup(e2)})${sup(e3)} × ${v}${sup(
          e4
        )})${sup(e2)}`;
        simplified = `${v}${sup(((e1 - e2) * e3 + e4) * e2)}`;
        correctSets = [
          ["Power of a Quotient Rule", "Product Rule", "Power Rule"],
          ["Quotient Rule", "Power Rule", "Product Rule", "Power Rule"],
        ];
        break;

      case 12:
        expr = `(( ${v}^${e1} × ${v}^${e2} ) ÷ ( ${v}^${e3} × ${v}^${e4} ))^${e2}`;
        display = `((${v}${sup(e1)} × ${v}${sup(e2)}) ÷ (${v}${sup(
          e3
        )} × ${v}${sup(e4)}))${sup(e2)}`;
        simplified = `${v}${sup((e1 + e2 - e3 - e4) * e2)}`;
        correctSets = [["Product Rule", "Quotient Rule", "Power Rule"]];
        break;

      case 13:
        expr = `(( ${v}^${e1} ÷ ${v}^${e2} )^${e3} ÷ ( ${v}^${e3} × ${v}^${e4} ))^${e4}`;
        display = `((${v}${sup(e1)} ÷ ${v}${sup(e2)})${sup(e3)} ÷ (${v}${sup(
          e3
        )} × ${v}${sup(e4)}))${sup(e4)}`;
        simplified = `${v}${sup(((e1 - e2) * e3 - e3 - e4) * e4)}`;
        correctSets = [
          [
            "Power of a Quotient Rule",
            "Quotient Rule",
            "Product Rule",
            "Power Rule",
          ],
          [
            "Quotient Rule",
            "Power Rule",
            "Quotient Rule",
            "Product Rule",
            "Power Rule",
          ],
        ];
        break;
    }

    return { problem: expr, display, correctSets, simplified };
  }

  const allLaws = [
    "Product Rule",
    "Product Rule",
    "Quotient Rule",
    "Quotient Rule",
    "Power Rule",
    "Power Rule",
    "Power of a Product Rule",
    "Power of a Quotient Rule",
  ];

  /** --- START GAME --- **/
  btn("start-game-btn", startGame);
  btn("next-btn", nextProblem);

  function possibleRules(v1, v2, isProduct) {
    if (v1 === v2) {
      return isProduct
        ? ["Product Rule", "Power Rule"]
        : ["Quotient Rule", "Power Rule"];
    } else {
      return isProduct
        ? ["Power of a Product Rule"]
        : ["Power of a Quotient Rule"];
    }
  }

  function startGame() {
    score = 150;
    updateProgress();
    show("level3-screen");
    nextProblem();
  }

  /** --- NEXT PROBLEM --- **/
  function nextProblem() {
    phase = 1;
    currentProblem = generateProblem();
    document.getElementById("problem").innerHTML = currentProblem.display;
    document.getElementById("feedback").textContent = "";
    document.getElementById("submit-btn").classList.remove("hidden");
    document.getElementById("next-btn").classList.add("hidden");

    showLawChoices();
  }

  /** --- SHOW LAW CHOICES --- **/
  function showLawChoices() {
    const container = document.getElementById("choices-container");
    container.innerHTML = "";
    document.getElementById("phase-title").textContent =
      "Level 3 (Hard) Phase 1: Identify All Applicable Laws";
    document.getElementById("instructions").textContent =
      "Select all the laws that apply to simplify the expression.";

    allLaws.forEach((law) => {
      const btn = document.createElement("button");
      btn.className = "choice-btn";
      btn.textContent = law;
      btn.dataset.value = law;
      btn.addEventListener("click", () => btn.classList.toggle("selected"));
      container.appendChild(btn);
    });

    const submit = document.getElementById("submit-btn");
    submit.onclick = checkLawAnswers;
  }

  /** --- CHECK PHASE 1 --- **/
  function checkLawAnswers() {
    const fb = document.getElementById("feedback");
    const selected = Array.from(
      document.querySelectorAll(".choice-btn.selected")
    ).map((el) => el.dataset.value);

    const correctSets = currentProblem.correctSets;
    const isCorrect = correctSets.some(
      (set) =>
        set.length === selected.length &&
        set.every((law) => selected.includes(law))
    );

    if (isCorrect) {
      fb.textContent = "✅ Correct! Now simplify the expression.";
      fb.style.color = "green";
      phase = 2;
      showSimplifyPhase();
    } else {
      fb.textContent = `❌ Incorrect. Possible correct sets: ${correctSets
        .map((s) => `[${s.join(", ")}]`)
        .join(" or ")}`;
      fb.style.color = "red";
      document.getElementById("submit-btn").classList.add("hidden");
      document.getElementById("next-btn").classList.remove("hidden");
      saveHistory(selected, correctSets, "Law Identification");
    }
  }

  /** --- PHASE 2: SIMPLIFY --- **/
  function showSimplifyPhase() {
    const container = document.getElementById("choices-container");
    container.innerHTML = "";
    document.getElementById("phase-title").textContent =
      "Level 3 (Hard)Phase 2: Simplify the Expression";
    document.getElementById("instructions").textContent =
      "Choose the Correct Simplified Form.";

    currentAnswer = currentProblem.simplified;
    const wrong = generateWrongAnswers(currentAnswer);
    const options = shuffle([currentAnswer, ...wrong]);

    options.forEach((ans) => {
      const btn = document.createElement("button");
      btn.className = "choice-btn";
      btn.innerHTML = ans;
      btn.addEventListener("click", () => {
        document
          .querySelectorAll(".choice-btn")
          .forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        checkSimplifyAnswer(ans);
      });

      container.appendChild(btn);
    });

    document.getElementById("submit-btn").classList.add("hidden");
  }

  function checkSimplifyAnswer(selected) {
    const fb = document.getElementById("feedback");
    disableChoices(); // 🔒 Prevent multiple selections

    if (selected === currentAnswer) {
      fb.innerHTML = "🎯 Correct Simplification!";
      fb.style.color = "green";
      score += 3;
      updateProgress();
    } else {
      fb.innerHTML = `❌ Incorrect. Correct Answer: ${currentAnswer}`;
      fb.style.color = "red";
    }

    saveHistory(selected, currentAnswer, "Simplification");
    document.getElementById("next-btn").classList.remove("hidden"); // 👈 always show after one click

    // ✅ Re-render Math after showing feedback
    if (window.MathJax && MathJax.typesetPromise) {
      MathJax.typesetPromise([fb]).catch((e) =>
        console.warn("MathJax render failed:", e)
      );
    }
  }

  /** --- HISTORY + UTILITIES --- **/
  function updateProgress() {
    const bar = document.getElementById("health-bar");
    bar.style.width = `${(score / 1000) * 100}%`;
    document.getElementById(
      "health-text"
    ).textContent = `Progress: ${score} / 1000`;
  }

  function saveHistory(selected, correct, phase) {
    const data = JSON.parse(localStorage.getItem("history") || "[]");
    const problemHTML = document.getElementById("problem").innerHTML;

    data.unshift({
      problem: problemHTML,
      selected,
      correct,
      phase,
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
            (h) => `
      <li>
        <b>${h.problem}</b><br>
        You: ${h.selected}<br>
        Correct: ${h.correct}<br>
        <small>${h.time}</small>
      </li>`
          )
          .join("")
      : "<p>No history yet.</p>";
    show("history-screen");
  }

  /** --- HELPER FUNCTIONS --- **/
  const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (a) => a.sort(() => Math.random() - 0.5);

  function disableChoices() {
    const buttons = document
      .getElementById("choices-container")
      .querySelectorAll("button");
    buttons.forEach((btn) => (btn.disabled = true));
  }

  function generateWrongAnswers(correct) {
    const wrongs = [];
    const regex = /<sup>(-?\d+)<\/sup>/g;
    const exps = [...correct.matchAll(regex)].map((m) => parseInt(m[1]));

    while (wrongs.length < 3) {
      let modified = correct;
      exps.forEach((exp) => {
        const wrongExp = exp + rand(-3, 3);
        modified = modified.replace(
          `<sup>${exp}</sup>`,
          `<sup>${wrongExp}</sup>`
        );
      });
      if (!wrongs.includes(modified) && modified !== correct)
        wrongs.push(modified);
    }

    return wrongs;
  }
});
