
const song = document.getElementById("song");
const playButton = document.getElementById("play-button");
const restartButton = document.getElementById("restart");
const muteButton = document.getElementById("mute");
const progress = document.getElementById("progress");
const currentTime = document.getElementById("current-time");
const duration = document.getElementById("duration");
const display = document.getElementById("code-display");
const clock = document.getElementById("clock");

const scenes = [
    { time: 0, text: "initializing memories..." },
    { time: 5, text: "const heart = new Heart();" },
    { time: 12, text: "if (touched === 'your_leg') return again();" },
    { time: 20, text: "heart.status = 'unresolved';" },
    { time: 28, text: "loading memories from /you..." },
    { time: 36, text: "const feelings = Infinity;" },
    { time: 44, text: "if (youAreGone) missYou();" },
    { time: 52, text: "memory.delete('you'); // failed" },
    { time: 60, text: "while (heart.isBroken()) keepTyping();" },
    { time: 68, text: "ERROR: cannot forget someone." },
    { time: 76, text: "you = null; // why does it still hurt?" },
    { time: 84, text: "return to the beginning();" }
];

let activeScene = -1;
let audioContext;
let analyser;
let source;
let animationFrame;

function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "0:00";

    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    return `${mins}:${String(secs).padStart(2, "0")}`;
}

function showScene(index) {
    if (index === activeScene) return;

    activeScene = index;

    if (index < 0) return;

    const scene = scenes[index];

    const oldLines = display.querySelectorAll(".line");

    oldLines.forEach(line => line.classList.add("old"));

    const newLine = document.createElement("div");

    newLine.className = "line";
    newLine.textContent = scene.text;

    display.appendChild(newLine);

    while (display.children.length > 4) {
        display.removeChild(display.firstElementChild);
    }

    clock.textContent = formatTime(scene.time);
}

function updateScene() {
    if (!song.paused) {
        let currentScene = 0;

        scenes.forEach((scene, index) => {
            if (song.currentTime >= scene.time) {
                currentScene = index;
            }
        });

        showScene(currentScene);
    }

    animationFrame = requestAnimationFrame(updateScene);
}

function startVisualizer() {
    if (!audioContext) {
        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

        audioContext = new AudioContextClass();

        analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;

        source = audioContext.createMediaElementSource(song);
        source.connect(analyser);
        analyser.connect(audioContext.destination);
    }

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }

    if (!animationFrame) {
        updateScene();
    }

    animateGlow();
}

function animateGlow() {
    if (!analyser || song.paused) return;

    const data = new Uint8Array(analyser.frequencyBinCount);

    analyser.getByteFrequencyData(data);

    const average =
        data.reduce((sum, value) => sum + value, 0) / data.length;

    const intensity = Math.min(average / 100, 1);

    document.documentElement.style.setProperty(
        "--music-glow",
        `${10 + intensity * 35}px`
    );

    requestAnimationFrame(animateGlow);
}

playButton.addEventListener("click", async () => {
    if (song.paused) {
        try {
            await song.play();
            startVisualizer();
            playButton.textContent = "Ⅱ";
        } catch (error) {
            alert("Please check that your MP3 file is uploaded correctly.");
        }
    } else {
        song.pause();
        playButton.textContent = "▶";
    }
});

restartButton.addEventListener("click", () => {
    song.currentTime = 0;
    activeScene = -1;
    display.innerHTML = "";
    showScene(0);

    song.play().then(() => {
        startVisualizer();
        playButton.textContent = "Ⅱ";
    }).catch(() => {
        playButton.textContent = "▶";
    });
});

muteButton.addEventListener("click", () => {
    song.muted = !song.muted;
    muteButton.textContent = song.muted ? "×" : "♫";
});

song.addEventListener("timeupdate", () => {
    if (!song.duration) return;

    progress.value = (song.currentTime / song.duration) * 100;

    currentTime.textContent = formatTime(song.currentTime);
    duration.textContent = formatTime(song.duration);
});

song.addEventListener("loadedmetadata", () => {
    duration.textContent = formatTime(song.duration);
});

progress.addEventListener("input", () => {
    if (!song.duration) return;

    song.currentTime =
        (Number(progress.value) / 100) * song.duration;

    activeScene = -1;
});

song.addEventListener("ended", () => {
    playButton.textContent = "▶";
    cancelAnimationFrame(animationFrame);
    animationFrame = null;
});

showScene(0);
