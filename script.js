
const display = document.getElementById("code-display");
const clock = document.getElementById("clock");

const scenes = [
    { time: 0, text: "initializing memories..." },
    { time: 3, text: "const heart = new Heart();" },
    { time: 6, text: "if (touched === 'your_leg') return again();" },
    { time: 10, text: "heart.status = 'unresolved';" },
    { time: 14, text: "loading memories from /you..." },
    { time: 18, text: "const feelings = Infinity;" },
    { time: 22, text: "if (youAreGone) missYou();" },
    { time: 26, text: "memory.delete('you'); // failed" },
    { time: 30, text: "while (heart.isBroken()) keepTyping();" },
    { time: 34, text: "ERROR: cannot forget someone." },
    { time: 38, text: "you = null; // why does it still hurt?" },
    { time: 42, text: "return to the beginning();" },
    { time: 46, text: "still waiting for your response..." },
    { time: 50, text: "process.exit(); // impossible" },
    { time: 54, text: "I think I'll miss you forever." }
];

let startTime = null;
let activeScene = -1;
let elapsedBeforePause = 0;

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

function animate(timestamp) {
    if (startTime === null) startTime = timestamp;

    const elapsed =
        (timestamp - startTime) / 1000 + elapsedBeforePause;

    let currentScene = 0;

    scenes.forEach((scene, index) => {
        if (elapsed >= scene.time) currentScene = index;
    });

    showScene(currentScene);
    clock.textContent = formatTime(elapsed);

    if (elapsed >= scenes[scenes.length - 1].time + 5) {
        startTime = timestamp;
        elapsedBeforePause = 0;
        activeScene = -1;
        display.innerHTML = "";
    }

    requestAnimationFrame(animate);
}

requestAnimationFrame(animate);
