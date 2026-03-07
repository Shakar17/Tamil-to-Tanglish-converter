/**
 * Tamil to Tanglish Converter - Backend API
 * Run with: node server.js
 * Requires: npm install express cors
 */

const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// ─────────────────────────────────────────────
// Tamil Unicode → Tanglish transliteration map
// ─────────────────────────────────────────────
const VOWELS = {
  'அ': 'a',  'ஆ': 'aa', 'இ': 'i',  'ஈ': 'ii',
  'உ': 'u',  'ஊ': 'uu', 'எ': 'e',  'ஏ': 'ee',
  'ஐ': 'ai', 'ஒ': 'o',  'ஓ': 'oo', 'ஔ': 'au',
};

const CONSONANTS = {
  'க': 'k',  'ங': 'ng', 'ச': 'ch', 'ஞ': 'nj',
  'ட': 'tt', 'ண': 'nn', 'த': 'th', 'ந': 'n',
  'ப': 'p',  'ம': 'm',  'ய': 'y',  'ர': 'r',
  'ல': 'l',  'வ': 'v',  'ழ': 'zh', 'ள': 'l',
  'ற': 'tr', 'ன': 'n',  'ஷ': 'sh', 'ஸ': 's',
  'ஹ': 'h',  'ஜ': 'j',  'க்ஷ': 'ksh',
};

// Vowel diacritic (uyirmei) marks that combine with consonants
const VOWEL_SIGNS = {
  'ா': 'aa', 'ி': 'i',  'ீ': 'ii', 'ு': 'u',
  'ூ': 'uu', 'ெ': 'e',  'ே': 'ee', 'ை': 'ai',
  'ொ': 'o',  'ோ': 'oo', 'ௌ': 'au',
};

// Pulli (virama) - removes the inherent 'a' vowel
const PULLI = '\u0BCD';

function tamilToTanglish(text) {
  let result = '';
  let i = 0;

  while (i < text.length) {
    const char = text[i];
    const next = text[i + 1] || '';
    const next2 = text[i + 2] || '';

    // Check two-char consonant cluster (e.g., க்ஷ)
    const twoChar = char + next;
    if (CONSONANTS[twoChar]) {
      const cons = CONSONANTS[twoChar];
      i += 2;
      if (text[i] === PULLI) {
        result += cons;
        i++;
      } else if (VOWEL_SIGNS[text[i]]) {
        result += cons + VOWEL_SIGNS[text[i]];
        i++;
      } else {
        result += cons + 'a';
      }
      continue;
    }

    // Standalone vowel
    if (VOWELS[char]) {
      result += VOWELS[char];
      i++;
      continue;
    }

    // Consonant
    if (CONSONANTS[char]) {
      const cons = CONSONANTS[char];
      i++;
      if (text[i] === PULLI) {
        result += cons;
        i++;
      } else if (VOWEL_SIGNS[text[i]]) {
        result += cons + VOWEL_SIGNS[text[i]];
        i++;
      } else if (!text[i] || text[i] === ' ' || text[i] === '\n') {
        // End of word: consonant at end gets no inherent vowel
        result += cons;
      } else {
        result += cons + 'a';
      }
      continue;
    }

    // Tamil numbers
    const tamilNums = { '௦':'0','௧':'1','௨':'2','௩':'3','௪':'4','௫':'5','௬':'6','௭':'7','௮':'8','௯':'9' };
    if (tamilNums[char]) {
      result += tamilNums[char];
      i++;
      continue;
    }

    // Pass through spaces, punctuation, latin chars
    result += char;
    i++;
  }

  return result;
}

// ─────────────────────────────────────────────
// Routes
// ─────────────────────────────────────────────

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Tamil Tanglish API is running 🎉' });
});

// Main conversion endpoint
app.post('/api/convert', (req, res) => {
  const { text } = req.body;

  if (!text || typeof text !== 'string') {
    return res.status(400).json({ error: 'Invalid input. Provide a "text" field.' });
  }

  if (text.length > 5000) {
    return res.status(400).json({ error: 'Text too long. Max 5000 characters.' });
  }

  try {
    const tanglish = tamilToTanglish(text.trim());
    res.json({
      original: text,
      tanglish,
      charCount: text.length,
      wordCount: text.trim().split(/\s+/).filter(Boolean).length,
    });
  } catch (err) {
    res.status(500).json({ error: 'Conversion failed: ' + err.message });
  }
});

// Batch conversion
app.post('/api/convert/batch', (req, res) => {
  const { texts } = req.body;

  if (!Array.isArray(texts) || texts.length === 0) {
    return res.status(400).json({ error: 'Provide a "texts" array.' });
  }

  if (texts.length > 50) {
    return res.status(400).json({ error: 'Max 50 items per batch.' });
  }

  const results = texts.map((text, idx) => {
    if (typeof text !== 'string') return { index: idx, error: 'Not a string' };
    return { index: idx, original: text, tanglish: tamilToTanglish(text) };
  });

  res.json({ results, count: results.length });
});

app.listen(PORT, () => {
  console.log(`\n✅  Tamil Tanglish API running at http://localhost:${PORT}`);
  console.log(`   POST /api/convert      → { text: "தமிழ்" }`);
  console.log(`   POST /api/convert/batch → { texts: [...] }`);
  console.log(`   GET  /api/health\n`);
});

module.exports = app;
