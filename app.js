// Після розгортання вставте HTTPS-адресу вебзастосунку Apps Script із закінченням /exec.
const submissionUrl = "https://script.google.com/macros/s/AKfycbyC_pyq3kXDgaUXxCUo6Vqs65SDy2vsSNEroxPPfWqI2VAidIBNoSoDLQUi0-iPoZU/exec";

const form = document.querySelector("#quiz");
const button = document.querySelector("#submit");
const status = document.querySelector("#submission-status");
const modeNote = document.querySelector("#mode-note");
const progress = document.querySelector("#progress");
const progressCount = document.querySelector("#progress-count");
const attempt = document.querySelector("#attempt");
const submitLabel = button.innerHTML;
const groupPattern = /^[\p{L}\p{N}][\p{L}\p{M}\p{N} ._/#‑–-]*$/u;
const namePattern = /^\p{L}[\p{L}\p{M} .'’ʼ‑–-]*$/u;
const identityFields = [
  ["group", groupPattern, "Вкажіть номер групи, наприклад 21 або КН-21."],
  ["surname", namePattern, "Введіть прізвище літерами."],
  ["givenName", namePattern, "Введіть ім’я літерами."],
  ["patronymic", namePattern, "Введіть по батькові літерами."]
];

function updateProgress() {
  const count = form.querySelectorAll('input[type="radio"]:checked').length;
  progress.value = count;
  progressCount.textContent = `${count} / ${progress.max}`;
}

function validIdentity() {
  for (const [name, pattern, message] of identityFields) {
    const input = form.elements.namedItem(name);
    const normalized = input.value.trim().normalize("NFC").replace(/\s+/gu, " ");
    input.setCustomValidity(pattern.test(normalized) ? "" : message);
    if (!input.reportValidity()) return false;
    input.value = normalized;
  }
  return true;
}

const endpoint = submissionUrl.trim();
const preview = endpoint === "";
const connected = /^https:\/\/script\.google\.com\/(?:a\/[^/]+\/)?macros\/s\/[A-Za-z0-9_-]+\/exec\/?$/.test(endpoint);

if (connected) {
  form.action = endpoint;
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  attempt.value = Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
} else {
  modeNote.hidden = false;
  modeNote.textContent = preview
    ? "Режим перегляду. Відповіді не зберігаються."
    : "Адреса для надсилання налаштована неправильно.";
}

form.addEventListener("input", event => {
  event.target.setCustomValidity("");
  status.textContent = "";
  if (event.target.type === "radio") updateProgress();
});

form.addEventListener("submit", event => {
  if ((!preview && !connected) || button.disabled || !validIdentity()) {
    event.preventDefault();
    return;
  }
  if (preview) {
    event.preventDefault();
    status.textContent = "Усі п’ять відповідей заповнено. У режимі перегляду дані не надсилаються.";
    return;
  }
  button.disabled = true;
  button.textContent = "Надсилання…";
});

function restorePage() {
  updateProgress();
  button.innerHTML = preview ? 'Завершити перегляд <span aria-hidden="true">→</span>' : submitLabel;
  button.disabled = !preview && !connected;
}

restorePage();
window.addEventListener("pageshow", restorePage);
