import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { NF_AUDIO_LOGS } from './noForgiveness/story';

const ROOT = process.cwd();

test('T15: all 16 Gemini emotional voice WAV recordings exist, have valid RIFF 24kHz headers, and > 200 KB', () => {
  assert.equal(NF_AUDIO_LOGS.length, 8, 'Expected 8 audio logs');

  for (const log of NF_AUDIO_LOGS) {
    for (const lang of ['ar', 'en'] as const) {
      const rel = path.join('public', 'audio', 'logs', `${log.id}_${lang}.wav`);
      const full = path.join(ROOT, rel);
      assert.ok(fs.existsSync(full), `Missing WAV file: ${rel}`);

      const stat = fs.statSync(full);
      assert.ok(
        stat.size > 200_000,
        `WAV file ${rel} unexpectedly small (${stat.size} bytes)`
      );

      const buf = fs.readFileSync(full);
      const riff = buf.subarray(0, 4).toString('ascii');
      const wave = buf.subarray(8, 12).toString('ascii');
      const sampleRate = buf.readUInt32LE(24);
      assert.equal(riff, 'RIFF', `${rel} missing RIFF header`);
      assert.equal(wave, 'WAVE', `${rel} missing WAVE header`);
      assert.equal(sampleRate, 24000, `${rel} expected 24000 Hz sample rate, got ${sampleRate}`);
    }
  }
});

test('T15: cohesive new ending eye & Part II animation sprite assets exist', () => {
  const expected = [
    'src/assets/images/ending_eye_glitch_1798172697360.jpg',
    'src/assets/images/wayback_youssef_motion_1798172698186.jpg',
    'src/assets/images/wayback_ambient_sprites_1798172698911.jpg',
  ];
  for (const rel of expected) {
    const full = path.join(ROOT, rel);
    assert.ok(fs.existsSync(full), `Missing asset: ${rel}`);
    assert.ok(fs.statSync(full).size > 100_000, `Asset ${rel} unexpectedly small`);
  }
});

test('T15: UI wiring connects AudioTapePlayer, archive drawer, eye-glitch gate, and 9-frame Youssef', () => {
  const nfView = fs.readFileSync(path.join(ROOT, 'src/components/NoForgivenessView.tsx'), 'utf8');
  assert.ok(nfView.includes('AudioTapePlayer'), 'NoForgivenessView must mount AudioTapePlayer');
  assert.ok(nfView.includes('openAudioLogById'), 'NoForgivenessView must support replaying logs');
  assert.ok(nfView.includes('nf-tape-archive'), 'NoForgivenessView must include Tape Archive drawer');

  const overlay = fs.readFileSync(path.join(ROOT, 'src/components/NoForgivenessOverlay.tsx'), 'utf8');
  assert.ok(
    overlay.includes('ending_eye_glitch_1798172697360.jpg'),
    'PostEndingGateModal must render ending_eye_glitch artwork'
  );
  assert.ok(overlay.includes("'eye_glitch'"), 'PostEndingGateModal must start on eye_glitch phase');
  assert.ok(overlay.includes('onEnterWayBack'), 'PostEndingGateModal must link to Part II');

  const wayBack = fs.readFileSync(path.join(ROOT, 'src/components/WayBackView.tsx'), 'utf8');
  assert.ok(
    wayBack.includes('sliceChromaGridSheet(img, 3, 3, 9)'),
    'WayBackView must slice 9-frame Youssef motion sheet'
  );
  assert.ok(
    wayBack.includes('sliceChromaGridSheet(img, 2, 2, 4)'),
    'WayBackView must slice 4-frame ambient sprites sheet'
  );

  const app = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  assert.ok(app.includes('onEnterWayBack='), 'App.tsx must wire onEnterWayBack to PostEndingGateModal');
});
