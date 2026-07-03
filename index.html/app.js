import { COLORS, QUESTIONS, OPTIONS } from "./data/content.js";

const QUESTION_ORDER = ["color", "state", "body", "care", "future"];

const answers = {
  color: null,
  state: null,
  body: null,
  care: null,
  future: null
};

let currentStep = 0;

const els = {
  startButton: document.getElementById("startButton"),
  panelTitle: document.getElementById("panelTitle"),
  questionTitle: document.getElementById("questionTitle"),
  questionDescription: document.getElementById("questionDescription"),
  optionsArea: document.getElementById("optionsArea"),
  previewArea: document.getElementById("previewArea"),
  progressText: document.getElementById("progressText"),
  progressValue: document.getElementById("progressValue"),
  backButton: document.getElementById("backButton"),
  appPanel: document.querySelector(".app-panel")
};

function getColor() {
  return COLORS.find((item) => item.id === answers.color) || COLORS[0];
}

function getOption(group, id) {
  return OPTIONS[group].find((item) => item.id === id);
}

function smoothToPanel() {
  els.appPanel.scrollIntoView({ behavior: "smooth", block: "start" });
}

function updateProgress(stepIndex) {
  const current = Math.min(stepIndex + 1, QUESTION_ORDER.length);
  const percent = (current / QUESTION_ORDER.length) * 100;
  els.progressText.textContent = `${current} / ${QUESTION_ORDER.length}`;
  els.progressValue.style.width = `${percent}%`;
}

function getFlowerProfile() {
  const stateMap = {
    rest: { bloom: 0.98, spread: 0.97, drop: 8, tilt: -1, saturation: 0.97, halo: 0.1 },
    overdoing: { bloom: 0.97, spread: 0.96, drop: 5, tilt: 1, saturation: 1.0, halo: 0.08 },
    gentle: { bloom: 1.0, spread: 0.99, drop: 2, tilt: -1, saturation: 0.99, halo: 0.11 },
    organize: { bloom: 1.0, spread: 1.0, drop: 0, tilt: 0, saturation: 1.0, halo: 0.12 },
    stretch: { bloom: 1.02, spread: 1.03, drop: -2, tilt: 1, saturation: 1.01, halo: 0.13 },
    express: { bloom: 1.03, spread: 1.04, drop: -3, tilt: 2, saturation: 1.03, halo: 0.14 },
    protected: { bloom: 0.96, spread: 0.95, drop: 6, tilt: -1, saturation: 0.95, halo: 0.08 },
    unnamed: { bloom: 0.99, spread: 0.98, drop: 3, tilt: 0, saturation: 0.94, halo: 0.08 }
  };

  const bodyMap = {
    "head-full": { tilt: 2, saturation: 0.98, halo: 0.08 },
    tired: { drop: 10, bloom: 0.97, halo: 0.07 },
    "shallow-breath": { spread: 0.97, halo: 0.09 },
    foggy: { saturation: 0.9, halo: 0.06 },
    alone: { tilt: -1, halo: 0.07 },
    warmth: { saturation: 1.02, halo: 0.16 },
    forward: { drop: -4, bloom: 1.02, halo: 0.17 },
    unknown: { halo: 0.08 }
  };

  const futureMap = {
    calm: { halo: 0.1, lift: 0 },
    light: { halo: 0.14, lift: -3 },
    lively: { halo: 0.18, lift: -5 },
    dignified: { halo: 0.12, lift: -1 },
    soft: { halo: 0.11, lift: -1 },
    flexible: { halo: 0.13, lift: -2 },
    authentic: { halo: 0.14, lift: -2 },
    warm: { halo: 0.16, lift: -1 }
  };

  const merged = {
    bloom: 1,
    spread: 1,
    drop: 0,
    tilt: 0,
    saturation: 1,
    halo: 0.1,
    lift: 0,
    ...(stateMap[answers.state] || {}),
    ...(bodyMap[answers.body] || {}),
    ...(futureMap[answers.future] || {})
  };

  merged.drop += merged.lift || 0;
  return merged;
}

function getFlowerWrapperStyle(profile, sizeType) {
  const isMini = sizeType === "mini-flower";
  const shift = isMini ? -15 : -30;
  const center = isMini ? 16 : 28;
  return [
    `--shift:${shift * profile.spread}px`,
    `--bloom:${profile.bloom}`,
    `--flower-drop:${profile.drop}px`,
    `--flower-tilt:${profile.tilt}deg`,
    `--halo:${profile.halo}`,
    `--saturation:${profile.saturation}`,
    `--center-size:${center}px`
  ].join(";");
}

function createFlowerMarkup(color, type = "mini-flower", options = {}) {
  const profile = options.profile || {
    bloom: 1,
    spread: 1,
    drop: 0,
    tilt: 0,
    halo: 0.1,
    saturation: 1
  };

  const wrapperClass = [type, color.id === "white" ? "flower-white" : ""]
    .filter(Boolean)
    .join(" ");

  const petals = Array.from({ length: 8 }, (_, index) => {
    const angle = index * 45;
    return `<span class="petal" style="--angle:${angle}deg"></span>`;
  }).join("");

  return `
    <div class="${wrapperClass}" style="--petal-color:${color.hex};${getFlowerWrapperStyle(profile, type)}">
      <span class="flower-halo"></span>
      <div class="flower-head">
        ${petals}
        <span class="flower-center"></span>
      </div>
    </div>
  `;
}

function renderPreview() {
  if (!answers.color) {
    els.previewArea.innerHTML = `
      <div class="preview-stack">
        ${createFlowerMarkup({ id: "placeholder", hex: "#E8DDD3" }, "flower-preview")}
        <div class="preview-label">まだ選択されていません</div>
      </div>
    `;
    return;
  }

  const color = getColor();
  const profile = getFlowerProfile();
  const previewDescription = answers.state
    ? `今の花色：${color.label} / ${color.theme}`
    : `選んだ色：${color.label} / ${color.theme}`;

  els.previewArea.innerHTML = `
    <div class="preview-stack">
      ${createFlowerMarkup(color, "flower-preview", { profile })}
      <div class="preview-label">${previewDescription}</div>
    </div>
  `;
}

function renderColorOptions() {
  els.optionsArea.className = "options-grid color-grid";
  els.optionsArea.innerHTML = COLORS.map((color) => {
    const selected = answers.color === color.id ? "selected" : "";
    return `
      <button class="option-card color-option ${selected}" data-group="color" data-value="${color.id}" type="button">
        <div class="color-option-visual">
          ${createFlowerMarkup(color, "mini-flower")}
        </div>
        <div class="color-option-text">
          <span class="color-name-chip">
            <span class="color-dot ${color.id === "white" ? "white-dot" : ""}" style="background:${color.hex}; border-color:${color.id === "white" ? "#d7cec4" : color.hex}"></span>
            <strong>${color.label}</strong>
          </span>
          <span class="option-note">${color.tagline}</span>
        </div>
      </button>
    `;
  }).join("");
}

function renderQuestionOptions(group) {
  els.optionsArea.className = "options-grid";
  els.optionsArea.innerHTML = OPTIONS[group]
    .map((option) => {
      const selected = answers[group] === option.id ? "selected" : "";
      return `
        <button class="option-card text-option ${selected}" data-group="${group}" data-value="${option.id}" type="button">
          <strong>${option.label}</strong>
        </button>
      `;
    })
    .join("");
}

function buildResult() {
  const color = getColor();
  const state = getOption("state", answers.state);
  const body = getOption("body", answers.body);
  const care = getOption("care", answers.care);
  const future = getOption("future", answers.future);

  return {
    heroTitle: `${color.label}のセルフラワー`,
    heroText: `今のテーマは「${color.theme}」。${color.tagline}`,
    current: `${color.currentLead}<br />${state.current1}<br />${body.current}`,
    care: `${care.care1}<br />${care.care2}`,
    future: `${future.future1}<br />${color.futureHint}<br />${future.future2}`,
    support: `助けになる色は、${color.supportColor}。<br />香りは、${care.scent || color.scent}。<br />${color.scentNote}`,
    note: `${color.currentDetail}<br />${body.support}`
  };
}

function renderResult() {
  const result = buildResult();
  const color = getColor();
  const profile = getFlowerProfile();

  els.panelTitle.textContent = "結果を見る";
  els.questionTitle.textContent = "あなたのセルフラワー";
  els.questionDescription.textContent = "今の自分、労わり方、これから育てたい方向をまとめました。";
  els.progressText.textContent = "RESULT";
  els.progressValue.style.width = "100%";
  els.optionsArea.className = "options-grid hidden";
  els.optionsArea.innerHTML = "";

  els.previewArea.innerHTML = `
    <div class="result-shell">
      <div class="result-hero">
        <div class="preview-stack result-flower-stack">
          ${createFlowerMarkup(color, "flower-preview", { profile })}
          <div class="preview-label">${color.label} / ${color.theme}</div>
        </div>
        <div class="result-hero-copy">
          <h4>${result.heroTitle}</h4>
          <p>${result.heroText}</p>
        </div>
      </div>

      <div class="result-grid">
        <article class="result-card">
          <h5>今のわたし</h5>
          <p>${result.current}</p>
        </article>
        <article class="result-card">
          <h5>労わり方</h5>
          <p>${result.care}</p>
        </article>
        <article class="result-card">
          <h5>育てたい方向</h5>
          <p>${result.future}</p>
        </article>
        <article class="result-card">
          <h5>助けになる色と香り</h5>
          <p>${result.support}</p>
        </article>
      </div>

      <p class="result-note">${result.note}</p>

      <div class="result-actions">
        <button id="restartButton" class="primary-button" type="button">もう一度はじめる</button>
        <button id="editButton" class="secondary-button" type="button">選び直す</button>
        <a class="secondary-link result-home-link" href="https://selfeel.net/" target="_blank" rel="noopener noreferrer">セルフィール新宿のホームページへ戻る</a>
      </div>
    </div>
  `;

  document.getElementById("restartButton").addEventListener("click", () => {
    Object.keys(answers).forEach((key) => {
      answers[key] = null;
    });
    currentStep = 0;
    render();
    smoothToPanel();
  });

  document.getElementById("editButton").addEventListener("click", () => {
    currentStep = 0;
    render();
    smoothToPanel();
  });
}

function renderQuestionStep(stepIndex) {
  const key = QUESTION_ORDER[stepIndex];
  const question = QUESTIONS.find((item) => item.id === key);

  els.panelTitle.textContent = question.panelTitle;
  els.questionTitle.textContent = question.title;
  els.questionDescription.textContent = question.description;
  els.optionsArea.classList.remove("hidden");

  updateProgress(stepIndex);
  renderPreview();

  if (key === "color") {
    renderColorOptions();
  } else {
    renderQuestionOptions(key);
  }
}

function render() {
  els.backButton.disabled = currentStep === 0;

  if (currentStep >= QUESTION_ORDER.length) {
    renderResult();
    return;
  }

  renderQuestionStep(currentStep);
}

function handleOptionSelect(group, value) {
  answers[group] = value;

  if (currentStep < QUESTION_ORDER.length) {
    currentStep += 1;
  }

  render();
}

els.optionsArea.addEventListener("click", (event) => {
  const target = event.target.closest("[data-group][data-value]");
  if (!target) return;
  handleOptionSelect(target.dataset.group, target.dataset.value);
});

els.backButton.addEventListener("click", () => {
  if (currentStep === 0) return;

  if (currentStep >= QUESTION_ORDER.length) {
    currentStep = QUESTION_ORDER.length - 1;
  } else {
    currentStep -= 1;
  }

  render();
});

els.startButton.addEventListener("click", () => {
  smoothToPanel();
});

render();
