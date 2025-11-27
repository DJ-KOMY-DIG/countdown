const timerDisplay = document.getElementById('timerDisplay');
const minutesInput = document.getElementById('minutesInput');
const secondsInput = document.getElementById('secondsInput');
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const resetBtn = document.getElementById('resetBtn');
const inputGroup = document.getElementById('inputGroup');

let timerInterval = null;
let totalSeconds = 0;
let isRunning = false;
let isOvertime = false;
let audio = new Audio('Countdown.mp3');
let audioDuration = 0;

audio.addEventListener('loadedmetadata', () => {
    audioDuration = Math.ceil(audio.duration);
    console.log("Audio duration:", audioDuration);
});

// Helper to format time as mm:ss
function formatTime(seconds) {
    const absSeconds = Math.abs(seconds);
    const m = Math.floor(absSeconds / 60);
    const s = absSeconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

function updateDisplay() {
    timerDisplay.textContent = formatTime(totalSeconds);

    if (isOvertime) {
        timerDisplay.classList.add('overtime');
    } else {
        timerDisplay.classList.remove('overtime');
    }
}

function tick() {
    if (isOvertime) {
        totalSeconds++;
    } else {
        // Check if we need to start audio
        // User requested "2 seconds later" than previous (duration + 1).
        // So new trigger is (duration + 1) - 2 = duration - 1.
        const triggerTime = audioDuration - 1;

        if (totalSeconds === triggerTime && !audio.paused) {
            audio.currentTime = 0;
            audio.play().catch(e => console.log("Audio play failed:", e));
        } else if (totalSeconds === triggerTime) {
            audio.currentTime = 0;
            audio.play().catch(e => console.log("Audio play failed:", e));
        }

        totalSeconds--;

        if (totalSeconds < 0) {
            isOvertime = true;
            totalSeconds = 1; // Start counting up from 1
        }
    }
    updateDisplay();
}

function startTimer() {
    if (isRunning) return;
    // Logic moved to event listener
}

let isSessionActive = false;

startBtn.addEventListener('click', () => {
    if (isRunning) return;

    if (!isSessionActive) {
        // New session
        const mins = parseInt(minutesInput.value) || 0;
        const secs = parseInt(secondsInput.value) || 0;
        totalSeconds = mins * 60 + secs;
        isSessionActive = true;
        isOvertime = false;

        // Disable inputs
        minutesInput.disabled = true;
        secondsInput.disabled = true;
        inputGroup.style.opacity = '0.5';
        inputGroup.style.pointerEvents = 'none';

        // Handle case where start time < trigger time
        const triggerTime = audioDuration - 1;

        if (totalSeconds < triggerTime) {
            // We are already past the start point, seek!
            // offset = triggerTime - totalSeconds
            const offset = triggerTime - totalSeconds;
            // Ensure we don't seek past end?
            if (offset < audio.duration) {
                audio.currentTime = offset;
                audio.play().catch(e => console.log("Audio play failed:", e));
            }
        } else if (totalSeconds === triggerTime) {
            audio.currentTime = 0;
            audio.play().catch(e => console.log("Audio play failed:", e));
        }
    } else {
        // Resuming
        const triggerTime = audioDuration - 1;
        if (!isOvertime && totalSeconds <= triggerTime) {
            const offset = triggerTime - totalSeconds;
            if (offset < audio.duration) {
                audio.currentTime = offset;
                audio.play().catch(e => console.log("Audio play failed:", e));
            }
        }
    }

    // Update display immediately before first tick
    updateDisplay();

    isRunning = true;
    startBtn.disabled = true;
    stopBtn.disabled = false;

    timerInterval = setInterval(tick, 1000);
});

stopBtn.addEventListener('click', () => {
    if (!isRunning) return;

    clearInterval(timerInterval);
    isRunning = false;
    startBtn.disabled = false;
    stopBtn.disabled = true;

    // Stop audio if playing
    if (!audio.paused) {
        audio.pause();
    }
});

resetBtn.addEventListener('click', () => {
    clearInterval(timerInterval);
    isRunning = false;
    isSessionActive = false;
    isOvertime = false;

    startBtn.disabled = false;
    stopBtn.disabled = true;

    // Stop and reset audio
    audio.pause();
    audio.currentTime = 0;

    // Re-enable inputs
    minutesInput.disabled = false;
    secondsInput.disabled = false;
    inputGroup.style.opacity = '1';
    inputGroup.style.pointerEvents = 'auto';

    // Reset to input values
    const mins = parseInt(minutesInput.value) || 0;
    const secs = parseInt(secondsInput.value) || 0;
    totalSeconds = mins * 60 + secs;

    updateDisplay();
});

// Update display when inputs change (only if session not active)
function onInputChange() {
    if (!isSessionActive) {
        const mins = parseInt(minutesInput.value) || 0;
        const secs = parseInt(secondsInput.value) || 0;
        timerDisplay.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
}

minutesInput.addEventListener('input', onInputChange);
secondsInput.addEventListener('input', onInputChange);

// Initialize
stopBtn.disabled = true;
onInputChange();
