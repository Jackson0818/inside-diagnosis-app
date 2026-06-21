const STORAGE_KEY = "inside_diagnosis_history_v1";

const TYPES = [
  {
    id: "waiting",
    name: "等待回复型",
    panel: 0,
    position: "0% 50%",
    keywords: ["等", "回复", "消息", "已读", "不回", "微信", "电话", "联系", "对方"],
    suggestions: [
      "你把发出去的消息当成了自己的心。别人不回，你就觉得心丢了。捡回来，它还在你胸腔里。",
      "等消息的时候，你是在等别人给你发一张通行证。其实你已经可以往前走了。",
      "那条没回的消息，已经完成了它的使命：告诉你，你很在乎。现在，把注意力拿回来一点。",
      "你的价值，不在那个正在输入里。它在你今天仍然好好活着的每一个动作里。"
    ],
    extras: [
      "把手机扣过去十分钟。响，是惊喜；不响，是安静。两个都不亏。",
      "你可以在乎，但不必把自己交出去。"
    ]
  },
  {
    id: "doubt",
    name: "自我怀疑型",
    panel: 1,
    position: "25% 50%",
    keywords: ["我是不是", "我不行", "做不好", "能力", "不够好", "配不上", "失败", "错", "怀疑"],
    suggestions: [
      "你怀疑自己，是因为你心里住着一个过分严厉的评委。今天先别交卷，先喝口水。",
      "你问我是不是做错了的时候，其实你已经很累了。先休息，错不错明天再说。",
      "一个会自我怀疑的人，坏不到哪去。真正需要警惕的，是从不复盘的人。",
      "你不是不够好，你是觉得自己应该更好。那个应该，今天可以先小声一点。"
    ],
    extras: [
      "把今天做对的一件小事写下来。证据要比情绪更可靠。",
      "你可以慢一点，但不要用最累的时候定义自己。"
    ]
  },
  {
    id: "choice",
    name: "选择困难型",
    panel: 2,
    position: "50% 50%",
    keywords: ["选", "还是", "纠结", "犹豫", "哪个", "决定", "左右为难", "要不要"],
    suggestions: [
      "你纠结选 A 还是选 B，是因为你心里已经知道某个答案会带来可惜。可惜不是错误，只是代价。",
      "哪个选择会让你今晚睡得着？先选那个。睡不着的部分，常常是别人的期待。",
      "你怕选错。但人生最容易错过的，是一直不选。",
      "选一个，然后把它慢慢变成对的。这也是成年人的本事。"
    ],
    extras: [
      "给每个选项只写一个理由。写不出来的，先放下。",
      "如果两个选择都不完美，就选那个更像你自己的。"
    ]
  },
  {
    id: "load",
    name: "责任过载型",
    panel: 3,
    position: "75% 50%",
    keywords: ["忙", "累", "工作", "太多", "太多事", "加班", "压力", "扛不住", "喘不过气", "责任", "必须", "失望"],
    suggestions: [
      "你不是要把所有事都扛住的人。你也可以是那个需要被照看的人。",
      "你揽了太多不该你背的。今天试着还一件回去，天不会塌。",
      "地球没有你照样转。但你累了，你的世界会停。先把自己稳住。",
      "你怕别人失望。可你也要问问自己：你已经对自己透支多久了？"
    ],
    extras: [
      "今天只保留一件必须完成的事，其余都叫待定。",
      "拒绝不是冷漠，是给自己留一点呼吸的位置。"
    ]
  },
  {
    id: "meaning",
    name: "意义追问型",
    panel: 4,
    position: "100% 50%",
    keywords: ["为什么", "意义", "价值", "为了什么", "活着", "目标", "方向", "未来"],
    suggestions: [
      "你想给人生找一个意义。意义不是一次找到的，是被今天的吃饭、睡觉、走路慢慢养出来的。",
      "你问这一切有什么意义。答案是你还在问，这本身就说明你没有麻木。",
      "人生没有标准答案，但有一个很好的问题：今天有什么能让你轻一点？",
      "别急着想为什么活着。先想今天怎么活。后者更容易有答案。"
    ],
    extras: [
      "先做一件能让身体舒服一点的事，意义有时会晚一点到。",
      "方向不是永远明亮的路标，也可能只是下一步没那么黑。"
    ]
  }
];

const input = document.querySelector("#worryInput");
const charCount = document.querySelector("#charCount");
const diagnoseButton = document.querySelector("#diagnoseButton");
const inputView = document.querySelector("#inputView");
const resultView = document.querySelector("#resultView");
const introVisual = document.querySelector("#introVisual");
const resultHero = document.querySelector("#resultHero");
const resultCard = document.querySelector("#resultCard");
const scoreValue = document.querySelector("#scoreValue");
const levelLabel = document.querySelector("#levelLabel");
const meterFill = document.querySelector("#meterFill");
const typeLabel = document.querySelector("#typeLabel");
const dateLabel = document.querySelector("#dateLabel");
const suggestionText = document.querySelector("#suggestionText");
const extraButton = document.querySelector("#extraButton");
const posterButton = document.querySelector("#posterButton");
const restartButton = document.querySelector("#restartButton");
const closeResultButton = document.querySelector("#closeResultButton");
const historyStrip = document.querySelector("#historyStrip");
const historyList = document.querySelector("#historyList");
const infoButton = document.querySelector("#infoButton");
const infoDialog = document.querySelector("#infoDialog");
const posterCanvas = document.querySelector("#posterCanvas");

const atlasImage = new Image();
atlasImage.src = window.MOOD_ATLAS_DATA || "./assets/mood-atlas.png";

let currentResult = null;
let currentExtraIndex = 0;

function hashText(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function pick(list, seed) {
  return list[seed % list.length];
}

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveHistory(history) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(0, 8)));
}

function detectType(text) {
  const scores = TYPES.map((type) => {
    const score = type.keywords.reduce((total, word) => total + (text.includes(word) ? 1 : 0), 0);
    return { type, score };
  });
  scores.sort((a, b) => b.score - a.score);
  if (scores[0].score > 0) return scores[0].type;
  return TYPES[hashText(text) % TYPES.length];
}

function calculateScore(text, type) {
  const seed = hashText(text + type.id);
  const pressureWords = ["烦", "累", "焦虑", "纠结", "痛苦", "难受", "崩溃", "绝望", "迷茫", "压力"];
  const pressure = pressureWords.reduce((total, word) => total + (text.includes(word) ? 7 : 0), 0);
  const punctuation = ((text.match(/[!?！？]/g) || []).length) * 4;
  const lengthScore = Math.min(text.length * 1.7, 52);
  const drift = (seed % 19) - 8;
  return Math.max(12, Math.min(96, Math.round(28 + lengthScore + pressure + punctuation + drift)));
}

function getLevel(score) {
  if (score >= 82) return "需要降噪";
  if (score >= 64) return "明显内耗";
  if (score >= 42) return "轻度拉扯";
  return "短暂波动";
}

function makeDiagnosis(text) {
  const type = detectType(text);
  const seed = hashText(text);
  const score = calculateScore(text, type);
  return {
    id: `${Date.now()}-${seed}`,
    text,
    typeId: type.id,
    typeName: type.name,
    panel: type.panel,
    position: type.position,
    score,
    level: getLevel(score),
    suggestion: pick(type.suggestions, seed),
    createdAt: new Date().toISOString()
  };
}

function findType(result) {
  return TYPES.find((type) => type.id === result.typeId) || TYPES[0];
}

function formatDate(value) {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

function renderResult(result) {
  currentResult = result;
  currentExtraIndex = 0;
  inputView.hidden = true;
  introVisual.hidden = true;
  resultView.hidden = false;

  resultHero.style.backgroundPosition = result.position;
  scoreValue.textContent = `${result.score}%`;
  levelLabel.textContent = result.level;
  meterFill.style.width = "0%";
  requestAnimationFrame(() => {
    meterFill.style.width = `${result.score}%`;
  });
  typeLabel.textContent = result.typeName;
  dateLabel.textContent = formatDate(result.createdAt);
  suggestionText.textContent = result.suggestion;
  extraButton.textContent = "再给我一句";
  posterButton.textContent = "生成海报";
}

function renderHistory() {
  const history = loadHistory();
  historyStrip.hidden = history.length === 0;
  historyList.innerHTML = "";
  history.forEach((item) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "history-chip";
    chip.textContent = `${item.score}% · ${item.typeName}`;
    chip.addEventListener("click", () => renderResult(item));
    historyList.appendChild(chip);
  });
}

function resetToInput() {
  resultView.hidden = true;
  inputView.hidden = false;
  introVisual.hidden = false;
  input.focus();
  renderHistory();
}

function diagnose() {
  const text = input.value.trim();
  if (!text) return;
  const result = makeDiagnosis(text);
  const history = [result, ...loadHistory().filter((item) => item.text !== text)];
  saveHistory(history);
  renderHistory();
  renderResult(result);
}

function showExtra() {
  if (!currentResult) return;
  const type = findType(currentResult);
  const extra = type.extras[currentExtraIndex % type.extras.length];
  currentExtraIndex += 1;
  suggestionText.textContent = `${currentResult.suggestion}\n\n${extra}`;
  extraButton.textContent = "换一句";
}

function waitForImage(image) {
  if (image.complete && image.naturalWidth) return Promise.resolve();
  return new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = reject;
  });
}

function coverCrop(ctx, image, sx, sy, sw, sh, dx, dy, dw, dh) {
  const sourceRatio = sw / sh;
  const destRatio = dw / dh;
  let cropW = sw;
  let cropH = sh;
  let cropX = sx;
  let cropY = sy;

  if (sourceRatio > destRatio) {
    cropW = sh * destRatio;
    cropX = sx + (sw - cropW) / 2;
  } else {
    cropH = sw / destRatio;
    cropY = sy + (sh - cropH) / 2;
  }

  ctx.drawImage(image, cropX, cropY, cropW, cropH, dx, dy, dw, dh);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const lines = [];
  let current = "";
  for (const char of text) {
    const test = current + char;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = char;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  lines.forEach((line, index) => ctx.fillText(line, x, y + index * lineHeight));
  return y + lines.length * lineHeight;
}

async function createPoster() {
  if (!currentResult) return;
  posterButton.textContent = "生成中";
  await waitForImage(atlasImage);

  const ctx = posterCanvas.getContext("2d");
  const w = posterCanvas.width;
  const h = posterCanvas.height;
  const type = findType(currentResult);
  const panelWidth = atlasImage.naturalWidth / 5;
  const sx = panelWidth * type.panel;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#fffaf3";
  ctx.fillRect(0, 0, w, h);
  coverCrop(ctx, atlasImage, sx, 0, panelWidth, atlasImage.naturalHeight, 0, 0, w, 700);

  const fade = ctx.createLinearGradient(0, 430, 0, 820);
  fade.addColorStop(0, "rgba(255, 250, 243, 0)");
  fade.addColorStop(1, "#fffaf3");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 430, w, 390);

  ctx.fillStyle = "#15130f";
  ctx.font = "700 38px system-ui, sans-serif";
  ctx.fillText("Inside", 78, 92);
  ctx.font = "500 26px system-ui, sans-serif";
  ctx.fillText("每日内耗诊断", 78, 132);

  ctx.font = "800 156px system-ui, sans-serif";
  ctx.fillText(`${currentResult.score}%`, 78, 840);
  ctx.font = "700 34px system-ui, sans-serif";
  ctx.fillStyle = "#4d6f88";
  ctx.fillText(currentResult.level, 78, 898);

  ctx.fillStyle = "#efe7dd";
  roundRect(ctx, 78, 948, 260, 64, 32);
  ctx.fill();
  ctx.fillStyle = "#15130f";
  ctx.font = "700 30px system-ui, sans-serif";
  ctx.fillText(currentResult.typeName, 108, 990);

  ctx.fillStyle = "#15130f";
  ctx.font = "700 46px system-ui, sans-serif";
  const cleanSuggestion = suggestionText.textContent.replace(/\n+/g, " ");
  const finalY = wrapText(ctx, cleanSuggestion, 78, 1100, 920, 72);

  ctx.fillStyle = "#756f66";
  ctx.font = "500 26px system-ui, sans-serif";
  ctx.fillText(formatDate(currentResult.createdAt), 78, Math.min(finalY + 86, 1340));

  const link = document.createElement("a");
  link.download = `inside-${new Date().toISOString().slice(0, 10)}.png`;
  link.href = posterCanvas.toDataURL("image/png");
  link.click();
  posterButton.textContent = "海报已生成";
  setTimeout(() => {
    posterButton.textContent = "生成海报";
  }, 1800);
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

input.addEventListener("input", () => {
  const count = input.value.length;
  charCount.textContent = `${count}/120`;
  diagnoseButton.disabled = input.value.trim().length === 0;
});

input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    diagnose();
  }
});

diagnoseButton.addEventListener("click", diagnose);
extraButton.addEventListener("click", showExtra);
posterButton.addEventListener("click", createPoster);
restartButton.addEventListener("click", resetToInput);
closeResultButton.addEventListener("click", resetToInput);

infoButton.addEventListener("click", () => {
  if (typeof infoDialog.showModal === "function") {
    infoDialog.showModal();
  }
});

renderHistory();
