
const display = document.getElementById("code-display");
const clock = document.getElementById("clock");
const playButton = document.getElementById("play-button");
const restartButton = document.getElementById("restart-button");
const playStatus = document.getElementById("play-status");

const scenes = [
    { time: 0, text: "initializing memories..." },
    { time: 4, text: "const heart = new Heart();" },
    { time: 8, text: "if (touched === 'your_leg') return again();" },
    { time: 13, text: "heart.status = 'unresolved';" },
    { time: 18, text: "loading memories from /you..." },
    { time: 23, text: "const feelings = Infinity;" },
    { time: 28, text: "if (youAreGone) missYou();" },
    { time: 33, text: "memory.delete('you'); // failed" },
    { time: 38, text: "while (heart.isBroken()) keepTyping();" },
    { time: 43, text: "ERROR: cannot forget someone." },
    { time: 48, text: "you = null; // why does it still hurt?" },
    { time: 53, text: "return to the beginning();" },
    { time: 58, text: "still waiting for your response..." },
    { time: 63, text: "process.exit(); // impossible" },
    { time: 68, text: "I think I'll miss you forever." },
    { time: 74, text: "heart.exe is still running..." }
];

let startTime = null;
let elapsedBeforePause = 0;
let paused = false;
let activeScene = -1;
let frame = null;

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    return `${mins}:${String(secs).padStart(2, "0")}`;
}

function showScene(index) {
    if (index === activeScene) return;

    activeScene = index;

    const oldLines = display.querySelectorAll(".line");
    oldLines.forEach(line => line.classList.add("old"));

    const newLine = document.createElement("div");
    newLine.className = "line";
    newLine.textContent = scenes[index].text;

    display.appendChild(newLine);

    while (display.children.length > 4) {
        display.removeChild(display.firstElementChild);
    }
}

function render(timestamp) {
    if (startTime === null) startTime = timestamp;

    if (!paused) {
        const elapsed =
            (timestamp - startTime) / 1000 + elapsedBeforePause;

        let currentScene = 0;

        scenes.forEach((scene, index) => {
            if (elapsed >= scene.time) currentScene = index;
        });

        showScene(currentScene);
        clock.textContent = formatTime(elapsed);

        const endTime = scenes[scenes.length - 1].time + 6;

        if (elapsed >= endTime) {
            startTime = timestamp;
            elapsedBeforePause = 0;
            activeScene = -1;
            display.innerHTML = "";
        }
    }

    frame = requestAnimationFrame(render);
}

function restart() {
    startTime = null;
    elapsedBeforePause = 0;
    activeScene = -1;
    display.innerHTML = "";
    clock.textContent = "00:00";

    if (paused) {
        paused = false;
        playButton.textContent = "Ⅱ";
        playStatus.textContent = "PLAYING AUTOMATICALLY";
    }

    showScene(0);
}

playButton.addEventListener("click", () => {
    if (!paused) {
        paused = true;
        playButton.textContent = "▶";
        playStatus.textContent = "ANIMATION PAUSED";
    } else {
        paused = false;
        startTime = null;
        playButton.textContent = "Ⅱ";
        playStatus.textContent = "PLAYING AUTOMATICALLY";
    }
});

restartButton.addEventListener("click", restart);

showScene(0);
frame = requestAnimationFrame(render);
