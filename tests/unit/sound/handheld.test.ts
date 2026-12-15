/* The Handheld sound pack (Dec 14): square-wave beeps through a tiny speaker, one tune per moment. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HANDHELD_LEVEL, Organ, pathOf, tuneSeconds } from '../../../src/sound/engine.ts';
import { parseMelody } from '../../../src/sound/notes.ts';
import { MOMENTS, PACKS, audioPrefs, tuneFor } from '../../../src/sound/settings.ts';
import { TUNES, tuneById } from '../../../src/sound/tunes.ts';
import { emptyData, makeBackup, readBackup } from '../../../src/store/index.ts';

const pack = PACKS.find((p) => p.id === 'handheld')!;
const tunes = Object.values(pack.tunes)
  .filter((id) => id !== 'none')
  .map((id) => tuneById(id)!);

describe('the Handheld pack', () => {
  it('sits after Big League and before Quiet, with its about line', () => {
    expect(PACKS.map((p) => p.name)).toEqual(['Classic Ballpark', 'Little League', 'Big League', 'Handheld', 'Quiet']);
    expect(pack.about).toBe('Square-wave beeps from a pocket ballgame: a chirp for a hit, a buzz for an out, a little run around the bases for a homer.');
  });

  it('has its own beeper tune for every moment but Other Outs', () => {
    for (const m of MOMENTS) {
      const id = pack.tunes[m.id];
      if (m.id === 'otherOut') expect(id).toBe('none');
      else {
        const t = tuneById(id);
        expect(t, m.name).toBeDefined();
        expect(t!.instrument, m.name).toBe('handheld');
        expect(pathOf(t!), m.name).toBe('speaker');
      }
    }
    expect(new Set(tunes.map((t) => t.id)).size).toBe(MOMENTS.length - 1);
  });

  it('keeps it short: most cues under a second, the home run and the win under three', () => {
    for (const t of tunes) {
      const playing = (parseMelody(t.melody).beats * 60) / t.bpm;
      if (t.id === 'hh-homerun' || t.id === 'hh-win') expect(tuneSeconds(t), t.name).toBeLessThan(3);
      else expect(playing, t.name).toBeLessThan(1);
      expect(t.chords, t.name).toBeUndefined();
      expect(t.drums, t.name).toBeUndefined();
      expect(t.crowd, t.name).toBeUndefined();
      expect(t.wah, t.name).toBeUndefined();
    }
  });

  it('names no product or company', () => {
    for (const t of TUNES.filter((x) => x.instrument === 'handheld')) expect(`${t.name} ${t.artist} ${t.source}`).not.toMatch(/Mattel|Coleco|Tomy|Entex|Nintendo|Electronics/i);
    expect(pack.about).not.toMatch(/Mattel|Coleco|Electronics/i);
  });

  it('can be picked and saved, and a pack this version doesn’t know plays Classic Ballpark', () => {
    const d = emptyData();
    d.prefs.audio = { pack: 'handheld' };
    expect(audioPrefs(d).pack).toBe('handheld');
    expect(tuneFor(d, 'homerun')).toBe('hh-homerun');
    const r = readBackup(makeBackup(d, [], new Date()).text);
    expect(r.ok && r.data.prefs.audio?.pack).toBe('handheld');
    (d.prefs.audio as { pack: string }).pack = 'arcade';
    expect(audioPrefs(d).pack).toBe('classic');
    expect(tuneFor(d, 'homerun')).toBe(PACKS[0]!.tunes.homerun);
  });

  it('a moment picked by hand keeps its pick in the Handheld pack', () => {
    const d = emptyData();
    d.prefs.audio = { pack: 'handheld', pick: { win: 'hallelujah' } };
    expect(tuneFor(d, 'win')).toBe('hallelujah');
    expect(tuneFor(d, 'hit')).toBe('hh-hit');
  });
});

/* A stand-in for Web Audio that remembers what connects to what. */
type Node = { kind: string; outs: Node[]; [k: string]: unknown };
function fakeAudio() {
  const nodes: Node[] = [];
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {} });
  const make = (kind: string): Node => {
    const n: Node = {
      kind,
      outs: [],
      gain: param(),
      frequency: param(),
      Q: param(),
      detune: param(),
      delayTime: param(),
      pan: param(),
      threshold: param(),
      knee: param(),
      ratio: param(),
      attack: param(),
      release: param(),
      connect(to: Node) {
        if (to && typeof to === 'object' && 'outs' in to) n.outs.push(to);
        return to;
      },
      disconnect() {},
      start() {},
      stop() {},
      setPeriodicWave() {},
    };
    nodes.push(n);
    return n;
  };
  class Ctx {
    currentTime = 0;
    sampleRate = 8000;
    state = 'running';
    destination = make('destination');
    resume() {
      return Promise.resolve();
    }
    createGain = () => make('gain');
    createBiquadFilter = () => make('filter');
    createDynamicsCompressor = () => make('limiter');
    createConvolver = () => make('reverb');
    createDelay = () => make('delay');
    createOscillator = () => make('oscillator');
    createStereoPanner = () => make('panner');
    createWaveShaper = () => make('shaper');
    createBufferSource = () => make('source');
    createPeriodicWave = () => ({});
    createBuffer = (_c: number, len: number) => ({ length: len, getChannelData: () => new Float32Array(len), numberOfChannels: 2 });
  }
  return { Ctx, nodes };
}

describe('the Handheld beeps play through the tiny speaker', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('square-wave oscillators reach the speakers without passing the reverb, the cabinet, or the echo', () => {
    const { Ctx, nodes } = fakeAudio();
    vi.stubGlobal('window', { AudioContext: Ctx });
    vi.stubGlobal('navigator', {});
    const organ = new Organ();
    organ.context();
    const before = nodes.length;
    const p = organ.play(tuneById('hh-homerun')!);
    expect(p).not.toBeNull();
    const oscs = nodes.slice(before).filter((n) => n.kind === 'oscillator');
    expect(oscs.length).toBeGreaterThan(0);
    // Every path from a beep to the speakers: none goes through the reverb or a delay.
    const paths: string[][] = [];
    const walk = (n: Node, trail: string[]) => {
      if (n.kind === 'destination') return paths.push([...trail, n.kind]);
      for (const o of n.outs) walk(o, [...trail, n.kind]);
    };
    walk(oscs[0]!, []);
    expect(paths.length).toBeGreaterThan(0);
    for (const path of paths) {
      expect(path).not.toContain('reverb');
      expect(path).not.toContain('delay');
      expect(path).not.toContain('panner');
      expect(path.filter((k) => k === 'filter')).toHaveLength(2);
    }
    p!.stop(0);
  });

  it('a beep sits well under the organ’s note level', () => {
    expect(HANDHELD_LEVEL).toBeLessThan(0.3);
  });
});
