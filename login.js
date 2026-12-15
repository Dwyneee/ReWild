const REQUIRED_PASSWORD = "1234";
const STUDENTS_KEY = "rewild_id_names";
const REDIRECT_URL = "main.html";
const ACTIVE_USER_KEY = "rewild_active_user";

const loginForm = document.getElementById("login-form");
const idInput = document.getElementById("login-id");
const passwordInput = document.getElementById("login-password");
const errorMsg = document.getElementById("error-msg");
const welcomeBox = document.getElementById("welcome-box");
const welcomeText = document.getElementById("welcome-text");
const logoutBtn = document.getElementById("logout-btn");

const nameModal = document.getElementById("name-modal");
const modalIdDisplay = document.getElementById("modal-id-display");
const modalNameInput = document.getElementById("modal-student-name");
const modalError = document.getElementById("modal-error");
const cancelModalBtn = document.getElementById("cancel-modal");
const confirmNameBtn = document.getElementById("confirm-name-btn");

let pendingStudentId = "";
let redirectTimer = null;

function getStudents() {
  return JSON.parse(localStorage.getItem(STUDENTS_KEY) || "{}");
}

function saveStudents(students) {
  localStorage.setItem(STUDENTS_KEY, JSON.stringify(students));
}

function openNameModal(studentId) {
  pendingStudentId = studentId;
  modalIdDisplay.textContent = studentId;
  modalNameInput.value = "";
  modalError.hidden = true;
  nameModal.hidden = false;
  modalNameInput.focus();
}

function closeNameModal() {
  nameModal.hidden = true;
  modalError.hidden = true;
  pendingStudentId = "";
}

function finishLoginAndRedirect(studentId, studentName) {
  closeNameModal();

  localStorage.setItem(
    ACTIVE_USER_KEY,
    JSON.stringify({ id: studentId, name: studentName })
  );

  loginForm.hidden = true;
  errorMsg.hidden = true;
  welcomeText.textContent = `Welcome, ${studentName} (ID: ${studentId}). Redirecting you to the page..`;
  welcomeBox.hidden = false;

  clearTimeout(redirectTimer);
  redirectTimer = setTimeout(() => {
    window.location.href = REDIRECT_URL;
  }, 2000);
}

idInput.addEventListener("input", () => {
  idInput.value = idInput.value.replace(/\D/g, "");
});

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const studentId = idInput.value.trim();
  const password = passwordInput.value;
  const students = getStudents();

  if (!/^\d+$/.test(studentId) || password !== REQUIRED_PASSWORD) {
    errorMsg.hidden = false;
    return;
  }

  errorMsg.hidden = true;

  if (students[studentId]) {
    finishLoginAndRedirect(studentId, students[studentId]);
  } else {
    openNameModal(studentId);
  }
});

confirmNameBtn.addEventListener("click", () => {
  const studentName = modalNameInput.value.trim();
  if (!studentName) {
    modalError.hidden = false;
    modalNameInput.focus();
    return;
  }

  const students = getStudents();
  students[pendingStudentId] = studentName;
  saveStudents(students);

  finishLoginAndRedirect(pendingStudentId, studentName);
});

modalNameInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    confirmNameBtn.click();
  }
});

cancelModalBtn.addEventListener("click", closeNameModal);

logoutBtn.addEventListener("click", () => {
  clearTimeout(redirectTimer);
  welcomeBox.hidden = true;
  loginForm.reset();
  loginForm.hidden = false;
  idInput.focus();
});