const board = document.getElementById("board");
const setModeButton = document.getElementById("setMode");
const unlockModeButton = document.getElementById("unlockMode");
const savePatternButton = document.getElementById("savePattern");
const resetAllButton = document.getElementById("resetAll");
const modeTag = document.getElementById("modeTag");
const attemptTag = document.getElementById("attemptTag");
const statusEl = document.getElementById("status");
const pathEl = document.getElementById("path");

let mode = "set";
let attempts = 0;
let drawing = false;
let currentPath = [];
let lastDraft = [];
let secret = [];

const nodes = [];

function updatePathText() {
  pathEl.textContent = `Current path: ${currentPath.length ? currentPath.map((n) => n + 1).join(" -> ") : "-"}`;
}

function setStatus(text) {
  statusEl.textContent = text;
}

function setMode(nextMode) {
  mode = nextMode;
  modeTag.textContent = `Mode: ${mode === "set" ? "Set" : "Unlock"}`;
  currentPath = [];
  renderNodes();
  updatePathText();

  if (mode === "set") {
    setStatus("Set mode active: draw a pattern and click Save Pattern.");
  } else {
    setStatus(secret.length ? "Unlock mode active: draw pattern to unlock." : "No saved pattern yet. Switch to Set mode first.");
  }
}

function renderNodes() {
  nodes.forEach((node, index) => {
    node.classList.toggle("active", currentPath.includes(index));
  });
}

function beginPath(index) {
  drawing = true;
  currentPath = [index];
  renderNodes();
  updatePathText();
}

function extendPath(index) {
  if (!drawing) return;
  if (currentPath.includes(index)) return;
  currentPath.push(index);
  renderNodes();
  updatePathText();
}

function endPath() {
  if (!drawing) return;
  drawing = false;

  lastDraft = [...currentPath];

  if (mode === "unlock" && secret.length) {
    attempts += 1;
    attemptTag.textContent = `Attempts: ${attempts}`;

    const match = secret.length === currentPath.length && secret.every((node, i) => node === currentPath[i]);
    if (match) {
      setStatus("Unlocked: pattern matched.");
    } else {
      setStatus("Locked: pattern mismatch.");
    }
  }
}

for (let i = 0; i < 9; i += 1) {
  const node = document.createElement("button");
  node.type = "button";
  node.className = "node";
  node.dataset.index = String(i);

  node.addEventListener("pointerdown", () => beginPath(i));
  node.addEventListener("pointerenter", () => extendPath(i));
  node.addEventListener("pointerup", endPath);

  nodes.push(node);
  board.append(node);
}

board.addEventListener("pointerleave", endPath);
window.addEventListener("pointerup", endPath);

setModeButton.addEventListener("click", () => setMode("set"));
unlockModeButton.addEventListener("click", () => setMode("unlock"));

savePatternButton.addEventListener("click", () => {
  if (mode !== "set") {
    setStatus("Switch to Set mode to save a new pattern.");
    return;
  }

  if (lastDraft.length < 4) {
    setStatus("Pattern must include at least 4 nodes.");
    return;
  }

  secret = [...lastDraft];
  setStatus(`Saved pattern with ${secret.length} nodes. You can test it in Unlock mode.`);
});

resetAllButton.addEventListener("click", () => {
  attempts = 0;
  attemptTag.textContent = "Attempts: 0";
  secret = [];
  currentPath = [];
  lastDraft = [];
  renderNodes();
  updatePathText();
  setMode("set");
  setStatus("Everything reset. Draw a new pattern.");
});

setMode("set");
updatePathText();
