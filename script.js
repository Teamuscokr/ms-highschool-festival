// Set a KST date-time string (for example, "2026-11-27T10:30:00+09:00") to test.
const TEST_NOW = null;

const startTime = new Date("2026-11-27T10:00:00+09:00");
const endTime = new Date("2026-11-27T15:00:00+09:00");
const schedule = [
  { start: "10:00", end: "10:20", title: "개회(학생자치회 진행)", place: "체육관 2층 대강당(마소홀)" },
  { start: "10:20", end: "12:20", title: "1차 부스 운영", place: "4개 부스" },
  { start: "12:20", end: "13:10", title: "점심(급식)", place: "급식실" },
  { start: "13:10", end: "14:40", title: "2차 부스 운영", place: "4개 부스" },
  { start: "14:40", end: "15:00", title: "폐회·정리, 만족도 설문", place: "각 부스·교실" },
];

const countdownStatus = document.querySelector("#countdown-status");
const countdown = document.querySelector("#countdown");
const eventBanner = document.querySelector("#now-section");
const eventText = document.querySelector("#now-event");
const toast = document.querySelector("#notice-toast");
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");
let toastTimeout;

function getNow() {
  return TEST_NOW === null ? new Date() : new Date(TEST_NOW);
}

function setCountdown(now) {
  if (now >= endTime) {
    countdownStatus.textContent = "축제가 종료되었습니다";
    countdown.hidden = true;
    return;
  }

  if (now >= startTime) {
    countdownStatus.textContent = "축제 진행 중";
    countdown.hidden = true;
    return;
  }

  countdownStatus.textContent = "축제 시작까지";
  countdown.hidden = false;
  const remaining = startTime.getTime() - now.getTime();
  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining % 86400000) / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);

  document.querySelector("#days").textContent = String(days).padStart(3, "0");
  document.querySelector("#hours").textContent = String(hours).padStart(2, "0");
  document.querySelector("#minutes").textContent = String(minutes).padStart(2, "0");
  document.querySelector("#seconds").textContent = String(seconds).padStart(2, "0");
}

function getCurrentEvent(now) {
  const timeParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Seoul",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const hour = Number(timeParts.find(({ type }) => type === "hour").value);
  const minute = Number(timeParts.find(({ type }) => type === "minute").value);
  const currentMinutes = hour * 60 + minute;

  return schedule.find(({ start, end }) => {
    const [startHour, startMinute] = start.split(":").map(Number);
    const [endHour, endMinute] = end.split(":").map(Number);
    const startMinutes = startHour * 60 + startMinute;
    const endMinutes = endHour * 60 + endMinute;
    return currentMinutes >= startMinutes && currentMinutes < endMinutes;
  });
}

function setCurrentEvent(now) {
  if (now < startTime || now >= endTime) {
    eventBanner.hidden = true;
    return;
  }

  const event = getCurrentEvent(now);
  if (!event) {
    eventBanner.hidden = true;
    return;
  }

  eventText.textContent = `지금 진행 중: ${event.title} (${event.place})`;
  eventBanner.hidden = false;
}

function updatePage() {
  const now = getNow();
  setCountdown(now);
  setCurrentEvent(now);
}

function showNotice() {
  toast.textContent = "준비중입니다.";
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2500);
}

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "메뉴 열기" : "메뉴 닫기");
  navigation.classList.toggle("is-open", !isExpanded);
});

document.querySelectorAll(".primary-navigation button, .shortcut-card, .apply-button")
  .forEach((button) => {
    button.addEventListener("click", () => {
      showNotice();
      navigation.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "메뉴 열기");
    });
  });

updatePage();
window.setInterval(updatePage, 1000);
