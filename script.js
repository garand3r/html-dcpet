const STORAGE_KEY = "simple_grades_v1";
const PASSING = 75;

const starterData = [];

let records = loadRecords();

const menuBtn = document.getElementById("menuBtn");
const sideMenu = document.getElementById("sideMenu");
const content = document.querySelector(".content");
const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll(".section");

const form = document.getElementById("gradeForm");
const errorMsg = document.getElementById("errorMsg");
const gradeRows = document.getElementById("gradeRows");
const searchBox = document.getElementById("searchBox");
const printBtn = document.getElementById("printBtn");
const resetBtn = document.getElementById("resetBtn");
const printDate = document.getElementById("printDate");

function loadRecords() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) && saved.length ? saved : starterData.slice();
  } catch {
    return starterData.slice();
  }
}

function saveRecords() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function hasNoRepeatingNames(name) {
  const target = name.trim().toLowerCase();
  return !records.some((item) => item.name.trim().toLowerCase() === target);
}

function getAverage(item) {
  return (item.quiz + item.midterm + item.final) / 3;
}

function getLetter(avg) {
  if (avg >= 90) return "A";
  if (avg >= 80) return "B";
  if (avg >= 75) return "C";
  if (avg >= 60) return "D";
  return "F";
}

function render() {
  const keyword = searchBox.value.trim().toLowerCase();
  const list = records.filter(item => item.name.toLowerCase().includes(keyword));

  gradeRows.innerHTML = list.map(item => {
    const avg = getAverage(item);
    const status = avg >= PASSING ? "Passed" : "Failed";
    return (
      "<tr>" +
        "<td>" + item.name.replace(/</g, "&lt;") + "</td>" +
        "<td>" + item.quiz + "</td>" +
        "<td>" + item.midterm + "</td>" +
        "<td>" + item.final + "</td>" +
        "<td>" + avg.toFixed(2) + "</td>" +
        "<td>" + getLetter(avg) + "</td>" +
        "<td>" + status + "</td>" +
        '<td class="no-print"><button type="button" data-id="' + item.id + '">Delete</button></td>' +
      "</tr>"
    );
  }).join("") || '<tr><td colspan="8">No records found.</td></tr>';

  const count = records.length;
  const total = records.reduce((sum, item) => sum + getAverage(item), 0);
  const passed = records.filter(item => getAverage(item) >= PASSING).length;
  const failed = records.filter(item => getAverage(item) < PASSING).length;

  document.getElementById("totalCount").textContent = count;
  document.getElementById("classAvg").textContent = count ? (total / count).toFixed(2) : "0.00";
  document.getElementById("passedCount").textContent = passed;
  document.getElementById("failedCount").textContent = failed;
}

menuBtn.addEventListener("click", () => {
  if (window.innerWidth <= 767) {
    sideMenu.classList.toggle("open");
  } else {
    sideMenu.classList.toggle("hidden");
    content.classList.toggle("full");
  }
});

navLinks.forEach(link => {
  link.addEventListener("click", e => {
    e.preventDefault();
    const target = link.dataset.section;
    navLinks.forEach(l => l.classList.toggle("active", l === link));
    sections.forEach(s => s.classList.toggle("active", s.id === target));
    sideMenu.classList.remove("open");
  });
});

form.addEventListener("submit", e => {
  e.preventDefault();
  errorMsg.textContent = "";

  const name = document.getElementById("studentName").value.trim();
  const quiz = Number(document.getElementById("quizScore").value);
  const midterm = Number(document.getElementById("midtermScore").value);
  const final = Number(document.getElementById("finalScore").value);

  if (!name || [quiz, midterm, final].some(n => Number.isNaN(n) || n < 0 || n > 100)) {
    errorMsg.textContent = "Enter a name and scores from 0 to 100.";
    return;
  }

  if (!hasNoRepeatingNames(name)) {
    errorMsg.textContent = "Name must not have repeating Names.";
    return;
  }

  records.push({ id: Date.now(), name, quiz, midterm, final });
  saveRecords();
  form.reset();
  render();
});

gradeRows.addEventListener("click", e => {
  const id = e.target.getAttribute("data-id");
  if (id) {
    records = records.filter(item => String(item.id) !== id);
    saveRecords();
    render();
  }
});

searchBox.addEventListener("input", render);

printBtn.addEventListener("click", () => {
  printDate.textContent = "Printed: " + new Date().toLocaleString();
  window.print();
});

resetBtn.addEventListener("click", () => {
  records = starterData.slice();
  saveRecords();
  render();
});

render();
