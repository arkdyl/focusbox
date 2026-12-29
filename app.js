const timerEl = document.getElementById("timer");
const sessionCountEl = document.getElementById("session-count");

const btnStart = document.getElementById("btn-start");
const btnPause = document.getElementById("btn-pause");
const btnReset = document.getElementById("btn-reset");
const btnModeWork = document.getElementById("mode-work");
const btnModeBreak = document.getElementById("mode-break");

let mode = "work";
let durations = {
    work: 25*60,
    break: 5*60
};

let timeLeft = durations[mode];
let intervalId = null;
let completedSessions = 0;