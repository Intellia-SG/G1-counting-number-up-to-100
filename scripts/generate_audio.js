/* global process, Buffer */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { WORLDS, getQuestionTts, getHintTts } from '../src/data/worldsData.js';
import { numberToWord } from '../src/utils/numberWords.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2'; // Alice - Clear, Engaging Educator
const MODEL_ID = 'eleven_multilingual_v2';
const AUDIO_DIR = path.join(__dirname, '../public/assets/audio');
const AUDIO_MAP_PATH = path.join(__dirname, '../src/utils/audioMap.js');
const DRY_RUN = process.argv.includes('--dry-run');

const getElevenLabsSettings = (style) => {
  switch (style) {
    case 'celebration': return { stability: 0.14, similarity_boost: 0.48, style: 0.72, use_speaker_boost: true };
    case 'encouragement': return { stability: 0.18, similarity_boost: 0.52, style: 0.62, use_speaker_boost: true };
    case 'question': return { stability: 0.22, similarity_boost: 0.56, style: 0.52, use_speaker_boost: true };
    case 'emphasis': return { stability: 0.18, similarity_boost: 0.52, style: 0.58, use_speaker_boost: true };
    case 'thinking': return { stability: 0.24, similarity_boost: 0.60, style: 0.36, use_speaker_boost: true };
    default: return { stability: 0.22, similarity_boost: 0.55, style: 0.48, use_speaker_boost: true };
  }
};

function formatForTts(text) {
  return text
    .replace(/\bKaran\b/g, 'Kah-run')
    .replace(/\bPriya\b/g, 'Pree-yah')
    .replace(/\bWei Ming\b/g, 'Way Ming')
    .replace(/\bSiti\b/g, 'See-tee')
    .replace(/\bRaju\b/g, 'Rah-joo')
    .replace(/\bAhmad\b/g, 'Ah-mahd')
    .replace(/\bLi Hua\b/g, 'Lee Hwah')
    .replace(/\bArjun\b/g, 'Ar-joon')
    .replace(/\bKavitha\b/g, 'Kuh-vee-thah')
    .replace(/\bZhi Hao\b/g, 'Jer How')
    .replace(/\b2s\b/g, 'twos')
    .replace(/\b5s\b/g, 'fives')
    .replace(/\b10s\b/g, 'tens')
    .replace(/___/g, 'blank');
}

function slugify(text, index) {
  const slug = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 48);
  return `audio_${slug}_${index}`;
}

function buildPhrases() {
  const seen = new Set();
  const list = [];
  const add = (text, style = 'statement') => {
    const t = (text || '').trim();
    if (!t || seen.has(t)) return;
    seen.add(t);
    list.push({ text: t, style });
  };

  // IntroScreen
  add('Ready for a counting adventure?', 'encouragement');
  add('Join Karan on a journey to count numbers 0 to 100 through stories, simulations, and fun games!', 'statement');

  // WonderPhase
  add('If you had a jar full of marbles, how would you count them super fast?', 'question');
  add("What if there's a magical trick using groups of ten?", 'statement');
  add('What comes after ninety-nine? Can you count that high?', 'question');
  add("The biggest number we'll explore today has a very special name!", 'statement');
  add('Can you count by twos? 2, 4, 6... what comes next?', 'question');
  add('Skip counting is like taking big jumps on a number line!', 'statement');
  add('How many fingers do you have on both hands? Can you count by fives to 100?', 'question');
  add('Your fingers are the best counting tool ever!', 'statement');
  add('If you count backwards from 10, what happens when you reach zero?', 'question');
  add('Counting backwards is like a rocket countdown — 3, 2, 1, blast off!', 'statement');
  add("Let's find out together!", 'encouragement');

  // StoryPhase (4 slides + clean mascot speech bubbles)
  add('One morning, Karan ran to the school playground. His friends were playing hopscotch! He counted the squares: 1, 2, 3... all the way to 10. "Counting is fun!" he laughed.', 'statement');
  add('After school, Karan went to the market. The fruit seller had arranged apples in groups of ten. "I have one hundred apples!" she said. Karan was amazed — that is so many! But how do you count to 100?', 'statement');
  add('The next day, his teacher showed the class a trick! Instead of counting one by one, you can skip count! By 2s: 2, 4, 6, 8... By 5s: 5, 10, 15, 20... By 10s: 10, 20, 30... all the way to 100!', 'statement');
  add('Karan was so excited! Now he could count anything — forwards, backwards, and even by skipping numbers! "Can we practice more?" he asked. And so, the counting adventure began...', 'statement');
  add("Let's count with Karan!", 'encouragement');
  add('Hmm... how DO you count to 100?', 'thinking');
  add("So THAT's the secret!", 'celebration');
  add('Your turn now!', 'encouragement');

  // SimulatePhase — all 4 stations guidance
  add('Click the squares to count. Each filled square equals one!', 'instruction');
  add('Try counting to different numbers! There are no wrong answers.', 'statement');
  add('One ten and some ones make the teen numbers!', 'instruction');
  add('Slide the control or tap plus and minus to build numbers from eleven to twenty!', 'statement');
  add('Choose to count by twos, fives, or tens and press Start to watch the numbers light up!', 'statement');
  add('Click any number to hear it! Explore patterns in the chart.', 'instruction');
  add('Notice how each row ends with a number ending in zero!', 'statement');

  for (let n = 1; n <= 10; n++) add(`Can you fill ${numberToWord(n)} stars?`, 'encouragement');
  for (let n = 0; n <= 100; n++) add(numberToWord(n), 'statement');
  for (let n = 1; n <= 100; n++) add(String(n), 'statement');

  // Practice Phase — All 10 World Intros + All 100 Questions + All 100 Hints
  for (const world of WORLDS) {
    add(world.introTts, 'celebration');
    for (const q of world.questions) {
      add(getQuestionTts(q), 'question');
      add(getHintTts(q), 'thinking');
    }
  }

  // ReflectPhase
  add('Great job!', 'celebration');
  add('Nice try! Look at the green answer to learn.', 'encouragement');
  add('What number comes after 29?', 'question');
  add('Count by 5s: 5, 10, 15, ___. What comes next?', 'question');
  add('Which is more: 47 or 74?', 'question');
  add('How do you feel about counting?', 'question');
  add('Be honest — every answer is great!', 'statement');
  add('Journey Complete!', 'celebration');

  return list;
}

async function loadExistingMap() {
  try {
    const mod = await import('../src/utils/audioMap.js');
    return { ...(mod.audioMap || mod.default || {}) };
  } catch {
    return {};
  }
}

async function generate() {
  const phrases = buildPhrases();
  const existingMap = await loadExistingMap();

  console.log(`Total unique narration phrases queued: ${phrases.length}`);
  console.log(`  - Practice Worlds: ${WORLDS.length}`);
  console.log(`  - Practice Questions: ${WORLDS.reduce((s, w) => s + w.questions.length, 0)}`);
  console.log(`  - Existing audioMap entries: ${Object.keys(existingMap).length}`);

  if (DRY_RUN) {
    let reusable = 0;
    let toGenerate = 0;
    for (const p of phrases) {
      const prev = existingMap[p.text];
      if (prev && fs.existsSync(path.join(AUDIO_DIR, path.basename(prev)))) reusable++;
      else toGenerate++;
    }
    console.log(`\n[DRY RUN] Reusable MP3s: ${reusable} | Missing MP3s to generate: ${toGenerate}`);
    return;
  }

  let apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    try {
      const envFile = path.join(__dirname, '../.env.local');
      if (fs.existsSync(envFile)) {
        const envContent = fs.readFileSync(envFile, 'utf-8');
        const match = envContent.match(/^\s*ELEVENLABS_API_KEY\s*=\s*(.+?)\s*$/m);
        if (match) apiKey = match[1].trim().replace(/^["']|["']$/g, '');
      }
    } catch { /* ignore */ }
  }

  if (!apiKey) {
    console.error('\n✗ No ELEVENLABS_API_KEY found in environment or .env.local.');
    console.error('  Add ELEVENLABS_API_KEY=your_real_key to .env.local and re-run:');
    console.error('  node scripts/generate_audio.js');
    process.exit(1);
  }

  if (!fs.existsSync(AUDIO_DIR)) fs.mkdirSync(AUDIO_DIR, { recursive: true });

  const nextAudioMap = { ...existingMap };
  let generatedCount = 0;
  let skippedCount = 0;
  let failedCount = 0;

  for (let i = 0; i < phrases.length; i++) {
    const p = phrases[i];
    const prevRel = nextAudioMap[p.text];
    if (prevRel && fs.existsSync(path.join(AUDIO_DIR, path.basename(prevRel)))) {
      skippedCount++;
      continue;
    }

    const filename = `${slugify(p.text, i)}.mp3`;
    const filePath = path.join(AUDIO_DIR, filename);
    const relPath = `/assets/audio/${filename}`;

    if (fs.existsSync(filePath)) {
      nextAudioMap[p.text] = relPath;
      skippedCount++;
      continue;
    }

    console.log(`[${i + 1}/${phrases.length}] Generating [${p.style}]: ${p.text.slice(0, 65)}...`);
    try {
      const resp = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'xi-api-key': apiKey,
        },
        body: JSON.stringify({
          text: formatForTts(p.text),
          model_id: MODEL_ID,
          voice_settings: getElevenLabsSettings(p.style),
        }),
      });

      if (!resp.ok) {
        const errBody = await resp.text().catch(() => '');
        throw new Error(`API ${resp.status} ${resp.statusText} ${errBody.slice(0, 120)}`);
      }

      const buffer = await resp.arrayBuffer();
      fs.writeFileSync(filePath, Buffer.from(buffer));
      nextAudioMap[p.text] = relPath;
      generatedCount++;

      if (generatedCount % 10 === 0) {
        const partial = `export const audioMap = ${JSON.stringify(nextAudioMap, null, 2)};\nexport default audioMap;\n`;
        fs.writeFileSync(AUDIO_MAP_PATH, partial);
      }

      await new Promise((r) => setTimeout(r, 350));
    } catch (err) {
      failedCount++;
      console.error(`  ✗ Failed: ${err.message}`);
    }
  }

  const mapCode = `export const audioMap = ${JSON.stringify(nextAudioMap, null, 2)};\nexport default audioMap;\n`;
  fs.writeFileSync(AUDIO_MAP_PATH, mapCode);

  console.log(`\n✓ Done! Generated: ${generatedCount} | Skipped existing: ${skippedCount} | Failed: ${failedCount}`);
  console.log(`✓ Updated src/utils/audioMap.js (${Object.keys(nextAudioMap).length} total entries)`);
}

generate();
