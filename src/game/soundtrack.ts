export type MusicThemeId =
  | 'menu'
  | 'prologue'
  | 'woods'
  | 'city'
  | 'station'
  | 'valley'
  | 'swamp'
  | 'fortress'
  | 'rooftop'
  | 'void'
  | 'boss'
  | 'boss_intense'
  | 'mother'
  | 'love'
  | 'cutscene'
  | 'ending'
  | 'silence'
  | 'nf_menu'
  | 'nf_hospital'
  | 'nf_neighborhood'
  | 'nf_prison'
  | 'nf_school'
  | 'nf_factory'
  | 'nf_drowned'
  | 'nf_forest'
  | 'nf_cathedral'
  | 'nf_boss_keeper'
  | 'nf_boss_judge'
  | 'nf_ending'
  | 'way_back'
  | 'memory_museum';

export type InstrumentKind =
  | 'musicBox'
  | 'piano'
  | 'lead'
  | 'harp'
  | 'organ'
  | 'strings'
  | 'choir'
  | 'bass';

export type DrumHit = 'K' | 'S' | 'H' | 'T' | 'C' | '.';

export interface MusicVoiceTrack {
  instrument: InstrumentKind;
  gain: number;
  /** Length must equal score.steps (note name like 'A4', '-' for rest, '_' for sustain/tie) */
  steps: string[];
  /** Optional octave shift in semitones */
  detuneCents?: number;
  /** Duration multiplier in step units (defaults to note tie length) */
  sustainMult?: number;
}

export interface ChordSlot {
  /** Step index where this chord begins */
  step: number;
  /** Notes played simultaneously as a warm pad/organ/choir chord */
  notes: string[];
  /** Length in steps */
  len: number;
}

export interface ThemeScore {
  id: MusicThemeId;
  bpm: number;
  /** Steps per quarter-note beat (e.g. 2 = eighth notes, 3 = triplets/waltz feel, 4 = sixteenth notes) */
  stepsPerBeat: number;
  /** Total steps per loop cycle */
  steps: number;
  /** Subtle swing amount (0 = straight, 0.08..0.16 = gentle human groove) */
  swing?: number;
  /** Cathedral reverb wet mix (0..1) */
  reverbWet: number;
  /** Global filter brightness cutoff for warm vintage character (Hz) */
  warmthHz: number;
  /** Primary chord pad/organ/choir layer */
  chordInstrument: 'strings' | 'choir' | 'organ' | 'piano';
  chordGain: number;
  chords: ChordSlot[];
  /** Melodic, counter-melodic, arpeggio, and bass tracks */
  tracks: MusicVoiceTrack[];
  /** Optional rhythmic drum string (length = steps, chars: K=kick, S=snare, H=hat, T=timpani, C=crash, .=rest) */
  drums?: string;
  drumGain?: number;
}

const NOTE_SEMITONES: Record<string, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

/** Parses note strings like 'C4', 'F#3', 'Bb5' into MIDI numbers. Returns null for rests/invalid. */
export function noteToMidi(note: string): number | null {
  if (!note || note === '-' || note === '_' || note === '.') return null;
  const m = /^([A-Ga-g])([#b]?)(-?\d)$/.exec(note.trim());
  if (!m) return null;
  const letter = m[1].toUpperCase();
  const accidental = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0;
  const octave = parseInt(m[3], 10);
  return (octave + 1) * 12 + NOTE_SEMITONES[letter] + accidental;
}

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function noteToFreq(note: string): number | null {
  const midi = noteToMidi(note);
  return midi === null ? null : midiToFreq(midi);
}

/** Splits a compact whitespace-delimited notation string into step tokens. */
function seq(notation: string): string[] {
  return notation
    .trim()
    .split(/\s+/)
    .filter((tok) => tok.length > 0 && tok !== '|');
}

/** Repeats an arpeggio/ostinato motif cleanly to match chord lengths. */
function chordsToArp(
  chords: ChordSlot[],
  totalSteps: number,
  pattern: number[],
  octaveShift = 12
): string[] {
  const out = new Array<string>(totalSteps).fill('-');
  for (const ch of chords) {
    if (ch.notes.length === 0) continue;
    for (let i = 0; i < ch.len; i++) {
      const idx = ch.step + i;
      if (idx >= totalSteps) break;
      const deg = pattern[i % pattern.length];
      if (deg < 0) {
        out[idx] = '-';
        continue;
      }
      const baseNote = ch.notes[deg % ch.notes.length];
      const midi = noteToMidi(baseNote);
      if (midi === null) continue;
      const extraOct = Math.floor(deg / ch.notes.length) * 12;
      out[idx] = midiToNoteName(midi + octaveShift + extraOct);
    }
  }
  return out;
}

const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
function midiToNoteName(midi: number): string {
  const oct = Math.floor(midi / 12) - 1;
  const pc = ((midi % 12) + 12) % 12;
  return `${NAMES[pc]}${oct}`;
}

/** Builds a clean walking/root-fifth bass track synced to chord slots. */
function buildBass(chords: ChordSlot[], totalSteps: number, pattern: 'sustained' | 'waltz' | 'march' | 'driving' | 'pulse'): string[] {
  const out = new Array<string>(totalSteps).fill('-');
  for (const ch of chords) {
    const rootMidi = noteToMidi(ch.notes[0]);
    if (rootMidi === null) continue;
    const bassMidi = rootMidi >= 48 ? rootMidi - 12 : rootMidi;
    const fifthMidi = bassMidi + 7;
    const octMidi = bassMidi + 12;
    const root = midiToNoteName(bassMidi);
    const fifth = midiToNoteName(fifthMidi);
    const oct = midiToNoteName(octMidi);

    for (let i = 0; i < ch.len; i++) {
      const idx = ch.step + i;
      if (idx >= totalSteps) break;
      if (pattern === 'sustained') {
        out[idx] = i === 0 ? root : '_';
      } else if (pattern === 'waltz') {
        const m = i % 6;
        out[idx] = m === 0 ? root : m === 2 ? fifth : m === 4 ? oct : '_';
      } else if (pattern === 'pulse') {
        const m = i % 4;
        out[idx] = m === 0 ? root : m === 2 ? fifth : '-';
      } else if (pattern === 'march') {
        const m = i % 4;
        out[idx] = m === 0 ? root : m === 1 ? '-' : m === 2 ? fifth : m === 3 ? oct : '-';
      } else {
        // Driving classic Castlevania / JRPG boss octave-gallop bass
        const m = i % 4;
        out[idx] = m === 0 ? root : m === 1 ? oct : m === 2 ? root : m === 3 ? fifth : root;
      }
    }
  }
  return out;
}

// ============================================================================
// SIGNATURE LEITMOTIF: "KARIM'S MEMORY"
// A haunting, yearning 3/4 waltz melody in A minor that blooms into C major
// in the Ending. Written to stick in your memory like classic RPG themes.
// ============================================================================

const MENU_CHORDS: ChordSlot[] = [
  // A section: Am -> Fmaj7 -> Dm7 -> E7 (6 steps/bar, 4 bars = 24)
  { step: 0, notes: ['A2', 'E3', 'A3', 'C4'], len: 6 },
  { step: 6, notes: ['F2', 'C3', 'F3', 'A3'], len: 6 },
  { step: 12, notes: ['D3', 'A3', 'C4', 'F4'], len: 6 },
  { step: 18, notes: ['E2', 'B2', 'E3', 'G#3'], len: 6 },
  // B section: C -> G -> Fmaj7 -> E7 (24..47)
  { step: 24, notes: ['C3', 'G3', 'C4', 'E4'], len: 6 },
  { step: 30, notes: ['G2', 'D3', 'G3', 'B3'], len: 6 },
  { step: 36, notes: ['F2', 'C3', 'E3', 'A3'], len: 6 },
  { step: 42, notes: ['E2', 'B2', 'D3', 'G#3'], len: 6 },
];

const PROLOGUE_CHORDS: ChordSlot[] = [
  { step: 0, notes: ['A2', 'E3', 'C4'], len: 8 },
  { step: 8, notes: ['F2', 'C3', 'A3'], len: 8 },
  { step: 16, notes: ['D2', 'A2', 'F3'], len: 8 },
  { step: 24, notes: ['E2', 'B2', 'G#3'], len: 8 },
];

const WOODS_CHORDS: ChordSlot[] = [
  // Mystical F minor fairy-tale forest (Greenpath / Zelda nostalgia)
  { step: 0, notes: ['F2', 'C3', 'F3', 'Ab3'], len: 8 },
  { step: 8, notes: ['Db3', 'Ab3', 'C4', 'F4'], len: 8 },
  { step: 16, notes: ['Eb3', 'Bb3', 'Eb4', 'G4'], len: 8 },
  { step: 24, notes: ['C3', 'G3', 'Bb3', 'E4'], len: 8 },
  { step: 32, notes: ['F2', 'C3', 'Ab3', 'C4'], len: 8 },
  { step: 40, notes: ['Bb2', 'F3', 'Ab3', 'Db4'], len: 8 },
  { step: 48, notes: ['Ab2', 'Eb3', 'Ab3', 'C4'], len: 8 },
  { step: 56, notes: ['C3', 'G3', 'C4', 'E4'], len: 8 },
];

const CITY_CHORDS: ChordSlot[] = [
  // Rain-soaked ruined city in E minor (classic Castlevania sorrow)
  { step: 0, notes: ['E2', 'B2', 'E3', 'G3'], len: 8 },
  { step: 8, notes: ['C3', 'G3', 'B3', 'E4'], len: 8 },
  { step: 16, notes: ['A2', 'E3', 'A3', 'C4'], len: 8 },
  { step: 24, notes: ['B2', 'F#3', 'A3', 'D#4'], len: 8 },
  { step: 32, notes: ['E2', 'B2', 'G3', 'B3'], len: 8 },
  { step: 40, notes: ['D3', 'A3', 'D4', 'F#4'], len: 8 },
  { step: 48, notes: ['C3', 'G3', 'C4', 'E4'], len: 8 },
  { step: 56, notes: ['B2', 'F#3', 'B3', 'D#4'], len: 8 },
];

const STATION_CHORDS: ChordSlot[] = [
  // Bittersweet midnight train waltz in A Dorian
  { step: 0, notes: ['A2', 'E3', 'A3', 'C4'], len: 6 },
  { step: 6, notes: ['D3', 'F#3', 'A3', 'C4'], len: 6 },
  { step: 12, notes: ['G2', 'D3', 'G3', 'B3'], len: 6 },
  { step: 18, notes: ['C3', 'E3', 'G3', 'B3'], len: 6 },
  { step: 24, notes: ['F#2', 'A2', 'C3', 'E3'], len: 6 },
  { step: 30, notes: ['B2', 'F#3', 'A3', 'D#4'], len: 6 },
  { step: 36, notes: ['E2', 'B2', 'E3', 'G3'], len: 6 },
  { step: 42, notes: ['E2', 'B2', 'D3', 'G#3'], len: 6 },
];

const VALLEY_CHORDS: ChordSlot[] = [
  // Wide windswept elegy in Bb minor
  { step: 0, notes: ['Bb2', 'F3', 'Bb3', 'Db4'], len: 8 },
  { step: 8, notes: ['Gb2', 'Db3', 'Gb3', 'Bb3'], len: 8 },
  { step: 16, notes: ['Ab2', 'Eb3', 'Ab3', 'C4'], len: 8 },
  { step: 24, notes: ['F2', 'C3', 'F3', 'A3'], len: 8 },
  { step: 32, notes: ['Db3', 'Ab3', 'Db4', 'F4'], len: 8 },
  { step: 40, notes: ['Eb3', 'Bb3', 'Eb4', 'Gb4'], len: 8 },
  { step: 48, notes: ['Gb2', 'Db3', 'Bb3', 'Db4'], len: 8 },
  { step: 56, notes: ['F2', 'C3', 'Eb3', 'A3'], len: 8 },
];

const SWAMP_CHORDS: ChordSlot[] = [
  // Haunted lantern bog in D minor
  { step: 0, notes: ['D2', 'A2', 'D3', 'F3'], len: 8 },
  { step: 8, notes: ['Bb2', 'F3', 'A3', 'D4'], len: 8 },
  { step: 16, notes: ['G2', 'D3', 'G3', 'Bb3'], len: 8 },
  { step: 24, notes: ['A2', 'E3', 'G3', 'C#4'], len: 8 },
  { step: 32, notes: ['D2', 'A2', 'F3', 'A3'], len: 8 },
  { step: 40, notes: ['C3', 'G3', 'Bb3', 'E4'], len: 8 },
  { step: 48, notes: ['Bb2', 'F3', 'Bb3', 'D4'], len: 8 },
  { step: 56, notes: ['A2', 'E3', 'A3', 'C#4'], len: 8 },
];

const FORTRESS_CHORDS: ChordSlot[] = [
  // Gothic organ march in C minor (Castlevania cathedral drama)
  { step: 0, notes: ['C2', 'G2', 'C3', 'Eb3'], len: 8 },
  { step: 8, notes: ['Ab2', 'Eb3', 'Ab3', 'C4'], len: 8 },
  { step: 16, notes: ['F2', 'C3', 'F3', 'Ab3'], len: 8 },
  { step: 24, notes: ['G2', 'D3', 'G3', 'B3'], len: 8 },
  { step: 32, notes: ['C2', 'G2', 'Eb3', 'G3'], len: 8 },
  { step: 40, notes: ['Bb2', 'F3', 'Bb3', 'D4'], len: 8 },
  { step: 48, notes: ['Ab2', 'Eb3', 'C4', 'Eb4'], len: 8 },
  { step: 56, notes: ['G2', 'D3', 'F3', 'B3'], len: 8 },
];

const ROOFTOP_CHORDS: ChordSlot[] = [
  // Golden dawn over the city (hopeful C major / A minor lift)
  { step: 0, notes: ['F2', 'C3', 'A3', 'E4'], len: 8 },
  { step: 8, notes: ['G2', 'D3', 'B3', 'D4'], len: 8 },
  { step: 16, notes: ['E2', 'B2', 'G3', 'D4'], len: 8 },
  { step: 24, notes: ['A2', 'E3', 'C4', 'E4'], len: 8 },
  { step: 32, notes: ['F2', 'C3', 'A3', 'C4'], len: 8 },
  { step: 40, notes: ['D2', 'A2', 'F3', 'C4'], len: 8 },
  { step: 48, notes: ['G2', 'D3', 'B3', 'F4'], len: 8 },
  { step: 56, notes: ['C3', 'G3', 'E4', 'G4'], len: 8 },
];

const VOID_CHORDS: ChordSlot[] = [
  // Fractured silent void in B minor
  { step: 0, notes: ['B2', 'F#3', 'D4'], len: 8 },
  { step: 8, notes: ['G2', 'D3', 'B3'], len: 8 },
  { step: 16, notes: ['E2', 'B2', 'G3'], len: 8 },
  { step: 24, notes: ['F#2', 'C#3', 'A#3'], len: 8 },
];

const BOSS_CHORDS: ChordSlot[] = [
  // Dramatic gothic A Harmonic Minor anthem
  { step: 0, notes: ['A2', 'E3', 'A3', 'C4'], len: 8 },
  { step: 8, notes: ['F2', 'C3', 'F3', 'A3'], len: 8 },
  { step: 16, notes: ['D3', 'A3', 'D4', 'F4'], len: 8 },
  { step: 24, notes: ['E2', 'B2', 'E3', 'G#3'], len: 8 },
  { step: 32, notes: ['A2', 'E3', 'C4', 'E4'], len: 8 },
  { step: 40, notes: ['G2', 'D3', 'G3', 'B3'], len: 8 },
  { step: 48, notes: ['F2', 'C3', 'F3', 'A3'], len: 8 },
  { step: 56, notes: ['E2', 'B2', 'E3', 'G#3'], len: 8 },
];

const BOSS_INTENSE_CHORDS: ChordSlot[] = [
  // Climactic E-Phrygian / A-minor final phase symphony
  { step: 0, notes: ['A2', 'E3', 'A3', 'C4'], len: 8 },
  { step: 8, notes: ['Bb2', 'F3', 'Bb3', 'D4'], len: 8 },
  { step: 16, notes: ['C3', 'G3', 'C4', 'E4'], len: 8 },
  { step: 24, notes: ['E2', 'B2', 'E3', 'G#3'], len: 8 },
  { step: 32, notes: ['F2', 'C3', 'F3', 'A3'], len: 8 },
  { step: 40, notes: ['D3', 'A3', 'D4', 'F4'], len: 8 },
  { step: 48, notes: ['B2', 'F3', 'B3', 'D4'], len: 8 },
  { step: 56, notes: ['E2', 'B2', 'D3', 'G#3'], len: 8 },
];

const MOTHER_CHORDS: ChordSlot[] = [
  // Tender comforting lullaby in C major / A minor
  { step: 0, notes: ['C3', 'G3', 'E4'], len: 6 },
  { step: 6, notes: ['A2', 'E3', 'C4'], len: 6 },
  { step: 12, notes: ['F2', 'C3', 'A3'], len: 6 },
  { step: 18, notes: ['G2', 'D3', 'B3'], len: 6 },
  { step: 24, notes: ['C3', 'G3', 'E4'], len: 6 },
  { step: 30, notes: ['E2', 'B2', 'G3'], len: 6 },
  { step: 36, notes: ['F2', 'C3', 'A3'], len: 6 },
  { step: 42, notes: ['G2', 'D3', 'B3'], len: 6 },
];

const LOVE_CHORDS: ChordSlot[] = [
  // Bittersweet romantic promise in D minor -> F major
  { step: 0, notes: ['D3', 'A3', 'F4'], len: 6 },
  { step: 6, notes: ['Bb2', 'F3', 'D4'], len: 6 },
  { step: 12, notes: ['F2', 'C3', 'A3'], len: 6 },
  { step: 18, notes: ['C3', 'G3', 'E4'], len: 6 },
  { step: 24, notes: ['G2', 'D3', 'Bb3'], len: 6 },
  { step: 30, notes: ['D3', 'A3', 'F4'], len: 6 },
  { step: 36, notes: ['Bb2', 'F3', 'D4'], len: 6 },
  { step: 42, notes: ['A2', 'E3', 'C#4'], len: 6 },
];

const CUTSCENE_CHORDS: ChordSlot[] = [
  { step: 0, notes: ['A2', 'E3', 'C4', 'G4'], len: 8 },
  { step: 8, notes: ['F2', 'C3', 'A3', 'E4'], len: 8 },
  { step: 16, notes: ['C3', 'G3', 'E4', 'B4'], len: 8 },
  { step: 24, notes: ['G2', 'D3', 'B3', 'D4'], len: 8 },
];

const ENDING_CHORDS: ChordSlot[] = [
  // Luminous dawn rebirth in C major — leitmotif resolves in pure light!
  { step: 0, notes: ['C3', 'G3', 'C4', 'E4'], len: 8 },
  { step: 8, notes: ['G2', 'D3', 'B3', 'D4'], len: 8 },
  { step: 16, notes: ['A2', 'E3', 'C4', 'E4'], len: 8 },
  { step: 24, notes: ['F2', 'C3', 'A3', 'C4'], len: 8 },
  { step: 32, notes: ['C3', 'G3', 'E4', 'G4'], len: 8 },
  { step: 40, notes: ['E2', 'B2', 'G3', 'D4'], len: 8 },
  { step: 48, notes: ['F2', 'C3', 'A3', 'E4'], len: 8 },
  { step: 56, notes: ['G2', 'D3', 'G3', 'B3'], len: 8 },
];

export const SOUNDTRACK_SCORES: Record<MusicThemeId, ThemeScore> = {
  // === TITLE MENU: Unforgettable 3/4 Haunting Music-Box & Piano Waltz ===
  menu: {
    id: 'menu',
    bpm: 84,
    stepsPerBeat: 2,
    steps: 48,
    swing: 0.03,
    reverbWet: 0.48,
    warmthHz: 3200,
    chordInstrument: 'strings',
    chordGain: 0.068,
    chords: MENU_CHORDS,
    tracks: [
      {
        instrument: 'musicBox',
        gain: 0.115,
        steps: seq(
          'E5 _ C5 B4 A4 _ | A4 _ B4 C5 B4 _ | D5 _ F5 E5 D5 _ | B4 _ _ _ - - | ' +
          'E5 _ G5 F5 E5 _ | D5 _ B4 G4 B4 _ | C5 _ A4 E4 F4 _ | E4 _ _ _ - -'
        ),
      },
      {
        instrument: 'piano',
        gain: 0.088,
        steps: seq(
          'E4 - A4 - C5 - | C4 - F4 - A4 - | D4 - F4 - A4 - | E4 - G#4 - B4 - | ' +
          'C4 - E4 - G4 - | G3 - B3 - D4 - | F3 - A3 - C4 - | E3 - G#3 - B3 -'
        ),
      },
      {
        instrument: 'harp',
        gain: 0.055,
        steps: chordsToArp(MENU_CHORDS, 48, [0, 1, 2, 3, 2, 1], 12),
      },
      {
        instrument: 'bass',
        gain: 0.11,
        steps: buildBass(MENU_CHORDS, 48, 'waltz'),
      },
    ],
  },

  // === PROLOGUE: Quiet Rainy Upright Piano Nocturne ===
  prologue: {
    id: 'prologue',
    bpm: 72,
    stepsPerBeat: 2,
    steps: 32,
    reverbWet: 0.52,
    warmthHz: 2400,
    chordInstrument: 'strings',
    chordGain: 0.058,
    chords: PROLOGUE_CHORDS,
    tracks: [
      {
        instrument: 'piano',
        gain: 0.11,
        steps: seq(
          'E5 _ _ C5 B4 _ A4 _ | - - A4 _ B4 _ C5 _ | D5 _ _ A4 F4 _ _ - | B4 _ _ _ - - - -'
        ),
      },
      {
        instrument: 'musicBox',
        gain: 0.06,
        steps: seq(
          '- - - - E6 _ - - | - - - - C6 _ - - | - - - - F6 _ - - | - - E6 _ B5 _ - -'
        ),
      },
      {
        instrument: 'bass',
        gain: 0.095,
        steps: buildBass(PROLOGUE_CHORDS, 32, 'sustained'),
      },
    ],
  },

  // === WHISPERING WOODS: Mystical Harp & Flute Forest Elegy ===
  woods: {
    id: 'woods',
    bpm: 94,
    stepsPerBeat: 2,
    steps: 64,
    swing: 0.04,
    reverbWet: 0.44,
    warmthHz: 3100,
    chordInstrument: 'strings',
    chordGain: 0.065,
    chords: WOODS_CHORDS,
    drums: 'H...H...H...H...H...H...H...H...H...H...H...H...H...H...H...H..S',
    drumGain: 0.065,
    tracks: [
      {
        instrument: 'lead',
        gain: 0.095,
        steps: seq(
          'C5 _ Ab4 Bb4 C5 _ F5 _ | Eb5 _ Db5 C5 Ab4 _ - - | G4 _ Bb4 Eb5 G5 _ F5 _ | E5 _ _ _ C5 _ - - | ' +
          'Ab5 _ G5 F5 C5 _ Ab4 _ | Bb4 _ Db5 F5 Ab5 _ G5 _ | Eb5 _ C5 Ab4 C5 _ Eb5 _ | E5 _ _ _ - - - -'
        ),
      },
      {
        instrument: 'harp',
        gain: 0.068,
        steps: chordsToArp(WOODS_CHORDS, 64, [0, 2, 1, 3, 2, 3, 1, 2], 12),
      },
      {
        instrument: 'bass',
        gain: 0.105,
        steps: buildBass(WOODS_CHORDS, 64, 'pulse'),
      },
    ],
  },

  // === ASHEN CITY: Melancholic Gothic Ruins (Castlevania atmosphere) ===
  city: {
    id: 'city',
    bpm: 102,
    stepsPerBeat: 2,
    steps: 64,
    reverbWet: 0.42,
    warmthHz: 3300,
    chordInstrument: 'organ',
    chordGain: 0.055,
    chords: CITY_CHORDS,
    drums: 'K...H...S...H...K...H...S...H..HK...H...S...H...K..KH...S...H.SS',
    drumGain: 0.09,
    tracks: [
      {
        instrument: 'lead',
        gain: 0.1,
        steps: seq(
          'B4 _ E5 F#5 G5 _ F#5 E5 | E5 _ _ _ D5 _ C5 _ | C5 _ A4 B4 C5 _ E5 _ | D#5 _ _ _ B4 _ - - | ' +
          'G5 _ F#5 E5 B4 _ G5 _ | F#5 _ A5 G5 F#5 _ D5 _ | E5 _ C5 B4 A4 _ E5 _ | D#5 _ F#5 _ B4 _ - -'
        ),
      },
      {
        instrument: 'piano',
        gain: 0.07,
        steps: chordsToArp(CITY_CHORDS, 64, [0, 2, 3, 2, 1, 2, 3, 1], 12),
      },
      {
        instrument: 'bass',
        gain: 0.125,
        steps: buildBass(CITY_CHORDS, 64, 'march'),
      },
    ],
  },

  // === MIDNIGHT STATION: Nostalgic Clockwork Waltz ===
  station: {
    id: 'station',
    bpm: 88,
    stepsPerBeat: 2,
    steps: 48,
    reverbWet: 0.46,
    warmthHz: 3000,
    chordInstrument: 'strings',
    chordGain: 0.068,
    chords: STATION_CHORDS,
    drums: 'H.H.H.H.H.H.H.H.H.H.H.H.H.H.H.H.H.H.H.H.H.H.H.S.',
    drumGain: 0.055,
    tracks: [
      {
        instrument: 'piano',
        gain: 0.105,
        steps: seq(
          'E5 _ C5 B4 A4 _ | F#4 _ A4 C5 B4 _ | G4 _ B4 D5 G5 _ | E5 _ _ _ - - | ' +
          'A5 _ G5 F#5 E5 _ | D#5 _ F#5 B4 A4 _ | G4 _ B4 E5 D5 _ | E5 _ _ _ - -'
        ),
      },
      {
        instrument: 'musicBox',
        gain: 0.065,
        steps: chordsToArp(STATION_CHORDS, 48, [3, 2, 1, 2, 3, 2], 12),
      },
      {
        instrument: 'bass',
        gain: 0.11,
        steps: buildBass(STATION_CHORDS, 48, 'waltz'),
      },
    ],
  },

  // === ECHOING VALLEY: Sweeping Heroic Elegy ===
  valley: {
    id: 'valley',
    bpm: 98,
    stepsPerBeat: 2,
    steps: 64,
    reverbWet: 0.48,
    warmthHz: 3400,
    chordInstrument: 'choir',
    chordGain: 0.068,
    chords: VALLEY_CHORDS,
    drums: 'T...H...T...H...T...H...T..HH...T...H...T...H...T...H...S..TS.S.',
    drumGain: 0.095,
    tracks: [
      {
        instrument: 'lead',
        gain: 0.105,
        steps: seq(
          'F5 _ _ Eb5 Db5 _ C5 _ | Bb4 _ _ _ Db5 _ Eb5 _ | C5 _ _ Ab4 C5 _ Eb5 _ | F5 _ _ _ - - - - | ' +
          'Ab5 _ _ Gb5 F5 _ Eb5 _ | Gb5 _ _ F5 Eb5 _ Db5 _ | Bb4 _ _ Db5 F5 _ Db5 _ | C5 _ _ _ A4 _ - -'
        ),
      },
      {
        instrument: 'harp',
        gain: 0.062,
        steps: chordsToArp(VALLEY_CHORDS, 64, [0, 1, 2, 3, 2, 1, 3, 2], 12),
      },
      {
        instrument: 'bass',
        gain: 0.12,
        steps: buildBass(VALLEY_CHORDS, 64, 'march'),
      },
    ],
  },

  // === FOGGY SWAMP: Eerie Lantern Reflections ===
  swamp: {
    id: 'swamp',
    bpm: 80,
    stepsPerBeat: 2,
    steps: 64,
    reverbWet: 0.56,
    warmthHz: 2300,
    chordInstrument: 'strings',
    chordGain: 0.062,
    chords: SWAMP_CHORDS,
    tracks: [
      {
        instrument: 'musicBox',
        gain: 0.095,
        steps: seq(
          'A5 _ F5 _ E5 _ D5 _ | - - F5 _ A5 _ Bb5 _ | G5 _ Bb5 _ D6 _ Bb5 _ | A5 _ _ _ C#5 _ - - | ' +
          'F5 _ E5 _ D5 _ A4 _ | Bb4 _ C5 _ E5 _ G5 _ | F5 _ D5 _ Bb4 _ D5 _ | C#5 _ _ _ - - - -'
        ),
      },
      {
        instrument: 'piano',
        gain: 0.072,
        steps: chordsToArp(SWAMP_CHORDS, 64, [0, -1, 2, -1, 3, -1, 1, -1], 12),
      },
      {
        instrument: 'bass',
        gain: 0.115,
        steps: buildBass(SWAMP_CHORDS, 64, 'sustained'),
      },
    ],
  },

  // === IRON FORTRESS: Imposing Gothic Pipe-Organ March ===
  fortress: {
    id: 'fortress',
    bpm: 118,
    stepsPerBeat: 2,
    steps: 64,
    reverbWet: 0.4,
    warmthHz: 3700,
    chordInstrument: 'organ',
    chordGain: 0.078,
    chords: FORTRESS_CHORDS,
    drums: 'K.H.S.H.K.H.S.HHK.H.S.H.K.K.S.SCK.H.S.H.K.H.S.HHK.K.S.T.T.S.K.SS',
    drumGain: 0.115,
    tracks: [
      {
        instrument: 'lead',
        gain: 0.105,
        steps: seq(
          'C5 _ Eb5 G5 G5 _ F5 Eb5 | Eb5 _ _ _ C5 _ Ab4 _ | F5 _ Ab5 C6 Bb5 _ Ab5 _ | G5 _ _ _ B4 _ D5 _ | ' +
          'G5 _ Eb5 C5 G4 _ C5 _ | F5 _ D5 Bb4 F4 _ Bb4 _ | Ab5 _ G5 F5 Eb5 _ C5 _ | D5 _ G5 _ B4 _ - -'
        ),
      },
      {
        instrument: 'harp',
        gain: 0.07,
        steps: chordsToArp(FORTRESS_CHORDS, 64, [0, 3, 2, 1, 2, 3, 1, 2], 24),
      },
      {
        instrument: 'bass',
        gain: 0.145,
        steps: buildBass(FORTRESS_CHORDS, 64, 'driving'),
      },
    ],
  },

  // === DAWN ROOFTOP: Bittersweet Horizon Rising ===
  rooftop: {
    id: 'rooftop',
    bpm: 90,
    stepsPerBeat: 2,
    steps: 64,
    reverbWet: 0.5,
    warmthHz: 3900,
    chordInstrument: 'choir',
    chordGain: 0.072,
    chords: ROOFTOP_CHORDS,
    tracks: [
      {
        instrument: 'piano',
        gain: 0.105,
        steps: seq(
          'C5 _ E5 A5 G5 _ E5 _ | D5 _ _ _ B4 _ D5 _ | E5 _ G5 B5 A5 _ G5 _ | E5 _ _ _ C5 _ - - | ' +
          'A5 _ G5 F5 C5 _ F5 _ | F5 _ E5 D5 A4 _ D5 _ | D5 _ F5 A5 G5 _ F5 _ | E5 _ _ _ G5 _ - -'
        ),
      },
      {
        instrument: 'musicBox',
        gain: 0.068,
        steps: chordsToArp(ROOFTOP_CHORDS, 64, [0, 2, 3, 1, 2, 3, 2, 1], 12),
      },
      {
        instrument: 'bass',
        gain: 0.105,
        steps: buildBass(ROOFTOP_CHORDS, 64, 'pulse'),
      },
    ],
  },

  // === THE VOID: Fractured Echoes in Space ===
  void: {
    id: 'void',
    bpm: 76,
    stepsPerBeat: 2,
    steps: 32,
    reverbWet: 0.62,
    warmthHz: 2600,
    chordInstrument: 'choir',
    chordGain: 0.068,
    chords: VOID_CHORDS,
    tracks: [
      {
        instrument: 'musicBox',
        gain: 0.09,
        steps: seq(
          'F#5 _ D5 _ B4 _ - - | G5 _ D5 _ B4 _ - - | E5 _ B4 _ G4 _ - - | F#5 _ C#5 _ A#4 _ - -'
        ),
      },
      {
        instrument: 'piano',
        gain: 0.072,
        steps: seq(
          'B3 - - - F#4 - - - | G3 - - - D4 - - - | E3 - - - B3 - - - | F#3 - - - A#3 - - -'
        ),
      },
      {
        instrument: 'bass',
        gain: 0.1,
        steps: buildBass(VOID_CHORDS, 32, 'sustained'),
      },
    ],
  },

  // === BOSS THEME: Unforgettable Classic Dark-Fantasy Battle Anthem! ===
  boss: {
    id: 'boss',
    bpm: 138,
    stepsPerBeat: 2,
    steps: 64,
    reverbWet: 0.34,
    warmthHz: 4400,
    chordInstrument: 'organ',
    chordGain: 0.082,
    chords: BOSS_CHORDS,
    drums: 'CKHSSHHSKKHSSHHKCKHSSHHSKKHSSCSSCKHSSHHSKKHSSHHKK.K.S.S.T.T.K.SC',
    drumGain: 0.135,
    tracks: [
      {
        instrument: 'lead',
        gain: 0.125,
        steps: seq(
          'E5 E5 F5 E5 C5 _ A4 _ | A5 _ G#5 A5 F5 _ C5 _ | D5 D5 E5 F5 A5 _ F5 _ | E5 _ D#5 E5 B4 _ G#4 _ | ' +
          'A5 _ E5 C5 A4 _ C5 E5 | G5 _ D5 B4 G4 _ B4 D5 | F5 _ C5 A4 F4 _ A4 C5 | E5 _ G#5 _ B5 _ E5 _'
        ),
      },
      {
        instrument: 'harp',
        gain: 0.075,
        steps: chordsToArp(BOSS_CHORDS, 64, [0, 2, 1, 3, 0, 3, 2, 1], 24),
      },
      {
        instrument: 'bass',
        gain: 0.155,
        steps: buildBass(BOSS_CHORDS, 64, 'driving'),
      },
    ],
  },

  // === BOSS INTENSE (PHASE 2+): Climactic Final-Form Symphony ===
  boss_intense: {
    id: 'boss_intense',
    bpm: 158,
    stepsPerBeat: 2,
    steps: 64,
    reverbWet: 0.36,
    warmthHz: 4800,
    chordInstrument: 'choir',
    chordGain: 0.095,
    chords: BOSS_INTENSE_CHORDS,
    drums: 'CKSKHSSKKKSHKSSCCKSKHSSKKKSHKSSCCKSKHSSKKKSHKSSKTKTTKKSSK.T.SSCC',
    drumGain: 0.15,
    tracks: [
      {
        instrument: 'lead',
        gain: 0.135,
        steps: seq(
          'A5 A5 C6 B5 A5 _ E5 _ | Bb5 Bb5 D6 C6 Bb5 _ F5 _ | C6 _ B5 C6 E6 _ C6 _ | B5 _ A5 G#5 E5 _ B4 _ | ' +
          'F5 A5 C6 F6 E6 _ D6 C6 | D6 _ C6 Bb5 A5 _ F5 _ | B5 _ D6 F6 E6 _ D6 _ | E6 _ _ _ G#5 _ B5 _'
        ),
      },
      {
        instrument: 'organ',
        gain: 0.08,
        steps: chordsToArp(BOSS_INTENSE_CHORDS, 64, [3, 2, 1, 3, 0, 2, 3, 1], 24),
      },
      {
        instrument: 'bass',
        gain: 0.165,
        steps: buildBass(BOSS_INTENSE_CHORDS, 64, 'driving'),
      },
    ],
  },

  // === MOTHER'S LULLABY: Tender, Warm Music-Box Waltz ===
  mother: {
    id: 'mother',
    bpm: 82,
    stepsPerBeat: 2,
    steps: 48,
    reverbWet: 0.54,
    warmthHz: 3300,
    chordInstrument: 'choir',
    chordGain: 0.06,
    chords: MOTHER_CHORDS,
    tracks: [
      {
        instrument: 'musicBox',
        gain: 0.115,
        steps: seq(
          'G5 _ E5 D5 C5 _ | C5 _ D5 E5 C5 _ | A5 _ G5 F5 E5 _ | D5 _ _ _ - - | ' +
          'G5 _ E5 C5 E5 _ | G5 _ F#5 E5 B4 _ | A4 _ C5 F5 E5 _ | D5 _ _ _ - -'
        ),
      },
      {
        instrument: 'harp',
        gain: 0.06,
        steps: chordsToArp(MOTHER_CHORDS, 48, [0, 1, 2, 1, 2, 1], 12),
      },
      {
        instrument: 'bass',
        gain: 0.095,
        steps: buildBass(MOTHER_CHORDS, 48, 'waltz'),
      },
    ],
  },

  // === BELOVED'S PROMISE: Intimate, Romantic Felt Piano Waltz ===
  love: {
    id: 'love',
    bpm: 78,
    stepsPerBeat: 2,
    steps: 48,
    reverbWet: 0.55,
    warmthHz: 3100,
    chordInstrument: 'strings',
    chordGain: 0.068,
    chords: LOVE_CHORDS,
    tracks: [
      {
        instrument: 'piano',
        gain: 0.11,
        steps: seq(
          'A5 _ F5 E5 D5 _ | F5 _ D5 Bb4 F4 _ | C5 _ A4 G4 F4 _ | G4 _ _ _ - - | ' +
          'Bb5 _ A5 G5 D5 _ | A5 _ F5 D5 A4 _ | Bb4 _ D5 G5 F5 _ | E5 _ _ _ C#5 _'
        ),
      },
      {
        instrument: 'musicBox',
        gain: 0.062,
        steps: chordsToArp(LOVE_CHORDS, 48, [2, 1, 0, 1, 2, 1], 12),
      },
      {
        instrument: 'bass',
        gain: 0.098,
        steps: buildBass(LOVE_CHORDS, 48, 'waltz'),
      },
    ],
  },

  // === CUTSCENE: Emotional Story Theme ===
  cutscene: {
    id: 'cutscene',
    bpm: 76,
    stepsPerBeat: 2,
    steps: 32,
    reverbWet: 0.54,
    warmthHz: 3200,
    chordInstrument: 'strings',
    chordGain: 0.072,
    chords: CUTSCENE_CHORDS,
    tracks: [
      {
        instrument: 'piano',
        gain: 0.105,
        steps: seq(
          'E5 _ C5 _ A4 _ G4 _ | A4 _ _ _ F4 _ E4 _ | G4 _ C5 _ E5 _ G5 _ | D5 _ _ _ B4 _ - -'
        ),
      },
      {
        instrument: 'musicBox',
        gain: 0.065,
        steps: chordsToArp(CUTSCENE_CHORDS, 32, [0, 2, 3, 2, 1, 2, 3, 2], 12),
      },
      {
        instrument: 'bass',
        gain: 0.1,
        steps: buildBass(CUTSCENE_CHORDS, 32, 'sustained'),
      },
    ],
  },

  // === ENDING: Luminous Dawn Resolution — Leitmotif Blooms in C Major! ===
  ending: {
    id: 'ending',
    bpm: 86,
    stepsPerBeat: 2,
    steps: 64,
    reverbWet: 0.56,
    warmthHz: 4200,
    chordInstrument: 'choir',
    chordGain: 0.082,
    chords: ENDING_CHORDS,
    tracks: [
      {
        instrument: 'piano',
        gain: 0.115,
        steps: seq(
          'E5 _ C5 D5 E5 _ G5 _ | G5 _ F#5 G5 D5 _ - - | E5 _ C5 B4 C5 _ E5 _ | A5 _ G5 F5 C5 _ - - | ' +
          'G5 _ E5 G5 C6 _ B5 _ | G5 _ _ _ E5 _ D5 _ | C5 _ E5 A5 G5 _ E5 _ | D5 _ _ _ G5 _ - -'
        ),
      },
      {
        instrument: 'musicBox',
        gain: 0.08,
        steps: seq(
          'G6 _ _ E6 - - - - | - - - - D6 _ - - | E6 _ _ C6 - - - - | - - - - A5 _ - - | ' +
          'C6 _ _ G6 - - - - | - - - - B5 _ - - | A5 _ _ E6 - - - - | D6 _ _ _ - - - -'
        ),
      },
      {
        instrument: 'harp',
        gain: 0.072,
        steps: chordsToArp(ENDING_CHORDS, 64, [0, 1, 2, 3, 2, 3, 1, 2], 12),
      },
      {
        instrument: 'bass',
        gain: 0.11,
        steps: buildBass(ENDING_CHORDS, 64, 'pulse'),
      },
    ],
  },

  silence: {
    id: 'silence',
    bpm: 60,
    stepsPerBeat: 2,
    steps: 8,
    reverbWet: 0,
    warmthHz: 1000,
    chordInstrument: 'strings',
    chordGain: 0,
    chords: [],
    tracks: [],
  },

  // ==========================================================================
  // NO FORGIVENESS — UPGRADED DARK PSYCHOLOGICAL SOUNDTRACK
  // Layered minor harmonies, haunting counter-melodies, visceral industrial pulse
  // ==========================================================================
  nf_menu: {
    id: 'nf_menu',
    bpm: 68,
    stepsPerBeat: 2,
    steps: 48,
    reverbWet: 0.66,
    warmthHz: 2150,
    chordInstrument: 'strings',
    chordGain: 0.068,
    chords: [
      { step: 0, notes: ['D2', 'A2', 'F3', 'D4'], len: 12 },
      { step: 12, notes: ['Bb1', 'F2', 'D3', 'A3'], len: 12 },
      { step: 24, notes: ['G2', 'D3', 'Bb3', 'F4'], len: 12 },
      { step: 36, notes: ['A1', 'E2', 'C#3', 'G3'], len: 12 },
    ],
    tracks: [
      {
        instrument: 'musicBox',
        gain: 0.098,
        detuneCents: -10,
        steps: seq(
          'A4 _ F4 - E4 _ D4 - - F4 A4 - | Bb4 _ F4 - D4 _ - - - D4 F4 - | ' +
          'G4 _ Bb4 - A4 _ F4 - G4 _ - - | E4 _ C#4 - E4 _ A4 - - - - -'
        ),
      },
      {
        instrument: 'piano',
        gain: 0.082,
        detuneCents: -6,
        steps: seq(
          'D3 - F3 - A3 - D4 - - - - - | Bb2 - D3 - F3 - A3 - - - - - | ' +
          'G2 - Bb2 - D3 - F3 - - - - - | A2 - C#3 - E3 - G3 - - - - -'
        ),
      },
      {
        instrument: 'harp',
        gain: 0.044,
        steps: seq(
          'A3 - D4 - F4 - E4 - D4 - A3 - | F3 - Bb3 - D4 - F4 - D4 - Bb3 - | ' +
          'D3 - G3 - Bb3 - D4 - Bb3 - G3 - | E3 - A3 - C#4 - E4 - C#4 - A3 -'
        ),
      },
      {
        instrument: 'bass',
        gain: 0.115,
        steps: seq(
          'D2 _ _ _ _ _ D2 _ _ _ _ _ | Bb1 _ _ _ _ _ Bb1 _ _ _ _ _ | ' +
          'G1 _ _ _ _ _ G1 _ _ _ _ _ | A1 _ _ _ _ _ A1 _ _ _ _ _'
        ),
      },
    ],
  },

  nf_hospital: {
    id: 'nf_hospital',
    bpm: 60,
    stepsPerBeat: 2,
    steps: 32,
    reverbWet: 0.72,
    warmthHz: 1850,
    chordInstrument: 'strings',
    chordGain: 0.062,
    chords: [
      { step: 0, notes: ['C2', 'G2', 'Eb3', 'B3'], len: 16 },
      { step: 16, notes: ['B1', 'F#2', 'D3', 'A3'], len: 16 },
    ],
    drums: 'T.......H.......T...........H...',
    drumGain: 0.072,
    tracks: [
      {
        instrument: 'piano',
        gain: 0.092,
        detuneCents: -7,
        steps: seq(
          'G4 _ - Eb4 - - D4 _ C4 _ - - - - - - | F#4 _ - D4 - - B3 _ - - - - A3 _ - -'
        ),
      },
      {
        instrument: 'musicBox',
        gain: 0.058,
        detuneCents: -14,
        steps: seq(
          '- - - - B4 _ - - - - G4 _ - - - - | - - - - A4 _ - - - - F#4 _ - - - -'
        ),
      },
      {
        instrument: 'bass',
        gain: 0.115,
        steps: seq('C2 _ _ _ _ _ _ _ C2 _ _ _ G1 _ _ _ | B1 _ _ _ _ _ _ _ F#1 _ _ _ A1 _ _ _'),
      },
    ],
  },

  nf_neighborhood: {
    id: 'nf_neighborhood',
    bpm: 76,
    stepsPerBeat: 2,
    steps: 32,
    reverbWet: 0.62,
    warmthHz: 2350,
    chordInstrument: 'strings',
    chordGain: 0.066,
    chords: [
      { step: 0, notes: ['E2', 'B2', 'G3', 'F#4'], len: 8 },
      { step: 8, notes: ['C2', 'G2', 'E3', 'B3'], len: 8 },
      { step: 16, notes: ['A1', 'E2', 'C3', 'G3'], len: 8 },
      { step: 24, notes: ['B1', 'F#2', 'D#3', 'A3'], len: 8 },
    ],
    drums: 'K...H...T...H...K...H...T..KH...',
    drumGain: 0.088,
    tracks: [
      {
        instrument: 'piano',
        gain: 0.102,
        steps: seq(
          'B4 _ G4 - F#4 _ E4 - | E4 _ G4 - B4 _ C5 - | A4 _ E4 - C4 _ E4 - | D#4 _ F#4 - B3 _ - -'
        ),
      },
      {
        instrument: 'harp',
        gain: 0.052,
        steps: seq(
          'E3 B3 G4 F#4 B3 G4 E3 B3 | C3 G3 E4 B3 G3 E4 C3 G3 | A2 E3 C4 G3 E3 C4 A2 E3 | B2 F#3 D#4 A3 F#3 D#4 B2 F#3'
        ),
      },
      {
        instrument: 'bass',
        gain: 0.125,
        steps: seq(
          'E2 _ _ _ E2 _ _ _ | C2 _ _ _ C2 _ _ _ | A1 _ _ _ A1 _ _ _ | B1 _ _ _ B1 _ _ _'
        ),
      },
    ],
  },

  nf_prison: {
    id: 'nf_prison',
    bpm: 102,
    stepsPerBeat: 2,
    steps: 32,
    reverbWet: 0.5,
    warmthHz: 2550,
    chordInstrument: 'organ',
    chordGain: 0.078,
    chords: [
      { step: 0, notes: ['C2', 'G2', 'Db3', 'Ab3'], len: 16 },
      { step: 16, notes: ['G1', 'D2', 'Ab2', 'Eb3'], len: 16 },
    ],
    drums: 'K.H.T.H.K.K.S.H.T.H.K.H.T.K.SS.C',
    drumGain: 0.145,
    tracks: [
      {
        instrument: 'bass',
        gain: 0.165,
        steps: seq(
          'C2 C2 - Db2 C2 - G1 - C2 C2 - Db2 G1 - Ab1 - | G1 G1 - Ab1 G1 - F1 - G1 G1 - Ab1 Eb1 - G1 -'
        ),
      },
      {
        instrument: 'lead',
        gain: 0.095,
        detuneCents: -9,
        steps: seq(
          'Eb4 _ G4 - Db4 _ - - C4 _ Ab3 - G3 _ - - | D4 _ F4 - Ab3 _ - - G3 _ Eb4 - D4 _ - -'
        ),
      },
      {
        instrument: 'organ',
        gain: 0.064,
        steps: seq(
          'C3 _ _ _ Db3 _ _ _ C3 _ _ _ G2 _ _ _ | G2 _ _ _ Ab2 _ _ _ G2 _ _ _ F2 _ _ _'
        ),
      },
    ],
  },

  nf_school: {
    id: 'nf_school',
    bpm: 66,
    stepsPerBeat: 2,
    steps: 32,
    reverbWet: 0.64,
    warmthHz: 2500,
    chordInstrument: 'strings',
    chordGain: 0.058,
    chords: [
      { step: 0, notes: ['F2', 'C3', 'A3', 'E4'], len: 16 },
      { step: 16, notes: ['D2', 'A2', 'F3', 'C4'], len: 16 },
    ],
    tracks: [
      {
        instrument: 'musicBox',
        gain: 0.105,
        detuneCents: -16,
        steps: seq(
          'A5 _ F5 - E5 _ C5 - A4 _ - - E5 _ C5 - | F5 _ D5 - C5 _ A4 - F4 _ - - - - - -'
        ),
      },
      {
        instrument: 'piano',
        gain: 0.078,
        steps: seq(
          'F3 - A3 - C4 - E4 - C4 - A3 - F3 - - - | D3 - F3 - A3 - C4 - A3 - F3 - D3 - - -'
        ),
      },
      {
        instrument: 'bass',
        gain: 0.098,
        steps: seq('F2 _ _ _ _ _ _ _ C2 _ _ _ _ _ _ _ | D2 _ _ _ _ _ _ _ A1 _ _ _ _ _ _ _'),
      },
    ],
  },

  nf_factory: {
    id: 'nf_factory',
    bpm: 118,
    stepsPerBeat: 2,
    steps: 32,
    reverbWet: 0.42,
    warmthHz: 3100,
    chordInstrument: 'organ',
    chordGain: 0.082,
    chords: [
      { step: 0, notes: ['D2', 'A2', 'Eb3', 'A3'], len: 16 },
      { step: 16, notes: ['C2', 'G2', 'F#3', 'B3'], len: 16 },
    ],
    drums: 'CKH.S.K.KKH.S.THK.H.S.K.K.T.SSSC',
    drumGain: 0.16,
    tracks: [
      {
        instrument: 'bass',
        gain: 0.17,
        steps: seq(
          'D2 D2 - D2 F2 - D2 - Eb2 D2 - D2 C2 - Bb1 - | C2 C2 - C2 F#2 - C2 - D2 C2 - A1 G1 - A1 -'
        ),
      },
      {
        instrument: 'lead',
        gain: 0.105,
        detuneCents: -10,
        steps: seq(
          'A4 _ A4 - F4 _ Eb4 - D4 _ F4 - Eb4 _ - - | G4 _ G4 - F#4 _ D4 - C4 _ F#4 - G4 _ - -'
        ),
      },
      {
        instrument: 'organ',
        gain: 0.068,
        steps: seq(
          'D3 - A3 - Eb3 - A3 - D3 - A3 - Eb3 - - - | C3 - G3 - F#3 - B3 - C3 - G3 - F#3 - - -'
        ),
      },
    ],
  },

  nf_drowned: {
    id: 'nf_drowned',
    bpm: 62,
    stepsPerBeat: 2,
    steps: 48,
    reverbWet: 0.76,
    warmthHz: 1750,
    chordInstrument: 'choir',
    chordGain: 0.072,
    chords: [
      { step: 0, notes: ['C2', 'G2', 'Eb3', 'D4'], len: 12 },
      { step: 12, notes: ['Ab1', 'Eb2', 'C3', 'G3'], len: 12 },
      { step: 24, notes: ['F2', 'C3', 'Ab3', 'Eb4'], len: 12 },
      { step: 36, notes: ['G1', 'D2', 'B2', 'F3'], len: 12 },
    ],
    tracks: [
      {
        instrument: 'musicBox',
        gain: 0.092,
        detuneCents: -18,
        steps: seq(
          'G5 _ E5 - D5 _ C5 - - - - - | Ab5 _ G5 - Eb5 _ C5 - - - - - | ' +
          'Ab5 _ G5 - F5 _ Eb5 - C5 - - - | D5 _ B4 - G4 _ - - - - - -'
        ),
      },
      {
        instrument: 'harp',
        gain: 0.062,
        steps: seq(
          'C4 Eb4 G4 Bb4 G4 Eb4 C4 G3 - - - - | Ab3 C4 Eb4 G4 Eb4 C4 Ab3 Eb3 - - - - | ' +
          'F3 Ab3 C4 Eb4 C4 Ab3 F3 C3 - - - - | G3 B3 D4 F4 D4 B3 G3 D3 - - - -'
        ),
      },
      {
        instrument: 'bass',
        gain: 0.11,
        steps: seq(
          'C2 _ _ _ _ _ G1 _ _ _ _ _ | Ab1 _ _ _ _ _ Eb1 _ _ _ _ _ | ' +
          'F1 _ _ _ _ _ C2 _ _ _ _ _ | G1 _ _ _ _ _ D2 _ _ _ _ _'
        ),
      },
    ],
  },

  nf_forest: {
    id: 'nf_forest',
    bpm: 66,
    stepsPerBeat: 2,
    steps: 32,
    reverbWet: 0.68,
    warmthHz: 2100,
    chordInstrument: 'strings',
    chordGain: 0.068,
    chords: [
      { step: 0, notes: ['D2', 'A2', 'F3', 'C4'], len: 16 },
      { step: 16, notes: ['Bb1', 'F2', 'D3', 'A3'], len: 16 },
    ],
    drums: 'T.......H.......T...........T...',
    drumGain: 0.075,
    tracks: [
      {
        instrument: 'piano',
        gain: 0.098,
        detuneCents: -8,
        steps: seq(
          'A4 _ F4 - E4 _ D4 - C4 _ F4 - E4 _ - - | F4 _ D4 - Bb3 _ A3 - G3 _ - - - - - -'
        ),
      },
      {
        instrument: 'harp',
        gain: 0.052,
        steps: seq(
          'D3 _ A3 _ F4 _ E4 _ A3 _ D4 _ F4 _ C4 _ | Bb2 _ F3 _ D4 _ C4 _ F3 _ Bb3 _ D4 _ A3 _'
        ),
      },
      {
        instrument: 'bass',
        gain: 0.118,
        steps: seq('D2 _ _ _ _ _ _ _ A1 _ _ _ _ _ _ _ | Bb1 _ _ _ _ _ _ _ F1 _ _ _ _ _ _ _'),
      },
    ],
  },

  nf_cathedral: {
    id: 'nf_cathedral',
    bpm: 80,
    stepsPerBeat: 2,
    steps: 32,
    reverbWet: 0.68,
    warmthHz: 2900,
    chordInstrument: 'choir',
    chordGain: 0.088,
    chords: [
      { step: 0, notes: ['A1', 'E2', 'C3', 'G3'], len: 8 },
      { step: 8, notes: ['F1', 'C2', 'A2', 'E3'], len: 8 },
      { step: 16, notes: ['D2', 'A2', 'F3', 'C4'], len: 8 },
      { step: 24, notes: ['E1', 'B1', 'G#2', 'D3'], len: 8 },
    ],
    drums: 'T...H...T...S...T...H...T..T.S.C',
    drumGain: 0.115,
    tracks: [
      {
        instrument: 'organ',
        gain: 0.092,
        steps: seq(
          'E4 _ C4 - A4 _ G4 - | F4 _ C4 - A3 _ E4 - | D4 _ F4 - A4 _ F4 - | E4 _ G#4 - B4 _ E4 -'
        ),
      },
      {
        instrument: 'lead',
        gain: 0.072,
        detuneCents: -6,
        steps: seq(
          'A4 _ - - E4 _ - - | F4 _ - - C4 _ - - | D4 _ - - F4 _ - - | E4 _ - - G#3 _ - -'
        ),
      },
      {
        instrument: 'bass',
        gain: 0.14,
        steps: seq('A1 _ _ _ A1 _ _ _ | F1 _ _ _ F1 _ _ _ | D2 _ _ _ D2 _ _ _ | E1 _ _ _ E1 _ _ _'),
      },
    ],
  },

  nf_boss_keeper: {
    id: 'nf_boss_keeper',
    bpm: 132,
    stepsPerBeat: 2,
    steps: 32,
    reverbWet: 0.38,
    warmthHz: 3700,
    chordInstrument: 'organ',
    chordGain: 0.092,
    chords: [
      { step: 0, notes: ['C2', 'G2', 'Db3', 'Ab3'], len: 8 },
      { step: 8, notes: ['Ab1', 'Eb2', 'C3', 'G3'], len: 8 },
      { step: 16, notes: ['F1', 'C2', 'Ab2', 'Eb3'], len: 8 },
      { step: 24, notes: ['G1', 'D2', 'B2', 'F3'], len: 8 },
    ],
    drums: 'CKH.S.K.KKH.S.KHCKH.S.K.T.T.SSCC',
    drumGain: 0.165,
    tracks: [
      {
        instrument: 'lead',
        gain: 0.132,
        detuneCents: -5,
        steps: seq(
          'G4 G4 Ab4 G4 Eb4 C5 Ab4 G4 | Ab4 G4 F4 Eb4 C4 Eb4 F4 G4 | F4 Ab4 C5 Db5 C5 Ab4 F4 G4 | B4 _ G4 _ D5 _ B4 -'
        ),
      },
      {
        instrument: 'organ',
        gain: 0.082,
        steps: seq(
          'C3 G3 Db4 G3 C3 G3 Db4 G3 | Ab2 Eb3 C4 Eb3 Ab2 Eb3 C4 Eb3 | F2 C3 Ab3 C3 F2 C3 Ab3 C3 | G2 D3 B3 D3 G2 D3 B3 -'
        ),
      },
      {
        instrument: 'bass',
        gain: 0.175,
        steps: buildBass([
          { step: 0, notes: ['C2', 'G2'], len: 8 },
          { step: 8, notes: ['Ab1', 'Eb2'], len: 8 },
          { step: 16, notes: ['F1', 'C2'], len: 8 },
          { step: 24, notes: ['G1', 'D2'], len: 8 },
        ], 32, 'driving'),
      },
    ],
  },

  nf_boss_judge: {
    id: 'nf_boss_judge',
    bpm: 140,
    stepsPerBeat: 2,
    steps: 64,
    reverbWet: 0.46,
    warmthHz: 4200,
    chordInstrument: 'choir',
    chordGain: 0.105,
    chords: BOSS_CHORDS,
    drums: 'CKH.S.HHK.H.S.HHCKH.S.HHK.T.SSCCCKH.S.HHK.H.S.HHK.K.S.S.T.T.SSSC',
    drumGain: 0.165,
    tracks: [
      {
        instrument: 'lead',
        gain: 0.142,
        detuneCents: -4,
        steps: seq(
          'A5 _ E5 C5 B4 _ A4 E5 | F5 _ C5 A4 G4 _ F4 C5 | D5 _ F5 A5 Bb5 _ A5 F5 | G#5 _ B5 _ E5 _ - - | ' +
          'C6 _ B5 A5 E5 _ C5 A5 | D5 _ G5 B5 A5 _ G5 D5 | F5 _ A5 C6 B5 _ A5 F5 | G#5 _ B5 _ E6 _ - -'
        ),
      },
      {
        instrument: 'organ',
        gain: 0.088,
        steps: chordsToArp(BOSS_CHORDS, 64, [0, 2, 1, 3, 2, 3, 1, 2], 12),
      },
      {
        instrument: 'bass',
        gain: 0.18,
        steps: buildBass(BOSS_CHORDS, 64, 'driving'),
      },
    ],
  },

  nf_ending: {
    id: 'nf_ending',
    bpm: 58,
    stepsPerBeat: 2,
    steps: 32,
    reverbWet: 0.74,
    warmthHz: 2050,
    chordInstrument: 'strings',
    chordGain: 0.058,
    chords: [
      { step: 0, notes: ['A2', 'E3', 'C4', 'G4'], len: 16 },
      { step: 16, notes: ['F2', 'C3', 'A3', 'E4'], len: 16 },
    ],
    tracks: [
      {
        instrument: 'piano',
        gain: 0.098,
        steps: seq(
          'E5 _ - C5 - B4 _ A4 - G4 _ - E4 _ - - | - - - C5 - - B4 _ A4 _ - - F4 _ - -'
        ),
      },
      {
        instrument: 'harp',
        gain: 0.046,
        steps: seq(
          'A3 - E4 - C5 - E4 - A3 - - - - - - - | F3 - C4 - A4 - C4 - F3 - - - - - - -'
        ),
      },
      {
        instrument: 'bass',
        gain: 0.095,
        steps: seq('A2 _ _ _ _ _ _ _ E2 _ _ _ _ _ _ _ | F2 _ _ _ _ _ _ _ C2 _ _ _ _ _ _ _'),
      },
    ],
  },

  way_back: {
    id: 'way_back',
    bpm: 76,
    stepsPerBeat: 2,
    steps: 32,
    reverbWet: 0.58,
    warmthHz: 2700,
    chordInstrument: 'strings',
    chordGain: 0.062,
    chords: [
      { step: 0, notes: ['C3', 'E3', 'G3', 'B3'], len: 8 },
      { step: 8, notes: ['A2', 'E3', 'G3', 'C4'], len: 8 },
      { step: 16, notes: ['F2', 'C3', 'E3', 'A3'], len: 8 },
      { step: 24, notes: ['G2', 'D3', 'G3', 'B3'], len: 8 },
    ],
    tracks: [
      {
        instrument: 'piano',
        gain: 0.112,
        steps: seq(
          'E5 _ G5 _ B4 _ D5 _ | C5 _ E5 _ A4 _ C5 _ | A4 _ C5 _ E5 _ D5 _ | B4 _ D5 _ G4 _ - -'
        ),
      },
      {
        instrument: 'harp',
        gain: 0.068,
        steps: seq(
          'C4 E4 G4 B4 E4 G4 B4 E4 | A3 C4 E4 G4 C4 E4 G4 C4 | F3 A3 C4 E4 A3 C4 E4 A3 | G3 B3 D4 G4 B3 D4 G4 B3'
        ),
      },
      {
        instrument: 'musicBox',
        gain: 0.052,
        steps: seq(
          'G5 _ - - - - E5 _ | E5 _ - - - - C5 _ | C5 _ - - - - A4 _ | B4 _ - - - - - -'
        ),
      },
      {
        instrument: 'bass',
        gain: 0.095,
        steps: seq('C2 _ _ _ G2 _ _ _ | A1 _ _ _ E2 _ _ _ | F2 _ _ _ C2 _ _ _ | G2 _ _ _ D2 _ _ _'),
      },
    ],
  },

  memory_museum: {
    id: 'memory_museum',
    bpm: 66,
    stepsPerBeat: 2,
    steps: 32,
    swing: 0.06,
    reverbWet: 0.72,
    warmthHz: 2400,
    chordInstrument: 'strings',
    chordGain: 0.056,
    chords: [
      { step: 0, notes: ['D3', 'F3', 'A3', 'C4'], len: 8 },
      { step: 8, notes: ['G2', 'D3', 'F3', 'B3'], len: 8 },
      { step: 16, notes: ['C3', 'E3', 'G3', 'B3'], len: 8 },
      { step: 24, notes: ['A2', 'E3', 'G3', 'C4'], len: 8 },
    ],
    tracks: [
      {
        instrument: 'musicBox',
        gain: 0.102,
        steps: seq(
          'F5 _ A5 - G5 _ E5 - | D5 _ G5 - F5 _ D5 - | E5 _ G5 - C5 _ B4 - | C5 _ E5 - A4 _ - -'
        ),
      },
      {
        instrument: 'piano',
        gain: 0.072,
        steps: seq(
          'D4 - F4 - A4 - C5 - | G3 - B3 - D4 - F4 - | C4 - E4 - G4 - B4 - | A3 - C4 - E4 - G4 -'
        ),
      },
      {
        instrument: 'harp',
        gain: 0.058,
        steps: seq(
          'D4 _ F4 _ A4 _ C5 _ | G3 _ B3 _ D4 _ F4 _ | C4 _ E4 _ G4 _ B4 _ | A3 _ C4 _ E4 _ G4 _'
        ),
      },
      {
        instrument: 'bass',
        gain: 0.088,
        steps: seq('D2 _ _ _ A2 _ _ _ | G2 _ _ _ D2 _ _ _ | C2 _ _ _ G2 _ _ _ | A1 _ _ _ E2 _ _ _'),
      },
    ],
  },
};
