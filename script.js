document.addEventListener("DOMContentLoaded", () => {
  // === SCREEN MANAGEMENT ===
  const screens = document.querySelectorAll(".screen");
  const show = (id) => {
    screens.forEach((s) => s.classList.remove("active"));
    document.getElementById(id).classList.add("active");
  };
  const btn = (id, fn) =>
    document.getElementById(id).addEventListener("click", fn);

  // === BUTTON NAVIGATION ===
  btn("lesson-btn", () => show("lesson-menu"));
  btn("review-btn", () => loadLessonButtons("review"));
  btn("new-topic-btn", () => loadLessonButtons("new"));
  document
    .querySelectorAll(".back-btn")
    .forEach((b) => b.addEventListener("click", () => show("home")));
});
