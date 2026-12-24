import { audioOutput, getAudioContext } from "@/lib/audio-context";

// G, D, A and E, from the thinnest string to the thickest, an octave up so phones can play them.
const NOTES = [196, 146.83, 110, 82.41];
const made = new WeakMap<BaseAudioContext, Map<number, AudioBuffer>>();

/** Karplus-Strong: a burst of noise going round a loop as long as the string, losing its edge each time. */
function string(ctx: AudioContext, i: number) {
  let notes = made.get(ctx);
  if (!notes) made.set(ctx, (notes = new Map()));
  let buffer = notes.get(i);
  if (!buffer) {
    const rate = ctx.sampleRate;
    const loop = Math.round(rate / NOTES[i]!);
    const ring = Float32Array.from({ length: loop }, () => Math.random() * 2 - 1);
    // Round the pluck off, so it is a thumb and not a pick.
    for (let pass = 0; pass < 6; pass++) for (let n = 1; n < loop; n++) ring[n] = (ring[n]! + ring[n - 1]!) / 2;
    const peak = Math.max(...ring.map(Math.abs));
    buffer = ctx.createBuffer(1, rate * 2, rate);
    const out = buffer.getChannelData(0);
    for (let n = 0; n < out.length; n++) {
      const at = n % loop;
      const next = (at + 1) % loop;
      out[n] = (ring[at]! / peak) * Math.min(1, (out.length - n) / 4000);
      ring[at] = ((ring[at]! + ring[next]!) / 2) * 0.997;
    }
    notes.set(i, buffer);
  }
  return buffer;
}

export const bass = {
  /** `fret` shortens the string, a semitone at a time. */
  pluck(i: number, force: number, fret = 0) {
    const ctx = getAudioContext();
    if (!ctx) return;
    const source = ctx.createBufferSource();
    source.buffer = string(ctx, i);
    source.playbackRate.value = 2 ** (fret / 12);
    const gain = ctx.createGain();
    gain.gain.value = 0.35 * force;
    source.connect(gain).connect(audioOutput(ctx));
    source.onended = () => gain.disconnect();
    source.start();
  },
};
