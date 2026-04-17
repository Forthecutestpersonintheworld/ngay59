const experience = document.querySelector(".experience");
const audio = document.getElementById("audio");
const playButton = document.getElementById("playButton");
const subtitle = document.getElementById("subtitle");
const timeLabel = document.getElementById("timeLabel");
const progressBar = document.getElementById("progressBar");

const defaultDuration = 206;
let isPlaying = false;

const phases = [
  {
    name: "intro",
    end: 25,
    subtitle: "❤️",
  },
  {
    name: "verse",
    end: 65,
    subtitle: "iu Châu",
  },
  {
    name: "rise",
    end: 105,
    subtitle: "thương Châu",
  },
  {
    name: "chorus",
    end: 155,
    subtitle: "❤️",
  },
  {
    name: "outro",
    end: Infinity,
    subtitle: "nhớ Châu",
  },
];

function formatTime(totalSeconds) {
  const safeSeconds = Number.isFinite(totalSeconds) ? Math.floor(totalSeconds) : 0;
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function getDuration() {
  return Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : defaultDuration;
}

function getCurrentPhase(currentTime) {
  return phases.find((phase) => currentTime < phase.end) ?? phases[phases.length - 1];
}

function renderPhase(currentTime) {
  const phase = getCurrentPhase(currentTime);
  experience.dataset.phase = phase.name;
  subtitle.textContent = phase.subtitle;
}

function updateProgress() {
  const duration = getDuration();
  const current = audio.currentTime || 0;
  const ratio = Math.min(current / duration, 1);
  progressBar.style.width = `${ratio * 100}%`;
  timeLabel.textContent = `${formatTime(current)} / ${formatTime(duration)}`;
  renderPhase(current);
}

function syncButton() {
  playButton.setAttribute("aria-pressed", String(isPlaying));
  playButton.querySelector(".play-button__label").textContent = isPlaying ? "..." : "...";
  playButton.querySelector(".play-button__hint").textContent = isPlaying ? "🌷🍄" : "🌷❤️";
}

async function togglePlayback() {
  if (isPlaying) {
    audio.pause();
    return;
  }

  try {
    await audio.play();
  } catch (error) {
    subtitle.textContent = "Trinh duyet dang chan autoplay. Thu nhan Play them mot lan nua.";
  }
}

function updateParallax(clientX, clientY) {
  const { innerWidth, innerHeight } = window;
  const offsetX = ((clientX / innerWidth) - 0.5) * 24;
  const offsetY = ((clientY / innerHeight) - 0.5) * 24;

  experience.style.setProperty("--parallax-x", `${offsetX}px`);
  experience.style.setProperty("--parallax-y", `${offsetY}px`);
}

playButton.addEventListener("click", togglePlayback);

audio.addEventListener("loadedmetadata", updateProgress);
audio.addEventListener("timeupdate", updateProgress);
audio.addEventListener("play", () => {
  isPlaying = true;
  experience.classList.add("is-playing");
  syncButton();
  updateProgress();
});
audio.addEventListener("pause", () => {
  isPlaying = false;
  experience.classList.remove("is-playing");
  syncButton();
  updateProgress();
});
audio.addEventListener("ended", () => {
  isPlaying = false;
  experience.classList.remove("is-playing");
  syncButton();
  experience.dataset.phase = "outro";
});

window.addEventListener("pointermove", (event) => {
  updateParallax(event.clientX, event.clientY);
});

window.addEventListener("deviceorientation", (event) => {
  if (event.gamma === null || event.beta === null) {
    return;
  }

  const x = ((event.gamma + 45) / 90) * window.innerWidth;
  const y = ((event.beta + 45) / 90) * window.innerHeight;
  updateParallax(x, y);
});

window.addEventListener("keydown", (event) => {
  if (event.code === "Space") {
    event.preventDefault();
    togglePlayback();
  }
});

syncButton();
updateProgress();
renderPhase(0);
