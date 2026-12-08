// Video file details that players and apps depend on: the AAC setup in an MP4, and a WebM's length.
import { test } from 'node:test';
import assert from 'node:assert/strict';

globalThis.window ||= globalThis;
globalThis.document ||= { createElement: () => ({}) };
const { aacConfig, webmWithDuration } = await import('../public/js/video.js');

test('the AAC config is taken out of the ES descriptor Safari gives', () => {
  const safari = new Uint8Array([3, 128, 128, 128, 34, 0, 0, 0, 4, 128, 128, 128, 20, 64, 20, 0, 24, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 128, 128, 128, 2, 17, 144, 6, 128, 128, 128, 1, 2]);
  assert.deepEqual([...aacConfig(safari)], [0x11, 0x90], 'AAC-LC, 48 kHz, stereo');
  assert.deepEqual([...aacConfig(safari.buffer)], [0x11, 0x90]);
  assert.deepEqual([...aacConfig(new Uint8Array([0x11, 0x90]))], [0x11, 0x90], 'a bare config (Chrome) is kept as it is');
});

// A tiny WebM like MediaRecorder writes: EBML header, then a Segment of unknown size with an Info
// (TimecodeScale only, no Duration) and a Cluster.
const ebml = (id, data) => { const n = data.length; return [...id, 0x80 | n, ...data]; };
const recorded = () => new Uint8Array([
  ...ebml([0x1A, 0x45, 0xDF, 0xA3], ebml([0x42, 0x82], [...Buffer.from('webm')])),
  0x18, 0x53, 0x80, 0x67, 0x01, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF,
  ...ebml([0x15, 0x49, 0xA9, 0x66], ebml([0x2A, 0xD7, 0xB1], [0x0F, 0x42, 0x40])),
  0x1F, 0x43, 0xB6, 0x75, 0x01, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xE7, 0x81, 0x00,
]);

test('a recorded WebM gets its duration in the Info element, the rest unchanged', () => {
  const before = recorded();
  const after = webmWithDuration(before, 25000);
  assert.ok(after, 'the file was fixed');
  assert.equal(after.length, before.length + 11 + 7, 'an 11-byte Duration plus a longer Info size');
  const at = after.findIndex((v, i) => v === 0x44 && after[i + 1] === 0x89 && after[i + 2] === 0x88);
  assert.ok(at > 0, 'a Duration element is there');
  assert.equal(new DataView(after.buffer, at + 3, 8).getFloat64(0), 25000, 'in milliseconds, at the 1 ms timecode scale');
  assert.deepEqual([...after.subarray(after.length - 15)], [...before.subarray(before.length - 15)], 'the Cluster is untouched');
  assert.equal(webmWithDuration(after, 25000), null, 'a file that has a duration is left alone');
  assert.equal(webmWithDuration(new Uint8Array([1, 2, 3, 4]), 1000), null, 'anything else is left alone');
});
