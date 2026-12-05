// School Results Portal — loads results from a static JSON file (no backend needed)
(function () {
  "use strict";

  const PASS_MARK = 10; // out of 20 (Cameroonian grading system)
  const form = document.getElementById("search-form");
  const input = document.getElementById("matricule");
  const resultBox = document.getElementById("result");
  let resultsCache = null;

  // Relative path so it works both at / (local docker run) and /results/ (Ingress)
  async function loadResults() {
    if (resultsCache) return resultsCache;
    const response = await fetch("data/results.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Could not load results (HTTP " + response.status + ")");
    resultsCache = await response.json();
    document.getElementById("version").textContent = resultsCache.version || "dev";
    return resultsCache;
  }

  function computeAverage(subjects) {
    let totalPoints = 0;
    let totalCoef = 0;
    subjects.forEach(function (s) {
      totalPoints += s.mark * s.coefficient;
      totalCoef += s.coefficient;
    });
    return totalCoef === 0 ? 0 : totalPoints / totalCoef;
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = String(text);
    return div.innerHTML;
  }

  function render(student) {
    const average = computeAverage(student.subjects);
    const passed = average >= PASS_MARK;
    const rows = student.subjects.map(function (s) {
      return "<tr><td>" + escapeHtml(s.name) + "</td><td>" + s.coefficient +
        "</td><td>" + s.mark.toFixed(2) + "</td></tr>";
    }).join("");

    resultBox.innerHTML =
      "<h2>" + escapeHtml(student.name) + "</h2>" +
      "<p>Matricule: " + escapeHtml(student.matricule) + " · Class: " + escapeHtml(student.class) + "</p>" +
      "<table><thead><tr><th>Subject</th><th>Coef.</th><th>Mark /20</th></tr></thead>" +
      "<tbody>" + rows + "</tbody></table>" +
      '<div class="summary"><span>Average: ' + average.toFixed(2) + "/20</span>" +
      '<span class="' + (passed ? "pass" : "fail") + '">' + (passed ? "PASSED" : "FAILED") + "</span></div>";
    resultBox.classList.remove("hidden");
  }

  function showError(message) {
    resultBox.innerHTML = '<p class="error">' + escapeHtml(message) + "</p>";
    resultBox.classList.remove("hidden");
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    const matricule = input.value.trim().toUpperCase();
    try {
      const data = await loadResults();
      const student = data.students.find(function (s) { return s.matricule === matricule; });
      if (student) render(student);
      else showError("No results found for matricule " + matricule + ".");
    } catch (err) {
      showError(err.message);
    }
  });

  loadResults().catch(function () { /* version stays "dev" */ });
})();
