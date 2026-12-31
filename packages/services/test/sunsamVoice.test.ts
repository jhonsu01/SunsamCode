import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { gzipSync } from "node:zlib";
import {
  SUPPORTED_LOCALES,
  findTinyAsrModelPackForLanguage,
  normalizeSunsamVoiceConfig,
  resolveEffectiveTinyAsrSession,
  resolveTinyAsrLanguageForLocale,
  resolveTinyAsrTargetForLid,
} from "@zcode/shared";
import {
  clearTinyAsrCache,
  ensureTinyAsrModelFile,
  readSunsamVoiceConfig,
  readSunsamVoiceStatus,
  readUncompressedTinyAsrModel,
  writeSunsamVoiceConfig,
} from "../src/voice-input/tinyAsrStore.js";
import {
  extractSpeechOnly,
  formatTinyAsrSnapshot,
  joinTinyAsrWords,
  pcm16LeToFloat32,
} from "../src/voice-input/tinyAsrEngine.js";
import { sunsamVoiceMessages } from "../../ui/src/sunsam/voiceMessages.js";
import { sunsamRemoteLanMessages } from "../../ui/src/sunsam/remoteLanMessages.js";

test("all 8 Sunsam UI locales map to valid TinyASR language codes and model packs", () => {
  const expected: Record<string, { lang: string; file: string }> = {
    "en-US": { lang: "en", file: "en-ru-uk.tzf" },
    "es-ES": { lang: "es", file: "en-es-it-pt.tzf" },
    "pt-BR": { lang: "pt", file: "en-es-it-pt.tzf" },
    "fr-FR": { lang: "fr", file: "fr-de.tzf" },
    "ru-RU": { lang: "ru", file: "en-ru-uk.tzf" },
    "zh-CN": { lang: "zh-Hans", file: "zh.tzf" },
    "ja-JP": { lang: "ja", file: "ja.tzf" },
    "ko-KR": { lang: "ko", file: "ko.tzf" },
  };

  for (const locale of SUPPORTED_LOCALES) {
    const lang = resolveTinyAsrLanguageForLocale(locale);
    const pack = findTinyAsrModelPackForLanguage(lang);
    assert.ok(pack, `Missing TinyASR model pack for UI locale ${locale} -> ${lang}`);
    assert.ok(pack.langs.includes(lang), `Pack ${pack.file} does not list ${lang}`);
    if (expected[locale]) {
      assert.equal(lang, expected[locale]!.lang);
      assert.equal(pack.file, expected[locale]!.file);
    }
  }
});

test("resolveEffectiveTinyAsrSession handles ui, auto, and manual modes", () => {
  const uiSession = resolveEffectiveTinyAsrSession({ mode: "ui", language: "en" }, "es-ES");
  assert.equal(uiSession.langCode, "es");
  assert.equal(uiSession.pack.file, "en-es-it-pt.tzf");
  assert.equal(uiSession.autoDetect, false);

  const autoSession = resolveEffectiveTinyAsrSession({ mode: "auto", language: "en" }, "fr-FR");
  assert.equal(autoSession.langCode, "fr");
  assert.equal(autoSession.pack.file, "fr-de.tzf");
  assert.equal(autoSession.autoDetect, true);

  const manualSession = resolveEffectiveTinyAsrSession({ mode: "manual", language: "ja" }, "es-ES");
  assert.equal(manualSession.langCode, "ja");
  assert.equal(manualSession.pack.file, "ja.tzf");
  assert.equal(manualSession.autoDetect, false);
});

test("resolveTinyAsrTargetForLid maps tinylid labels and ignores other/unknown", () => {
  assert.deepEqual(resolveTinyAsrTargetForLid("es")?.langCode, "es");
  assert.deepEqual(resolveTinyAsrTargetForLid("es")?.pack.file, "en-es-it-pt.tzf");
  assert.deepEqual(resolveTinyAsrTargetForLid("zh")?.langCode, "zh-Hans");
  assert.deepEqual(resolveTinyAsrTargetForLid("nn")?.langCode, "no-Nynorsk");
  assert.equal(resolveTinyAsrTargetForLid("other"), undefined);
  assert.equal(resolveTinyAsrTargetForLid("nonexistent_lang"), undefined);
});

test("normalizeSunsamVoiceConfig falls back safely on invalid input", () => {
  assert.deepEqual(normalizeSunsamVoiceConfig(null), { mode: "ui", language: "en" });
  assert.deepEqual(normalizeSunsamVoiceConfig({ mode: "bogus", language: "???" }), {
    mode: "ui",
    language: "en",
  });
  assert.deepEqual(normalizeSunsamVoiceConfig({ mode: "manual", language: "es-ES" }), {
    mode: "manual",
    language: "es",
  });
});

test("PCM16LE conversion, word joining, and speech-only extraction work accurately", () => {
  const buf = new Uint8Array(6);
  const view = new DataView(buf.buffer);
  view.setInt16(0, 0, true);
  view.setInt16(2, 16384, true);
  view.setInt16(4, -32768, true);
  const f32 = pcm16LeToFloat32(buf);
  assert.equal(f32.length, 3);
  assert.equal(f32[0], 0);
  assert.equal(f32[1], 0.5);
  assert.equal(f32[2], -1);

  assert.equal(
    joinTinyAsrWords([{ text: "Hola" }, { text: ",", join: true }, { text: "mundo" }]),
    "Hola, mundo",
  );
  assert.equal(
    formatTinyAsrSnapshot([{ text: "Hola" }], [{ text: "como" }], [{ text: "estas" }]),
    "Hola como estas",
  );

  // 1s silence + 0.5s 440Hz tone + 1s silence -> speechOnly keeps active segment and trims silence
  const total = 16000 * 2.5;
  const signal = new Float32Array(total);
  for (let i = 16000; i < 24000; i++) {
    signal[i] = 0.2 * Math.sin((2 * Math.PI * 440 * i) / 16000);
  }
  const speech = extractSpeechOnly(signal);
  assert.ok(speech.length >= 8000, `Expected speech >= 8000 samples, got ${speech.length}`);
  assert.ok(speech.length < total, `Expected silence trimmed, got ${speech.length}/${total}`);
});

test("voice config persistence, atomic model download/gunzip, and cache clear work", async () => {
  const dir = mkdtempSync(join(tmpdir(), "sunsam-voice-test-"));
  try {
    const configPath = join(dir, "config.json");
    const cacheDir = join(dir, "cache");

    assert.deepEqual(await readSunsamVoiceConfig(configPath), { mode: "ui", language: "en" });
    await writeSunsamVoiceConfig({ mode: "auto", language: "es" }, configPath);
    assert.deepEqual(await readSunsamVoiceConfig(configPath), { mode: "auto", language: "es" });

    const payload = Buffer.from("tinyasr-model-bytes-test-payload", "utf8");
    const gzPayload = gzipSync(payload);
    let fetchCalls = 0;
    const progressEvents: number[] = [];

    const mockFetch = async () => {
      fetchCalls++;
      return {
        ok: true,
        status: 200,
        statusText: "OK",
        headers: { get: (h: string) => (h.toLowerCase() === "content-length" ? String(gzPayload.length) : null) },
        body: null,
        arrayBuffer: async () => gzPayload.buffer.slice(gzPayload.byteOffset, gzPayload.byteOffset + gzPayload.byteLength),
      };
    };

    const filePath = await ensureTinyAsrModelFile("test-model.tzf.gz", {
      cacheDir,
      fetchImpl: mockFetch,
      onProgress: (p) => progressEvents.push(p.receivedBytes),
    });
    assert.equal(fetchCalls, 1);
    assert.ok(progressEvents.length >= 1);

    // Second call hits local cache with 0 network requests
    await ensureTinyAsrModelFile("test-model.tzf.gz", { cacheDir, fetchImpl: mockFetch });
    assert.equal(fetchCalls, 1);

    const unpacked = await readUncompressedTinyAsrModel(filePath);
    assert.equal(Buffer.from(unpacked).toString("utf8"), payload.toString("utf8"));

    const statusBeforeClear = await readSunsamVoiceStatus({ configPath, cacheDir, wasmDir: null });
    assert.equal(statusBeforeClear.cachedFiles.length, 1);
    assert.equal(statusBeforeClear.totalCachedBytes, gzPayload.length);

    const statusAfterClear = await clearTinyAsrCache(cacheDir);
    assert.equal(statusAfterClear.cachedFiles.length, 0);
    assert.equal(statusAfterClear.totalCachedBytes, 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("all 8 UI locales have complete TinyASR voice settings translations", () => {
  const enKeys = Object.keys(sunsamVoiceMessages("en-US")).sort();
  assert.ok(enKeys.length >= 15);
  for (const locale of SUPPORTED_LOCALES) {
    const table = sunsamVoiceMessages(locale);
    const keys = Object.keys(table).sort();
    assert.deepEqual(keys, enKeys, `Translation keys mismatch for ${locale}`);
    for (const key of keys) {
      assert.ok(table[key]!.trim().length > 0, `Empty translation ${key} in ${locale}`);
    }
  }
});

test("all 8 UI locales have complete LAN PIN and firewall guide translations", () => {
  const enKeys = Object.keys(sunsamRemoteLanMessages("en-US")).sort();
  assert.ok(enKeys.length >= 8);
  for (const locale of SUPPORTED_LOCALES) {
    const table = sunsamRemoteLanMessages(locale);
    const keys = Object.keys(table).sort();
    assert.deepEqual(keys, enKeys, `Remote LAN translation keys mismatch for ${locale}`);
    for (const key of keys) {
      assert.ok(table[key]!.trim().length > 0, `Empty translation ${key} in ${locale}`);
    }
  }
});
