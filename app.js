const timerEl = document.getElementById("timer");
const sessionCountEl = document.getElementById("session-count");

const btnStart = document.getElementById("btn-start");
const btnPause = document.getElementById("btn-pause");
const btnReset = document.getElementById("btn-reset");
const btnModeWork = document.getElementById("mode-work");
const btnModeBreak = document.getElementById("mode-break");
const boxEl = document.querySelector(".box");
const statusEl = document.getElementById("status");
const inputWork = document.getElementById("input-work");
const inputBreak = document.getElementById("input-break");
const btnApply = document.getElementById("btn-apply");
const btnClear = document.getElementById("btn-clear");
const progressFill = document.getElementById("progress-fill");
const btnAddMin = document.getElementById("btn-add-min");
const lastSessionEl = document.getElementById("last-session");
const savedLast = localStorage.getItem("lastSession");
const autoSwitchEl = document.getElementById("auto-switch");
const themeButtons = document.querySelectorAll(".theme-btn[data-theme]");
const THEME_KEY = "focusbox_theme";
const ALLOWED_THEMES = ["default", "catppuccin", "latte", "dracula"];
const notifyEnabledEl = document.getElementById("notify-enabled");
const NOTIFY_KEY = "focusbox_notify";
const DURATIONS_KEY = "focusbox_durations";


let mode = "work";
let durations = {
    work: 25*60,
    break: 5*60
};

let timeLeft = durations[mode];

const savedDurations = JSON.parse(localStorage.getItem(DURATIONS_KEY) || "null");
if (savedDurations && savedDurations.work && savedDurations.break) {
    durations.work = savedDurations.work * 60;
    durations.break = savedDurations.break * 60;
    inputWork.value = savedDurations.work;
    inputBreak.value = savedDurations.break;
    btnModeWork.textContent = `Study (${String(savedDurations.work).padStart(2, "0")}:00)`;
    btnModeBreak.textContent = `Break (${String(savedDurations.break).padStart(2, "0")}:00)`;
    timeLeft = durations[mode];
    updateDisplay();
}

let intervalId = null;
let completedSessions = 0;

function updateDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    const formatted = 
        String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");

    timerEl.textContent = formatted;
    document.title = `${formatted} - focusbox`;
    updateProgress();
}

syncModeClass();
updateDisplay();

function stopTimer() {
    clearInterval(intervalId);
    intervalId = null;
}

function startTimer() {
    if (intervalId !== null) return;

    intervalId = setInterval(() => {
        if (timeLeft > 0) {
            timeLeft--;
            updateDisplay();
        } else {
            stopTimer();
            handleTimerFinished();
        }
    }, 1000);
}

btnStart.addEventListener("click", startTimer);
btnPause.addEventListener("click", stopTimer);

function resetTimer() {
    stopTimer();
    timeLeft = durations[mode];
    updateDisplay();
}

btnReset.addEventListener("click", resetTimer);

function switchMode(newMode) {
    stopTimer();
    mode = newMode;
    syncModeClass();
    timeLeft = durations[mode];

    btnModeWork.classList.toggle("active", mode === "work");
    btnModeBreak.classList.toggle("active", mode === "break");

    updateDisplay();
}

btnModeWork.addEventListener("click", () => switchMode("work"));
btnModeBreak.addEventListener("click", () => switchMode("break"));

completedSessions = Number(localStorage.getItem("completedSessions")) || 0;
sessionCountEl.textContent = completedSessions;

localStorage.setItem("completedSessions", completedSessions);

function setStatus(text) {
    if (statusEl) statusEl.textContent = text;
}

if (boxEl) {
    boxEl.addEventListener("mousemove", (e) => {
        const rect = boxEl.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        boxEl.style.transform = `rotateY(${(x*10).toFixed(2)}deg) rotateX(${(-y * 10).toFixed(2)}deg)`;
    });

    boxEl.addEventListener("mouseleave", () => {
        boxEl.style.transform = "rotateY(0deg) rotateX(0deg)";
    });
}

btnApply.addEventListener("click", () => {
    const workMin = Math.min(90, Math.max(1, Number(inputWork.value) || 25));
    const breakMin = Math.min(60, Math.max(1, Number(inputBreak.value) || 5));
    durations.work = workMin * 60;
    durations.break = breakMin * 60;
    localStorage.setItem(DURATIONS_KEY, JSON.stringify({ work: workMin, break: breakMin }));
    btnModeWork.textContent = `Study (${String(workMin).padStart(2, "0")}:00)`;
    btnModeBreak.textContent = `Break (${String(breakMin).padStart(2, "0")}:00)`;
    resetTimer();
    setStatus("Durations updated");
});

btnClear.addEventListener("click", () => {
    completedSessions = 0;
    localStorage.removeItem("completedSessions");
    sessionCountEl.textContent = "0";
    setStatus("Session counter cleared");
})

document.addEventListener("keydown", (e) => {
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT") return;
    if (e.code === "Space") {
        e.preventDefault();
        if (intervalId !== null) {
            stopTimer();
            setStatus("Paused");
        } else {
            startTimer();
            setStatus("Running");
        }
    } else if (e.key === "r" || e.key === "R") {
        resetTimer();
        setStatus("Reset");
    }
});

function updateProgress() {
    if (!progressFill) return;
    const total = durations[mode] || 1;
    const pct = Math.max(0, Math.min(100, (timeLeft / total) * 100));
    progressFill.style.width = pct + "%";
}

function syncModeClass() {
    if (!boxEl) return;
    boxEl.classList.remove("mode-work", "mode-break");
    boxEl.classList.add(mode === "work" ? "mode-work" : "mode-break");
}

function playTone(freq, durationSec) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.value = freq;
    gain.gain.value = 0.05;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationSec);
}

function playCompletionSound(mode) {
    if (mode === "work") {
        playTone(520, 0.22);
    } else {
        playTone(660, 0.14);
        setTimeout(() => playTone(880, 0.18), 170);
    }
}

if (btnAddMin) {
    btnAddMin.addEventListener("click", () => {
        timeLeft += 60;
        updateDisplay();
        setStatus("Added 1 minute");
    });
}

function saveLastSession(label) {
    localStorage.setItem("lastSession", label);
    if (lastSessionEl) lastSessionEl.textContent = label;
}

if (savedLast && lastSessionEl) {
    lastSessionEl.textContent = savedLast;
}

function handleTimerFinished() {
    const finishedMode = mode;
    playCompletionSound(finishedMode);
    
    if (notifyEnabledEl && notifyEnabledEl.checked) {
        if (finishedMode === "work") {
            sendDesktopNotification("focusbox", "Study session complete. It's time for a break!")
        } else {
            sendDesktopNotification("focusbox", "Break finished. Ready to study!")
        }
    }

    if (finishedMode === "work") {
        completedSessions += 1;
        localStorage.setItem("completedSessions", String(completedSessions));
        sessionCountEl.textContent = String(completedSessions);
        const mins = Math.round(durations.work / 60);
        saveLastSession("Study " + mins + "m");
        setStatus("Session complete! Break time.");
    } else {
        const mins = Math.round(durations.break / 60);
        saveLastSession("Break " + mins + "m");
        setStatus("Break finished! Ready to study.");
    }

    if (autoSwitchEl && autoSwitchEl.checked) {
        const nextMode = finishedMode === "work" ? "break" : "work";
        switchMode(nextMode);
        startTimer();
    }
}

function applyTheme(theme) {
    const safeTheme = ALLOWED_THEMES.includes(theme) ? theme : "default";

    document.body.dataset.theme = safeTheme;

    themeButtons.forEach((btn) => {
        const isSelected = btn.dataset.theme === safeTheme;
        btn.classList.toggle("is-active", isSelected);
        btn.setAttribute("aria-pressed", String(isSelected));
    });

    localStorage.setItem(THEME_KEY, safeTheme);
}

const savedTheme = localStorage.getItem(THEME_KEY) || "default";
applyTheme(savedTheme);

themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        applyTheme(btn.dataset.theme);
    });
});

function sendDesktopNotification(title, body) {
    if (!("Notification" in window)) return;
    if (Notification.permission !== "granted") return;

    new Notification(title, { body });
}

if (notifyEnabledEl) {
    const savedNotify = localStorage.getItem(NOTIFY_KEY) === "true";
    notifyEnabledEl.checked = savedNotify && Notification.permission === "granted";

    notifyEnabledEl.addEventListener("change", async () => {
        if (!notifyEnabledEl.checked) {
            localStorage.setItem(NOTIFY_KEY, "false");
            return;
        }

        if (!("Notification" in window)) {
            notifyEnabledEl.checked = false;
            setStatus("Notifications not supported");
            return;
        }

        const permission = 
            Notification.permission === "granted"
                ? "granted"
                : await Notification.requestPermission();

        const granted = permission === "granted";
        notifyEnabledEl.checked = granted;
        localStorage.setItem(NOTIFY_KEY, String(granted));
        setStatus(granted ? "Notifications enabled" : "Notifications blocked");
    });
}