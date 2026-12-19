const CIPHER_DATA = {
  caesar: {
    name: "Caesar / Shift Cipher",
    category: "Substitution",
    keyType: "number",
    keyLabel: "Shift Value (0 - 25)",
    defaultKey: "3",
    hint: "Numeric shift key (0 to 25).",
    exampleText: "ATTACK AT DAWN",
    exampleKey: "3",
    unit: "Single Letter",
    formula: "E(x) = (x + k) mod 26 | D(x) = (x - k) mod 26",
    intro: "Shifts each alphabet letter forward or backward by a fixed numeric offset.",
    weakness: "Only 25 possible keys; broken immediately by Brute-Force or Frequency Analysis.",
    countermeasure: "Use modern symmetric block ciphers like AES-256."
  },
  rot: {
    name: "ROT Cipher (ROT13 / Custom)",
    category: "Substitution",
    keyType: "number",
    keyLabel: "Rotation Value (Default: 13)",
    defaultKey: "13",
    hint: "ROT13 rotates the 26-letter alphabet by half (self-inverse).",
    exampleText: "HELLO CRYPTOLAB",
    exampleKey: "13",
    unit: "Single Letter",
    formula: "ROT13(x) = (x + 13) mod 26",
    intro: "A rotation variant of Caesar; ROT13 acts as its own inverse.",
    weakness: "No key secrecy when fixed at 13; preserves letter frequency.",
    countermeasure: "Use only for hiding spoilers, never for data security."
  },
  playfair: {
    name: "Playfair Cipher",
    category: "Substitution",
    keyType: "text",
    keyLabel: "Secret Keyword",
    defaultKey: "MONARCHY",
    hint: "Alphabetic keyword used to construct a 5×5 matrix (I/J merged).",
    exampleText: "INSTRUMENTS",
    exampleKey: "MONARCHY",
    unit: "Digraph (2 Letters)",
    formula: "Same Row → Right | Same Col → Down | Rectangle → Swap Columns",
    intro: "Encrypts pairs of letters (digraphs) using a 5×5 keyword grid.",
    weakness: "Digraph frequency analysis breaks 600-pair distributions.",
    countermeasure: "Replace static 5×5 grids with modern SPN networks."
  },
  vigenere: {
    name: "Vigenère Cipher",
    category: "Substitution",
    keyType: "text",
    keyLabel: "Alphabetic Keyword",
    defaultKey: "LEMON",
    hint: "Enter an alphabetic keyword (e.g., LEMON).",
    exampleText: "ATTACKATDAWN",
    exampleKey: "LEMON",
    unit: "Polyalphabetic Letter",
    formula: "Ei = (Pi + Ki) mod 26 | Di = (Ci - Ki + 26) mod 26",
    intro: "Uses a repeating keyword to apply multiple Caesar shifts across the message.",
    weakness: "Periodic key repetition leaks key length via Kasiski Examination & IoC.",
    countermeasure: "Use a non-repeating random key (One-Time Pad)."
  },
  hill: {
    name: "Hill Cipher (2×2 Matrix)",
    category: "Substitution",
    keyType: "matrix",
    keyLabel: "2×2 Key Matrix Values (mod 26)",
    defaultKey: "3,3,2,5",
    hint: "Enter 4 matrix numbers [a, b; c, d]. Determinant must be coprime to 26.",
    exampleText: "HELP",
    exampleKey: "3,3,2,5",
    unit: "2×1 Letter Vector",
    formula: "C = (K × P) mod 26 | P = (K⁻¹ × C) mod 26",
    intro: "Applies linear algebra matrix multiplication modulo 26 to letter blocks.",
    weakness: "Purely linear; broken via Known-Plaintext Attack with 2 digraph pairs.",
    countermeasure: "Add non-linear S-box substitution layers."
  },
  xor: {
    name: "XOR / Vernam Cipher",
    category: "Key-Based",
    keyType: "text",
    keyLabel: "Secret Key",
    defaultKey: "SECRET",
    hint: "Enter secret key string. Encrypt outputs Hex bytes; paste Hex to Decrypt.",
    exampleText: "CyberSecurity",
    exampleKey: "SECRET",
    unit: "Bit / Byte (ASCII)",
    formula: "C = P ⊕ K | P = C ⊕ K",
    intro: "Applies bitwise Exclusive-OR between plaintext bytes and key bytes.",
    weakness: "Reusing a key (C1 ⊕ C2 = P1 ⊕ P2) cancels the key and leaks both plaintexts.",
    countermeasure: "Never reuse a One-Time Pad key; use ChaCha20-Poly1305."
  },
  book: {
    name: "Book Cipher",
    category: "Key-Based",
    keyType: "book",
    keyLabel: "Reference Book Passage",
    defaultKey: "BOOK",
    hint: "Words are mapped to 1-based word positions in the shared passage.",
    exampleText: "the quick students analyze classical methods",
    exampleKey: "BOOK",
    unit: "Word Position Index",
    formula: "Word → 1-Based Index in Shared Text",
    intro: "Encodes plaintext words using their positions in a shared book passage.",
    weakness: "Known source text or repeated word indices expose plaintext.",
    countermeasure: "Use private, non-standard reference texts without index reuse."
  },
  running: {
    name: "Running Key Cipher",
    category: "Key-Based",
    keyType: "text",
    keyLabel: "Long Running Key Text",
    defaultKey: "THEQUICKBROWNFOXJUMPSOVERTHELAZYDOGS",
    hint: "Key text must be at least as long as the alphabetic message.",
    exampleText: "MEETATMIDNIGHT",
    exampleKey: "THEQUICKBROWNFOXJUMPSOVERTHELAZYDOGS",
    unit: "Non-Repeating Letter",
    formula: "Ci = (Pi + KeyChar_i) mod 26",
    intro: "Uses a long book passage instead of a short repeating keyword.",
    weakness: "English text keys are non-random (high E, T, A frequency).",
    countermeasure: "Use cryptographically random key streams."
  },
  railfence: {
    name: "Rail Fence Cipher",
    category: "Transposition",
    keyType: "number",
    keyLabel: "Number of Rails (2 - 10)",
    defaultKey: "3",
    hint: "Enter number of zig-zag rows (rails).",
    exampleText: "WEAREDISCOVEREDFLEEATONCE",
    exampleKey: "3",
    unit: "Character Permutation",
    formula: "Write diagonally across N rails → Read row by row",
    intro: "Rearranges characters by writing them in a diagonal zig-zag across N rails.",
    weakness: "Very small keyspace (N < message length) and unchanged letter frequencies.",
    countermeasure: "Combine transposition with strong substitution."
  },
  columnar: {
    name: "Columnar Transposition",
    category: "Transposition",
    keyType: "text",
    keyLabel: "Alphabetic Keyword",
    defaultKey: "ZEBRA",
    hint: "Keyword defines column count and alphabetical read order.",
    exampleText: "DEFENDTHEEASTWALL",
    exampleKey: "ZEBRA",
    unit: "Column Permutation",
    formula: "Write Row-wise → Read Columns in Sorted Key Order",
    intro: "Writes plaintext in rows and reads columns in alphabetical keyword order.",
    weakness: "Preserves single-letter frequencies; broken via column anagramming.",
    countermeasure: "Use double columnar transposition or modern block ciphers."
  }
};

const BEGINNER_GUIDES = {
  caesar: {
    concept: "Each letter in the plaintext is shifted forward or backward by a fixed number of positions in the alphabet.",
    rules: [
      "Enter a numeric shift key between 0 and 25 (e.g., 3).",
      "During encryption, every letter moves forward by the shift value (A → D, B → E).",
      "To decrypt, use the exact same shift number to reverse the shift."
    ],
    walkthrough: "Example (Shift = 3): 'HELLO' → H(+3)=K, E(+3)=H, L(+3)=O, L(+3)=O, O(+3)=R → 'KHOOR'"
  },
  rot: {
    concept: "ROT13 rotates the 26-letter English alphabet by exactly half (13 positions).",
    rules: [
      "The default rotation key is 13 (A ↔ N, B ↔ O, C ↔ P).",
      "Because 13 + 13 = 26, encryption and decryption use the exact same operation.",
      "Applying ROT13 twice restores the original plaintext."
    ],
    walkthrough: "Example (ROT13): 'HELLO' → 'URYYB' (Applying ROT13 again returns 'HELLO')"
  },
  playfair: {
    concept: "Encrypts pairs of letters (digraphs) using a 5×5 keyword matrix.",
    rules: [
      "Enter an alphabetic keyword (e.g., MONARCHY); I and J share one cell.",
      "Plaintext is split into 2-letter pairs (duplicate pairs get an 'X' inserted).",
      "Same Row → Shift Right | Same Column → Shift Down | Rectangle → Swap Corners."
    ],
    walkthrough: "Example (Key = MONARCHY): 'HELLO' → Pairs: HE, LX, LO → Encrypted Digraphs"
  },
  vigenere: {
    concept: "Applies different Caesar shifts based on the letters of a repeating keyword.",
    rules: [
      "Enter an alphabetic keyword only (e.g., LEMON).",
      "The keyword repeats automatically to match the message length.",
      "Each key letter sets the shift: A = 0, B = 1, ..., Z = 25."
    ],
    walkthrough: "Example (Key = LEMON): 'ATTACK' + 'LEMONL' → 'LXFOPV'"
  },
  hill: {
    concept: "Uses 2×2 matrix multiplication modulo 26 to encrypt blocks of two letters simultaneously.",
    rules: [
      "Enter 4 numbers in the 2×2 matrix boxes (default: [3, 3; 2, 5]).",
      "The matrix determinant mod 26 must be invertible (coprime to 26).",
      "Each 2-letter vector is multiplied by the key matrix modulo 26."
    ],
    walkthrough: "Example (Matrix [3,3; 2,5]): 'HELP' → [7,4] & [11,15] → 'HIAT'"
  },
  xor: {
    concept: "Performs a bitwise Exclusive-OR (⊕) operation between message bytes and key bytes.",
    rules: [
      "Enter any secret key string (e.g., SECRET).",
      "Encrypt outputs Hexadecimal pairs (e.g., 10 2C 01) for clean display.",
      "To decrypt, paste those Hex pairs into the input box and click Decrypt."
    ],
    walkthrough: "Rule: Plaintext ⊕ Key = Ciphertext | Ciphertext ⊕ Key = Plaintext"
  },
  book: {
    concept: "Sender and receiver share an identical text passage, encoding words as position numbers.",
    rules: [
      "Enter the shared passage inside the Reference Book Passage box.",
      "Type a message using words present in that passage.",
      "Each word is replaced by its 1-based word index."
    ],
    walkthrough: "Example: Word #1 ('the') + Word #2 ('quick') → '1 2'"
  },
  running: {
    concept: "Replaces a short repeating keyword with a long, non-repeating text passage.",
    rules: [
      "The running key must be at least as long as the alphabetic message.",
      "Eliminates periodic key repetition found in Vigenère.",
      "Use alphabetic characters (A–Z) for key and message."
    ],
    walkthrough: "Example: A 4-letter message requires a running key of at least 4 letters."
  },
  railfence: {
    concept: "Scrambles letter positions by writing the message in a diagonal zig-zag pattern.",
    rules: [
      "Enter the number of rails/rows (e.g., 3).",
      "Characters are written diagonally down and up across the rails.",
      "Ciphertext is read row-by-row from top rail to bottom rail."
    ],
    walkthrough: "Example (3 Rails): 'HELLO' → Rail 1: H,O | Rail 2: E,L | Rail 3: L → 'HOELL'"
  },
  columnar: {
    concept: "Writes plaintext horizontally into a grid and reads columns in alphabetical keyword order.",
    rules: [
      "Enter an alphabetic keyword (e.g., ZEBRA creates 5 columns).",
      "Columns are numbered alphabetically by keyword letters (A=1, B=2, E=3, R=4, Z=5).",
      "Columns are read top-to-bottom in numerical order (1 → 5)."
    ],
    walkthrough: "Example (Key = HACK → Order: A(1), C(2), H(3), K(4)): Columns read 1 → 2 → 3 → 4."
  }
};

const mod = (n, m) => ((n % m) + m) % m;

function runCaesar(text, shift, decrypt) {
  const s = decrypt ? -shift : shift;
  const steps = [];
  const out = text.replace(/[a-zA-Z]/g, (c) => {
    const base = c <= "Z" ? 65 : 97;
    const pIdx = c.charCodeAt(0) - base;
    const cIdx = mod(pIdx + s, 26);
    const resChar = String.fromCharCode(cIdx + base);
    if (steps.length < 16) {
      steps.push({ char: c, key: `${decrypt ? "-" : "+"}${Math.abs(shift)}`, calc: `(${pIdx} ${decrypt ? "-" : "+"} ${Math.abs(shift)}) mod 26 = ${cIdx}`, result: resChar });
    }
    return resChar;
  });
  return { out, steps };
}

function runPlayfair(text, key, decrypt) {
  const cleanKey = key.toUpperCase().replace(/[^A-Z]/g, "").replace(/J/g, "I");
  const seen = new Set();
  const grid = [];
  for (let ch of cleanKey + "ABCDEFGHIKLMNOPQRSTUVWXYZ") {
    if (!seen.has(ch)) { seen.add(ch); grid.push(ch); }
  }
  const pos = (ch) => [Math.floor(grid.indexOf(ch) / 5), grid.indexOf(ch) % 5];
  let clean = text.toUpperCase().replace(/[^A-Z]/g, "").replace(/J/g, "I");
  if (!clean) return { out: "Error: Enter alphabetic text.", steps: [] };

  let pairs = [];
  if (!decrypt) {
    for (let i = 0; i < clean.length; ) {
      let a = clean[i], b = clean[i + 1];
      if (!b || a === b) { pairs.push([a, "X"]); i++; }
      else { pairs.push([a, b]); i += 2; }
    }
  } else {
    if (clean.length % 2 !== 0) clean += "X";
    for (let i = 0; i < clean.length; i += 2) pairs.push([clean[i], clean[i + 1]]);
  }

  const dir = decrypt ? -1 : 1;
  const steps = [];
  const out = pairs.map(([a, b]) => {
    const [r1, c1] = pos(a), [r2, c2] = pos(b);
    let rule = "", resPair = "";
    if (r1 === r2) {
      rule = "Same Row";
      resPair = grid[r1 * 5 + mod(c1 + dir, 5)] + grid[r2 * 5 + mod(c2 + dir, 5)];
    } else if (c1 === c2) {
      rule = "Same Column";
      resPair = grid[mod(r1 + dir, 5) * 5 + c1] + grid[mod(r2 + dir, 5) * 5 + c2];
    } else {
      rule = "Rectangle Swap";
      resPair = grid[r1 * 5 + c2] + grid[r2 * 5 + c1];
    }
    steps.push({ char: a + b, key: `(${r1+1},${c1+1}) & (${r2+1},${c2+1})`, calc: rule, result: resPair });
    return resPair;
  }).join(" ");

  return { out, steps };
}

function runPoly(text, key, decrypt, strict = false) {
  const cleanKey = key.toUpperCase().replace(/[^A-Z]/g, "");
  const letters = text.replace(/[^a-zA-Z]/g, "");
  if (!cleanKey) return { out: "Error: Enter an alphabetic keyword.", steps: [] };
  if (strict && cleanKey.length < letters.length) {
    return { out: `Error: Running key (${cleanKey.length} chars) must be ≥ message (${letters.length} chars).`, steps: [] };
  }
  let idx = 0;
  const steps = [];
  const out = text.replace(/[a-zA-Z]/g, (c) => {
    const base = c <= "Z" ? 65 : 97;
    const pIdx = c.charCodeAt(0) - base;
    const kChar = cleanKey[idx % cleanKey.length];
    const shift = kChar.charCodeAt(0) - 65;
    const cIdx = mod(pIdx + (decrypt ? -shift : shift), 26);
    const resChar = String.fromCharCode(cIdx + base);
    if (steps.length < 16) {
      steps.push({ char: c, key: `${kChar} (${shift})`, calc: `(${pIdx} ${decrypt ? "-" : "+"} ${shift}) mod 26 = ${cIdx}`, result: resChar });
    }
    idx++;
    return resChar;
  });
  return { out, steps };
}

function runHill(text, matrixArr, decrypt) {
  const m = matrixArr.map((n) => mod(Number(n) || 0, 26));
  const det = mod(m[0] * m[3] - m[1] * m[2], 26);
  let detInv = -1;
  for (let x = 1; x < 26; x++) if ((det * x) % 26 === 1) detInv = x;
  if (detInv === -1) return { out: `Error: Matrix determinant (${det}) is not invertible mod 26. Try [3, 3; 2, 5].`, steps: [] };

  const mat = decrypt
    ? [mod(m[3] * detInv, 26), mod(-m[1] * detInv, 26), mod(-m[2] * detInv, 26), mod(m[0] * detInv, 26)]
    : m;

  let clean = text.toUpperCase().replace(/[^A-Z]/g, "");
  if (!clean) return { out: "Error: Enter alphabetic text.", steps: [] };
  if (clean.length % 2 !== 0) clean += "X";

  let out = "";
  const steps = [];
  for (let i = 0; i < clean.length; i += 2) {
    const p1 = clean.charCodeAt(i) - 65, p2 = clean.charCodeAt(i + 1) - 65;
    const c1 = mod(mat[0] * p1 + mat[1] * p2, 26);
    const c2 = mod(mat[2] * p1 + mat[3] * p2, 26);
    const pairOut = String.fromCharCode(c1 + 65) + String.fromCharCode(c2 + 65);
    out += pairOut;
    steps.push({
      char: clean[i] + clean[i + 1],
      key: `[${p1}, ${p2}]ᵀ`,
      calc: `[${mat[0]}·${p1}+${mat[1]}·${p2}, ${mat[2]}·${p1}+${mat[3]}·${p2}] mod 26 = [${c1}, ${c2}]`,
      result: pairOut
    });
  }
  return { out, steps };
}

function runXor(text, key, decrypt) {
  if (!key) return { out: "Error: Enter a secret key.", steps: [] };
  const steps = [];
  if (!decrypt) {
    const hex = [];
    for (let i = 0; i < text.length; i++) {
      const pCode = text.charCodeAt(i);
      const kChar = key[i % key.length];
      const kCode = kChar.charCodeAt(0);
      const xVal = pCode ^ kCode;
      const hStr = xVal.toString(16).toUpperCase().padStart(2, "0");
      hex.push(hStr);
      if (steps.length < 16) {
        steps.push({ char: text[i], key: `${kChar} (${kCode})`, calc: `${pCode} ⊕ ${kCode} = ${xVal}`, result: `0x${hStr}` });
      }
    }
    return { out: hex.join(" "), steps };
  } else {
    const parts = text.trim().split(/\s+/);
    let out = "";
    for (let i = 0; i < parts.length; i++) {
      const byte = parseInt(parts[i], 16);
      if (isNaN(byte)) return { out: "Error: Paste space-separated Hex pairs for decryption.", steps: [] };
      const kChar = key[i % key.length];
      const resChar = String.fromCharCode(byte ^ kChar.charCodeAt(0));
      out += resChar;
      if (steps.length < 16) {
        steps.push({ char: `0x${parts[i]}`, key: kChar, calc: `${byte} ⊕ ${kChar.charCodeAt(0)}`, result: resChar });
      }
    }
    return { out, steps };
  }
}

function runBookCipher(text, bookPassage, decrypt) {
  const words = bookPassage.toLowerCase().replace(/[^a-z0-9\s]/g, "").trim().split(/\s+/);
  const steps = [];
  if (!decrypt) {
    const tokens = text.toLowerCase().replace(/[^a-z0-9\s]/g, "").trim().split(/\s+/);
    const encoded = tokens.map((w) => {
      const idx = words.indexOf(w);
      const res = idx !== -1 ? String(idx + 1) : `[${w}]`;
      steps.push({ char: w, key: "Shared Passage", calc: idx !== -1 ? `Found at Word #${idx + 1}` : "Not in passage", result: res });
      return res;
    });
    return { out: encoded.join(" "), steps };
  } else {
    const nums = text.trim().split(/\s+/);
    const decoded = nums.map((n) => {
      const idx = parseInt(n, 10) - 1;
      const res = (!isNaN(idx) && words[idx]) ? words[idx] : n;
      steps.push({ char: n, key: "Index Lookup", calc: `Word #${n}`, result: res });
      return res;
    });
    return { out: decoded.join(" "), steps };
  }
}

function runRailFence(text, rails, decrypt) {
  if (rails < 2 || rails > 10) return { out: "Error: Rails must be between 2 and 10.", steps: [] };
  const clean = text.replace(/\s+/g, "");
  if (!clean) return { out: "Error: Enter text.", steps: [] };

  const pattern = [];
  let r = 0, dir = 1;
  for (let i = 0; i < clean.length; i++) {
    pattern.push(r);
    r += dir;
    if (r === 0 || r === rails - 1) dir = -dir;
  }

  const steps = [];
  if (!decrypt) {
    const fence = Array.from({ length: rails }, () => []);
    for (let i = 0; i < clean.length; i++) fence[pattern[i]].push(clean[i]);
    fence.forEach((rowArr, rIdx) => {
      steps.push({ char: `Rail ${rIdx + 1}`, key: `Row ${rIdx + 1}`, calc: rowArr.join(" - "), result: rowArr.join("") });
    });
    return { out: fence.flat().join(""), steps };
  } else {
    const fence = Array.from({ length: rails }, () => []);
    let idx = 0;
    for (let row = 0; row < rails; row++) {
      for (let i = 0; i < clean.length; i++) if (pattern[i] === row) fence[row].push(clean[idx++]);
    }
    fence.forEach((rowArr, rIdx) => {
      steps.push({ char: `Rail ${rIdx + 1}`, key: "Reconstructed", calc: rowArr.join(" "), result: rowArr.join("") });
    });
    return { out: pattern.map((row) => fence[row].shift()).join(""), steps };
  }
}

function runColumnar(text, key, decrypt) {
  const cleanKey = key.toUpperCase().replace(/[^A-Z]/g, "");
  if (!cleanKey) return { out: "Error: Enter an alphabetic keyword.", steps: [] };
  const cols = cleanKey.length;
  const order = [...cleanKey].map((ch, i) => ({ ch, i }))
    .sort((a, b) => a.ch.localeCompare(b.ch) || a.i - b.i).map((x) => x.i);
  const clean = text.replace(/\s+/g, "");
  if (!clean) return { out: "Error: Enter text.", steps: [] };
  const rows = Math.ceil(clean.length / cols);
  const steps = [];

  if (!decrypt) {
    const padded = clean.padEnd(rows * cols, "X");
    let out = "";
    order.forEach((c, rank) => {
      let colStr = "";
      for (let r = 0; r < rows; r++) colStr += padded[r * cols + c];
      out += colStr;
      steps.push({ char: `Col ${c + 1} (${cleanKey[c]})`, key: `Priority #${rank + 1}`, calc: `Read top-to-bottom`, result: colStr });
    });
    return { out, steps };
  } else {
    const grid = Array.from({ length: rows }, () => Array(cols).fill(""));
    let idx = 0;
    order.forEach((c, rank) => {
      let colStr = "";
      for (let r = 0; r < rows; r++) if (idx < clean.length) { grid[r][c] = clean[idx++]; colStr += grid[r][c]; }
      steps.push({ char: `Col ${c + 1} (${cleanKey[c]})`, key: `Priority #${rank + 1}`, calc: "Filled vertically", result: colStr });
    });
    return { out: grid.flat().join(""), steps };
  }
}