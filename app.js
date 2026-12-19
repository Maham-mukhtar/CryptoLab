const API_URL = "https://cryptolab-rho.vercel.app";
const VIEW_TITLES = {
  dashboard: ["Dashboard Overview", "Enterprise-Style Classical Cryptography & Cryptanalysis Platform"],
  library: ["Cipher Library", "Browse, search, and filter all 10 classical cipher modules"],
  workbench: ["Encryption / Decryption Workbench", "Dynamic key builder, rules guide, and step-by-step trace"],
  attacks: ["Attack Simulator (6 Labs)", "Demonstrate classical cipher weaknesses and understand why each attack succeeds"],
  learning: ["Learning & Security Center", "Algorithms, formulas, vulnerabilities, and modern countermeasures"],
  comparison: ["Cipher Comparison", "Side-by-side structural and security matrix"],
  quiz: ["Dynamic Viva & Quiz Bank", "Randomized 6-question assessment generated from a 15-question pool"],
  about: ["About Project", "Architecture, academic scope, and security disclaimer"]
};

function switchView(viewId, btnEl) {
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  document.getElementById("view-" + viewId).classList.add("active");
  if (btnEl) {
    document.querySelectorAll(".nav-item").forEach((n) => n.classList.remove("active"));
    btnEl.classList.add("active");
  }
  document.getElementById("pageTitle").textContent = VIEW_TITLES[viewId][0];
  document.getElementById("pageSubtitle").textContent = VIEW_TITLES[viewId][1];
  document.getElementById("sidebar").classList.remove("open");
}

function toggleTheme() {
  document.body.classList.toggle("light-theme");
}

// Library
function renderLibrary() {
  const query = document.getElementById("librarySearch") ? document.getElementById("librarySearch").value.toLowerCase() : "";
  const cat = document.getElementById("categoryFilter").value;
  document.getElementById("libraryGrid").innerHTML = Object.entries(CIPHER_DATA)
    .filter(([_, c]) => (cat === "all" || c.category === cat) &&
      (c.name.toLowerCase().includes(query) || c.intro.toLowerCase().includes(query)))
    .map(([id, c]) => `
      <div class="lib-card">
        <span class="lib-tag">${c.category}</span>
        <h4>${c.name}</h4>
        <p style="font-size:0.88rem; color:var(--text-muted); margin-bottom:12px;">${c.intro}</p>
        <button class="btn small primary" onclick="openCipherInWorkbench('${id}')">Try Cipher</button>
        <button class="btn small outline" onclick="openCipherInLearning('${id}')">Study Rules</button>
      </div>
    `).join("");
}

function openCipherInWorkbench(id) {
  document.getElementById("cipherSelect").value = id;
  onCipherChange();
  switchView("workbench", document.querySelectorAll(".nav-item")[2]);
}

function openCipherInLearning(id) {
  document.getElementById("learnSelect").value = id;
  renderLearningDetail();
  switchView("learning", document.querySelectorAll(".nav-item")[4]);
}

// Dynamic Key Field Builder
function onCipherChange() {
  const id = document.getElementById("cipherSelect").value;
  const cfg = CIPHER_DATA[id];
  const container = document.getElementById("dynamicKeyContainer");
  document.getElementById("bookSourceGroup").style.display = id === "book" ? "block" : "none";

  if (cfg.keyType === "number") {
    const maxVal = id === "railfence" ? 10 : 25;
    const minVal = id === "railfence" ? 2 : 0;
    container.innerHTML = `
      <label for="keyInput">${cfg.keyLabel}</label>
      <input type="number" id="keyInput" min="${minVal}" max="${maxVal}" value="${cfg.defaultKey}" />
      <small class="hint">${cfg.hint}</small>
    `;
  } else if (cfg.keyType === "matrix") {
    const vals = cfg.defaultKey.split(",");
    container.innerHTML = `
      <label>${cfg.keyLabel}</label>
      <div class="hill-grid-inputs">
        <input type="number" id="hill0" value="${vals[0]}" title="Row 1, Col 1" />
        <input type="number" id="hill1" value="${vals[1]}" title="Row 1, Col 2" />
        <input type="number" id="hill2" value="${vals[2]}" title="Row 2, Col 1" />
        <input type="number" id="hill3" value="${vals[3]}" title="Row 2, Col 2" />
      </div>
      <small class="hint">${cfg.hint}</small>
    `;
  } else if (cfg.keyType === "book") {
    container.innerHTML = `
      <label>Key Source</label>
      <input type="text" value="Shared Reference Book Passage (Below)" disabled />
      <small class="hint">${cfg.hint}</small>
    `;
  } else {
    container.innerHTML = `
      <label for="keyInput">${cfg.keyLabel}</label>
      <input type="text" id="keyInput" value="${cfg.defaultKey}" oninput="renderLiveVisual()" />
      <small class="hint">${cfg.hint}</small>
    `;
  }

  document.getElementById("outputResult").textContent = "Output will appear here...";
  document.getElementById("stepBreakdownBox").innerHTML = "";

  localStorage.setItem("recentCipher", cfg.name);
  document.getElementById("recentCipherStat").textContent = cfg.name.split(" ")[0];

  const g = BEGINNER_GUIDES[id];
  document.getElementById("beginnerGuideBox").innerHTML = `
    <h4>📘 How ${cfg.name} Works (Quick Rules)</h4>
    <p><strong>Concept:</strong> ${g.concept}</p>
    <ul>${g.rules.map((r) => `<li>${r}</li>`).join("")}</ul>
    <div class="guide-example">${g.walkthrough}</div>
  `;

  renderLiveVisual();
}

function renderLiveVisual() {
  const id = document.getElementById("cipherSelect").value;
  const box = document.getElementById("visualBox");
  box.innerHTML = "";
  if (id === "playfair") {
    const keyEl = document.getElementById("keyInput");
    const key = keyEl ? keyEl.value : "MONARCHY";
    const cleanKey = key.toUpperCase().replace(/[^A-Z]/g, "").replace(/J/g, "I");
    const seen = new Set();
    const grid = [];
    for (let ch of cleanKey + "ABCDEFGHIKLMNOPQRSTUVWXYZ") {
      if (!seen.has(ch)) { seen.add(ch); grid.push(ch); }
    }
    box.innerHTML = `<label>Live 5×5 Playfair Key Matrix</label><div class="matrix-grid">` +
      grid.map((ch) => `<div class="matrix-cell ${cleanKey.includes(ch) ? "active-key" : ""}">${ch === "I" ? "I/J" : ch}</div>`).join("") +
      `</div>`;
  }
}

function loadExample() {
  const id = document.getElementById("cipherSelect").value;
  const cfg = CIPHER_DATA[id];
  document.getElementById("plainInput").value = cfg.exampleText;
  if (cfg.keyType === "matrix") {
    const vals = cfg.exampleKey.split(",");
    [0, 1, 2, 3].forEach((i) => document.getElementById("hill" + i).value = vals[i]);
  } else if (document.getElementById("keyInput")) {
    document.getElementById("keyInput").value = cfg.exampleKey;
  }
  renderLiveVisual();
}

function clearWorkbench() {
  document.getElementById("plainInput").value = "";
  document.getElementById("outputResult").textContent = "Output will appear here...";
  document.getElementById("stepBreakdownBox").innerHTML = "";
}

function renderStepTable(steps) {
  const box = document.getElementById("stepBreakdownBox");
  if (!steps || !steps.length) { box.innerHTML = ""; return; }
  box.innerHTML = `
    <label style="margin-top:14px;">🔍 Step-by-Step Conversion Breakdown</label>
    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr><th>Input Unit</th><th>Applied Key / Rule</th><th>Transformation Step</th><th>Converted Output</th></tr>
        </thead>
        <tbody>
          ${steps.map((s) => `<tr><td><strong>${s.char}</strong></td><td>${s.key}</td><td><code>${s.calc}</code></td><td style="color:var(--highlight); font-weight:700;">${s.result}</td></tr>`).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function executeCipher(mode) {
  const id = document.getElementById("cipherSelect").value;
  const text = document.getElementById("plainInput").value;
  const decrypt = mode === "decrypt";
  if (!text.trim()) {
    document.getElementById("outputResult").textContent = "Error: Please enter a message first.";
    return;
  }

  let res = { out: "", steps: [] };
  const keyVal = document.getElementById("keyInput") ? document.getElementById("keyInput").value : "";

  switch (id) {
    case "caesar":
    case "rot":
      res = runCaesar(text, parseInt(keyVal) || 0, decrypt);
      break;
    case "playfair":
      res = runPlayfair(text, keyVal, decrypt);
      break;
    case "vigenere":
      res = runPoly(text, keyVal, decrypt, false);
      break;
    case "hill":
      res = runHill(text, [0, 1, 2, 3].map((i) => document.getElementById("hill" + i).value), decrypt);
      break;
    case "xor":
      res = runXor(text, keyVal, decrypt);
      break;
    case "book":
      res = runBookCipher(text, document.getElementById("bookText").value, decrypt);
      break;
    case "running":
      res = runPoly(text, keyVal, decrypt, true);
      break;
    case "railfence":
      res = runRailFence(text, parseInt(keyVal) || 3, decrypt);
      break;
    case "columnar":
      res = runColumnar(text, keyVal, decrypt);
      break;
  }

  document.getElementById("outputResult").textContent = res.out;
  renderStepTable(res.steps);
  saveHistory(CIPHER_DATA[id].name, mode.toUpperCase(), text, res.out);
}

function copyOutput() {
  navigator.clipboard.writeText(document.getElementById("outputResult").textContent);
}

function downloadOutput() {
  const blob = new Blob([document.getElementById("outputResult").textContent], { type: "text/plain" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "cryptolab-output.txt";
  a.click();
}

async function saveHistory(cipher, mode, input, output) {
  const hist = JSON.parse(localStorage.getItem("cryptoHistory") || "[]");
  hist.unshift({ cipher, mode, input: input.slice(0, 22), output: output.slice(0, 28) });
  localStorage.setItem("cryptoHistory", JSON.stringify(hist.slice(0, 8)));
  renderHistory();

  try {
    await fetch(`${API_URL}/api/history`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cipher, mode, input, output })
    });
  } catch (err) {
    console.warn("Backend offline, saved locally.");
  }
}

function renderHistory() {
  const hist = JSON.parse(localStorage.getItem("cryptoHistory") || "[]");
  document.getElementById("historyList").innerHTML = hist.length
    ? hist.map((h) => `<li><strong>[${h.cipher} - ${h.mode}]</strong> "${h.input}" → <code>${h.output}</code></li>`).join("")
    : "<li>No recent operations recorded yet.</li>";
}

function clearHistory() {
  localStorage.removeItem("cryptoHistory");
  renderHistory();
}

// ALL 6 ATTACK SIMULATIONS
function onAttackTypeChange() {
  const type = document.getElementById("attackType").value;
  const in1 = document.getElementById("attackInput");
  const lbl1 = document.getElementById("attackInputLabel");
  const grp2 = document.getElementById("attackSecondaryGroup");
  const lbl2 = document.getElementById("attackSecondLabel");
  const in2 = document.getElementById("attackSecondInput");

  grp2.style.display = "none";

  if (type === "bruteforce") {
    lbl1.textContent = "Caesar / ROT Ciphertext";
    in1.value = "KHOOR ZRUOG";
  } else if (type === "frequency") {
    lbl1.textContent = "Ciphertext for Frequency & IoC Analysis";
    in1.value = "LXFOPVEFRNHR LXFOPVEFRNHR";
  } else if (type === "hillknown") {
    lbl1.textContent = "Hill Ciphertext (4 Letters from [3,3;2,5])";
    in1.value = "HIAT";
    grp2.style.display = "block";
    lbl2.textContent = "Known Plaintext (4 Letters)";
    in2.value = "HELP";
  } else if (type === "railattack") {
    lbl1.textContent = "Rail Fence Ciphertext";
    in1.value = "WECRLTEERDSOEEFEAOCAIVDEN";
  } else if (type === "xorreuse") {
    lbl1.textContent = "Plaintext Message 1 (Encrypted with Same Key)";
    in1.value = "ATTACK AT DAWN";
    grp2.style.display = "block";
    lbl2.textContent = "Plaintext Message 2 (Encrypted with Same Key)";
    in2.value = "DEFEND AT DUSK";
  } else if (type === "columnarattack") {
    lbl1.textContent = "Columnar Transposition Ciphertext";
    in1.value = "NALEDWTEFHSDEAT";
  }
}

function runAttackSimulation() {
  const type = document.getElementById("attackType").value;
  const v1 = document.getElementById("attackInput").value;
  const v2 = document.getElementById("attackSecondInput").value;
  const out = document.getElementById("attackResults");

  if (type === "bruteforce") {
    let rows = "";
    for (let s = 1; s < 26; s++) {
      rows += `<tr><td>Shift = ${s}</td><td>${runCaesar(v1, s, true).out}</td></tr>`;
    }
    out.innerHTML = `
      <div class="why-box"><strong>Why This Attack Succeeded:</strong> Caesar and ROT ciphers have a tiny keyspace of only <strong>25 possible keys</strong>. A computer tests all 25 shifts in milliseconds, immediately revealing readable English plaintext.</div>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>Tried Shift</th><th>Decrypted Candidate</th></tr></thead><tbody>${rows}</tbody></table></div>
    `;
  } else if (type === "frequency") {
    const clean = v1.toUpperCase().replace(/[^A-Z]/g, "");
    if (!clean) return;
    const counts = {};
    for (let c of clean) counts[c] = (counts[c] || 0) + 1;
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    let num = 0;
    Object.values(counts).forEach((f) => num += f * (f - 1));
    const ioc = clean.length > 1 ? (num / (clean.length * (clean.length - 1))).toFixed(4) : 0;

    out.innerHTML = `
      <div class="why-box"><strong>Why This Attack Succeeded:</strong> Monoalphabetic ciphers preserve natural language letter frequencies (English <strong>E ≈ 12.7%, T ≈ 9.1%</strong>, IoC ≈ 0.066). For Vigenère, calculating the <strong>Index of Coincidence (IoC = ${ioc})</strong> reveals whether the ciphertext is monoalphabetic (~0.066) or polyalphabetic (~0.038), exposing periodic key repetition.</div>
      <div class="freq-bars">${sorted.map(([ch, n]) => `<div class="freq-pill"><strong>${ch}</strong>: ${n} (${((n / clean.length) * 100).toFixed(1)}%)</div>`).join("")}</div>
    `;
  } else if (type === "hillknown") {
    const c = v1.toUpperCase().replace(/[^A-Z]/g, "");
    const p = v2.toUpperCase().replace(/[^A-Z]/g, "");
    if (c.length < 4 || p.length < 4) { out.innerHTML = "<p>Enter at least 4 letters for both ciphertext and known plaintext.</p>"; return; }
    const pNums = [...p.slice(0, 4)].map((ch) => ch.charCodeAt(0) - 65);
    const cNums = [...c.slice(0, 4)].map((ch) => ch.charCodeAt(0) - 65);
    // P matrix columns: [p0, p2; p1, p3]
    const detP = mod(pNums[0] * pNums[3] - pNums[1] * pNums[2], 26);
    let invP = -1;
    for (let x = 1; x < 26; x++) if ((detP * x) % 26 === 1) invP = x;
    if (invP === -1) {
      out.innerHTML = `<div class="why-box">Known plaintext matrix P is not invertible mod 26 (det=${detP}). Try plaintext <strong>HELP</strong> and ciphertext <strong>HIAT</strong>.</div>`;
      return;
    }
    const pInv = [mod(pNums[3] * invP, 26), mod(-pNums[1] * invP, 26), mod(-pNums[2] * invP, 26), mod(pNums[0] * invP, 26)];
    const k00 = mod(cNums[0] * pInv[0] + cNums[2] * pInv[1], 26);
    const k01 = mod(cNums[0] * pInv[2] + cNums[2] * pInv[3], 26);
    const k10 = mod(cNums[1] * pInv[0] + cNums[3] * pInv[1], 26);
    const k11 = mod(cNums[1] * pInv[2] + cNums[3] * pInv[3], 26);

    out.innerHTML = `
      <div class="why-box"><strong>Why This Attack Succeeded:</strong> Hill Cipher is a purely <strong>linear matrix transformation</strong> ($C = K \\cdot P \\bmod 26$) with no non-linear confusion. Knowing just 2 plaintext-ciphertext digraph pairs allows an attacker to invert $P$ and solve $K = C \\cdot P^{-1} \\bmod 26$ directly.</div>
      <div class="trace-box" style="margin-top:12px;">Recovered Secret 2×2 Key Matrix <strong>K</strong>: <code>[ ${k00}, ${k01} ; ${k10}, ${k11} ]</code></div>
    `;
  } else if (type === "railattack") {
    let rows = "";
    for (let r = 2; r <= 8; r++) {
      rows += `<tr><td>${r} Rails</td><td>${runRailFence(v1, r, true).out}</td></tr>`;
    }
    out.innerHTML = `
      <div class="why-box"><strong>Why This Attack Succeeded:</strong> Rail Fence only permutes letter positions across $N$ rails where $N$ must be smaller than the message length. Testing all possible rail counts (2 to 8) exposes the original arrangement immediately.</div>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>Tried Rail Count</th><th>Reconstructed Text</th></tr></thead><tbody>${rows}</tbody></table></div>
    `;
  } else if (type === "xorreuse") {
    const key = "SECRETKEY123456";
    const len = Math.min(v1.length, v2.length);
    let c1Hex = [], c2Hex = [], xorHex = [];
    for (let i = 0; i < len; i++) {
      const b1 = v1.charCodeAt(i) ^ key.charCodeAt(i % key.length);
      const b2 = v2.charCodeAt(i) ^ key.charCodeAt(i % key.length);
      c1Hex.push(b1.toString(16).toUpperCase().padStart(2, "0"));
      c2Hex.push(b2.toString(16).toUpperCase().padStart(2, "0"));
      xorHex.push((b1 ^ b2).toString(16).toUpperCase().padStart(2, "0"));
    }
    out.innerHTML = `
      <div class="why-box"><strong>Why This Attack Succeeded:</strong> In XOR / Vernam encryption, reusing the same key across two messages gives $C_1 \\oplus C_2 = (P_1 \\oplus K) \\oplus (P_2 \\oplus K) = P_1 \\oplus P_2$. The secret key completely cancels out, allowing crib-dragging to recover both messages!</div>
      <div class="trace-box" style="margin-top:12px;">
        <strong>C1 (Hex):</strong> ${c1Hex.join(" ")}<br>
        <strong>C2 (Hex):</strong> ${c2Hex.join(" ")}<br>
        <strong>C1 ⊕ C2 (= P1 ⊕ P2):</strong> <code>${xorHex.join(" ")}</code> (Key eliminated!)
      </div>
    `;
  } else if (type === "columnarattack") {
    const len = v1.replace(/\s+/g, "").length;
    const factors = [];
    for (let c = 2; c <= Math.min(10, len); c++) if (len % c === 0) factors.push(c);
    out.innerHTML = `
      <div class="why-box"><strong>Why This Attack Succeeded:</strong> Columnar Transposition does not alter character frequencies and restricts grid dimensions to divisors of the ciphertext length (${len} chars → candidate key lengths: <strong>${factors.join(", ") || "3, 4, 5"}</strong>). Attackers slice the ciphertext into columns and rearrange them via anagramming until English words appear.</div>
      <div class="trace-box" style="margin-top:12px;">Ciphertext Length: <strong>${len}</strong> | Possible Column Counts: <strong>${factors.join(", ") || "Any width with padding"}</strong></div>
    `;
  }
}

// Learning & Comparison
function initLearningAndComparison() {
  const sel = document.getElementById("learnSelect");
  const tbody = document.getElementById("comparisonBody");
  Object.entries(CIPHER_DATA).forEach(([id, c]) => {
    sel.innerHTML += `<option value="${id}">${c.name}</option>`;
    tbody.innerHTML += `<tr><td><strong>${c.name}</strong></td><td>${c.category}</td><td>${c.keyLabel}</td><td>${c.unit}</td><td>${c.weakness}</td></tr>`;
  });
  renderLearningDetail();
}

function renderLearningDetail() {
  const id = document.getElementById("learnSelect").value;
  const c = CIPHER_DATA[id];
  document.getElementById("learningContent").innerHTML = `
    <h3 style="color:var(--highlight); margin-bottom:8px;">${c.name} (${c.category})</h3>
    <p>${c.intro}</p>
    <div class="trace-box" style="margin:14px 0;"><strong>Formula / Rule:</strong> ${c.formula}</div>
    <p><strong>Security Weakness:</strong> ${c.weakness}</p>
    <p style="margin-top:8px;"><strong>Modern Countermeasure:</strong> ${c.countermeasure}</p>
  `;
}

// 15-QUESTION RANDOMIZED VIVA BANK (Shows 6 Unique Questions Each Session)
const FULL_QUIZ_BANK = [
  { q: "Why is the Caesar Cipher broken in milliseconds by brute-force?", opts: ["Uses 128-bit keys", "Only 25 possible shift keys exist", "Requires matrix inversion"], ans: 1 },
  { q: "What mathematical condition must a 2×2 Hill Cipher key matrix satisfy?", opts: ["Determinant must be 0", "Determinant mod 26 must be coprime to 26", "All numbers must be even"], ans: 1 },
  { q: "Why is the Hill Cipher vulnerable to a Known-Plaintext Attack?", opts: ["It uses random keys", "It is a purely linear matrix transformation", "It only shifts vowels"], ans: 1 },
  { q: "What happens if an XOR / Vernam One-Time Pad key is reused on two messages?", opts: ["Security doubles", "C1 ⊕ C2 = P1 ⊕ P2 cancels the key completely", "Ciphertext becomes unbreakable"], ans: 1 },
  { q: "How does a Running Key Cipher improve upon the Vigenère Cipher?", opts: ["Uses a 5×5 grid", "Eliminates periodic key repetition using a long passage", "Uses binary XOR"], ans: 1 },
  { q: "Why do transposition ciphers fail against letter frequency analysis?", opts: ["They change every letter to X", "They preserve exact single-letter frequencies of the plaintext", "They use ROT13"], ans: 1 },
  { q: "In Playfair Cipher, which two letters share a single cell in the 5×5 matrix?", opts: ["U and V", "I and J", "X and Z"], ans: 1 },
  { q: "Why is ROT13 considered self-inverse?", opts: ["13 is a prime number", "13 + 13 = 26 (full alphabet rotation)", "It uses XOR"], ans: 1 },
  { q: "Which statistical metric helps distinguish monoalphabetic from polyalphabetic ciphers?", opts: ["Determinant mod 26", "Index of Coincidence (IoC)", "Rail count"], ans: 1 },
  { q: "In Columnar Transposition, in what order are columns read to form ciphertext?", opts: ["Left to right always", "Alphabetical order of the keyword letters", "Bottom to top"], ans: 1 },
  { q: "What is required for both sender and receiver in a Book Cipher?", opts: ["A 2×2 invertible matrix", "The exact same reference book/passage", "A shift value between 0 and 25"], ans: 1 },
  { q: "How are duplicate letters (like 'LL' in HELLO) handled in Playfair Cipher?", opts: ["Deleted from the message", "Separated by inserting a filler letter like 'X'", "Shifted by 13"], ans: 1 },
  { q: "Which three conditions are required for Vernam Cipher to achieve Shannon's Perfect Secrecy?", opts: ["Short key, reused twice, alphabetic", "Truly random key, at least as long as message, never reused", "Numeric key, mod 26, zig-zag"], ans: 1 },
  { q: "How does Rail Fence Cipher arrange plaintext characters during encryption?", opts: ["In a 5×5 square", "Diagonally in a zig-zag across N rails", "Using matrix multiplication"], ans: 1 },
  { q: "Why are classical ciphers unsuitable for modern HTTPS or banking security?", opts: ["They are too slow for computers", "Small keyspaces and linear/statistical patterns are trivially broken", "They cannot encrypt numbers"], ans: 1 }
];

let activeQuizSet = [];

function generateRandomQuiz() {
  activeQuizSet = [...FULL_QUIZ_BANK].sort(() => Math.random() - 0.5).slice(0, 6);
  document.getElementById("quizScoreBox").innerHTML = "";
  document.getElementById("quizContainer").innerHTML = activeQuizSet.map((item, idx) => `
    <div class="quiz-q">
      <p><strong>${idx + 1}. ${item.q}</strong></p>
      ${item.opts.map((opt, oIdx) => `<label><input type="radio" name="q${idx}" value="${oIdx}" /> ${opt}</label>`).join("")}
    </div>
  `).join("");
}

function gradeQuiz() {
  let score = 0;
  activeQuizSet.forEach((item, idx) => {
    const picked = document.querySelector(`input[name="q${idx}"]:checked`);
    if (picked && parseInt(picked.value) === item.ans) score++;
  });
  document.getElementById("quizScoreBox").innerHTML = `
    <div class="why-box" style="margin-top:14px;">
      <strong>Assessment Result:</strong> You scored <strong>${score} / ${activeQuizSet.length}</strong> (${Math.round((score / activeQuizSet.length) * 100)}%). Click <em>"New Question Set"</em> to generate a fresh randomized viva quiz!
    </div>
  `;

  fetch(`${API_URL}/api/quiz/score`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ score, total: activeQuizSet.length })
  }).catch(() => console.warn("Backend offline."));
}

// Initialize App
renderLibrary();
onCipherChange();
onAttackTypeChange();
renderHistory();
initLearningAndComparison();
generateRandomQuiz();
