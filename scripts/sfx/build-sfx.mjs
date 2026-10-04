// Builds the game's sound effects from the raw sound library.
//
//   node scripts/sfx/build-sfx.mjs [sourceDir]
//
// sourceDir defaults to frontend-app/sound-library (kept outside public/ so the 85 MB raw
// library never ships in a build; it is git-ignored). Each picked clip is
// mixed down to mono, resampled 44.1 kHz -> 22.05 kHz, trimmed of trailing silence, given a short
// fade-out and written as 16-bit PCM WAV to frontend-app/public/sfx/<name>.wav (~4x smaller,
// decodable by every browser without any extra tooling).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SRC = path.resolve(ROOT, process.argv[2] ?? "frontend-app/sound-library");
const OUT = path.join(ROOT, "frontend-app/public/sfx");

/** Game event -> library file. Keep in sync with SFX in frontend-app/src/utils/uiSound.ts. */
const PICKS = {
    reward: "Items/coin_collect.wav",
    medal: "Items/coins_gather_medium.wav",
    stamp: "Materials/cardboard_hit.wav",
    levelUp: "Musical Effects/music_box_level_complete.wav",
    correct: "Musical Effects/music_box_chime_positive.wav",
    wrong: "Musical Effects/music_box_negative_quick.wav",
    shield: "Items/gem_collect.wav",
    equip: "Items/item_equip.wav",
    bookOpen: "Items/book_open.wav",
    bookClose: "Items/book_close.wav",
    pageTurn: "Items/page_turn.wav",
    mapOpen: "Items/map_open.wav",
    whoosh: "Other/whoosh_1.wav",
    toggleOn: "UI/toggle_on.wav",
    toggleOff: "UI/toggle_off.wav",
    error: "UI/cancel.wav",
    pop: "UI/pop_1.wav",
    // JDSherbert "Ultimate UI SFX Pack" (Mono, wav SD)
    talk: "JDSherbert UI SFX/Mono/wav (SD)/JDSherbert - Ultimate UI SFX Pack - Cursor - 4.wav",
    select: "JDSherbert UI SFX/Mono/wav (SD)/JDSherbert - Ultimate UI SFX Pack - Select - 2.wav",
    popupOpen: "JDSherbert UI SFX/Mono/wav (SD)/JDSherbert - Ultimate UI SFX Pack - Popup Open - 1.wav",
    popupClose: "JDSherbert UI SFX/Mono/wav (SD)/JDSherbert - Ultimate UI SFX Pack - Popup Close - 1.wav",
    swipe: "JDSherbert UI SFX/Mono/wav (SD)/JDSherbert - Ultimate UI SFX Pack - Swipe - 2.wav",
};

function readWav(file) {
    const b = fs.readFileSync(file);
    if (b.toString("ascii", 0, 4) !== "RIFF" || b.toString("ascii", 8, 12) !== "WAVE") throw new Error(`not a WAV: ${file}`);
    let fmt;
    let data;
    for (let i = 12; i + 8 <= b.length; ) {
        const id = b.toString("ascii", i, i + 4);
        const size = b.readUInt32LE(i + 4);
        if (id === "fmt ") fmt = { format: b.readUInt16LE(i + 8), channels: b.readUInt16LE(i + 10), rate: b.readUInt32LE(i + 12), bits: b.readUInt16LE(i + 22) };
        if (id === "data") data = b.subarray(i + 8, i + 8 + size);
        i += 8 + size + (size % 2);
    }
    if (!fmt || !data) throw new Error(`missing fmt/data: ${file}`);
    if (fmt.format !== 1 || fmt.bits !== 16) throw new Error(`only 16-bit PCM supported: ${file}`);
    const frames = Math.floor(data.length / (2 * fmt.channels));
    const mono = new Float32Array(frames);
    for (let f = 0; f < frames; f++) {
        let sum = 0;
        for (let c = 0; c < fmt.channels; c++) sum += data.readInt16LE((f * fmt.channels + c) * 2);
        mono[f] = sum / fmt.channels / 32768;
    }
    return { rate: fmt.rate, samples: mono };
}

/** Halves the sample rate with a small low-pass (average of 4 neighbours) to avoid aliasing. */
function halve(samples) {
    const out = new Float32Array(Math.floor(samples.length / 2));
    for (let i = 0; i < out.length; i++) {
        const j = i * 2;
        const a = samples[j - 1] ?? samples[j];
        const d = samples[j + 2] ?? samples[j + 1] ?? samples[j];
        out[i] = (a + samples[j] * 1.5 + (samples[j + 1] ?? samples[j]) * 1.5 + d) / 5;
    }
    return out;
}

function trimAndFade(samples, rate) {
    const threshold = 0.004;
    let end = samples.length;
    while (end > 0 && Math.abs(samples[end - 1]) < threshold) end--;
    const out = samples.slice(0, Math.min(samples.length, end + Math.round(rate * 0.02)));
    const fade = Math.min(out.length, Math.round(rate * 0.012));
    for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade;
    return out;
}

function writeWav(file, samples, rate) {
    const data = Buffer.alloc(samples.length * 2);
    for (let i = 0; i < samples.length; i++) data.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(samples[i] * 32767))), i * 2);
    const h = Buffer.alloc(44);
    h.write("RIFF", 0);
    h.writeUInt32LE(36 + data.length, 4);
    h.write("WAVEfmt ", 8);
    h.writeUInt32LE(16, 16);
    h.writeUInt16LE(1, 20); // PCM
    h.writeUInt16LE(1, 22); // mono
    h.writeUInt32LE(rate, 24);
    h.writeUInt32LE(rate * 2, 28);
    h.writeUInt16LE(2, 32);
    h.writeUInt16LE(16, 34);
    h.write("data", 36);
    h.writeUInt32LE(data.length, 40);
    fs.writeFileSync(file, Buffer.concat([h, data]));
}

fs.mkdirSync(OUT, { recursive: true });
let before = 0;
let after = 0;
for (const [name, rel] of Object.entries(PICKS)) {
    const src = path.join(SRC, rel);
    const { rate, samples } = readWav(src);
    const halved = rate >= 44100 ? halve(samples) : samples;
    const outRate = rate >= 44100 ? Math.round(rate / 2) : rate;
    const out = trimAndFade(halved, outRate);
    const dest = path.join(OUT, `${name}.wav`);
    writeWav(dest, out, outRate);
    const sIn = fs.statSync(src).size;
    const sOut = fs.statSync(dest).size;
    before += sIn;
    after += sOut;
    console.log(`${name.padEnd(10)} ${(sIn / 1024).toFixed(0).padStart(5)} KB -> ${(sOut / 1024).toFixed(0).padStart(4)} KB  ${(out.length / outRate).toFixed(2)}s  ${rel}`);
}
console.log(`total ${(before / 1024).toFixed(0)} KB -> ${(after / 1024).toFixed(0)} KB`);
