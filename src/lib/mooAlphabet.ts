/**
 * MooCode Alphabet
 * 
 * Like Morse code but with cow sounds!
 * Three moo types:
 *   m = short moo  (quiet, quick)
 *   M = long moo   (deep, extended)
 *   o = high moo   (bright, rising)
 * 
 * Each letter gets a unique 2-4 char sequence.
 * Space = "~" separator between words.
 */

export type MooToken = 'm' | 'M' | 'o';

export const MOO_ALPHABET: Record<string, string> = {
  A: 'm M',
  B: 'M m m m',
  C: 'M m M m',
  D: 'M m m',
  E: 'm',
  F: 'm m M m',
  G: 'M M m',
  H: 'm m m m',
  I: 'm m',
  J: 'm M M M',
  K: 'M m M',
  L: 'm M m m',
  M: 'M M',
  N: 'M m',
  O: 'M M M',
  P: 'm M M m',
  Q: 'M M m M',
  R: 'm M m',
  S: 'm m m',
  T: 'M',
  U: 'm m M',
  V: 'm m m M',
  W: 'm M M',
  X: 'M m m M',
  Y: 'M m M M',
  Z: 'M M m m',
  '0': 'M M M M M',
  '1': 'm M M M M',
  '2': 'm m M M M',
  '3': 'm m m M M',
  '4': 'm m m m M',
  '5': 'm m m m m',
  '6': 'M m m m m',
  '7': 'M M m m m',
  '8': 'M M M m m',
  '9': 'M M M M m',
  '.': 'm M m M m M',
  ',': 'M M m m M M',
  '?': 'm m M M m m',
  '!': 'M m M M m m',
  ' ': '~',
};

// Reverse map: moo sequence → character
export const MOO_REVERSE: Record<string, string> = {};
for (const [char, moo] of Object.entries(MOO_ALPHABET)) {
  MOO_REVERSE[moo] = char;
}

/**
 * Encode plain text to moo sequence string
 * Words separated by " ~ " (space-tilde-space)
 * Letters within a word separated by " | "
 */
export function encode(text: string): string {
  const upper = text.toUpperCase();
  const result: string[] = [];
  
  for (const char of upper) {
    const moo = MOO_ALPHABET[char];
    if (moo === '~') {
      result.push('~');
    } else if (moo) {
      result.push(moo);
    } else {
      // Unknown character — skip it
      result.push('?');
    }
  }
  
  return result.join(' | ');
}

/**
 * Decode moo sequence string back to plain text
 */
export function decode(mooText: string): string {
  // Split on " | " to get individual tokens
  const tokens = mooText.split(' | ');
  let result = '';
  
  for (const token of tokens) {
    const trimmed = token.trim();
    if (trimmed === '~') {
      result += ' ';
    } else if (MOO_REVERSE[trimmed] !== undefined) {
      result += MOO_REVERSE[trimmed];
    } else {
      result += '?';
    }
  }
  
  return result;
}

/**
 * Convert a moo sequence into an array of sound tokens for audio playback
 * Returns array of: 'short' | 'long' | 'pause'
 */
export type SoundToken = 'short' | 'long' | 'pause';

export function toSoundTokens(mooText: string): SoundToken[] {
  const tokens: SoundToken[] = [];
  const parts = mooText.split(' | ');
  
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i].trim();
    if (part === '~') {
      tokens.push('pause');
      tokens.push('pause'); // Longer pause between words
    } else {
      const moos = part.split(' ');
      for (const moo of moos) {
        if (moo === 'm') tokens.push('short');
        else if (moo === 'M') tokens.push('long');
      }
      // Letter separator
      if (i < parts.length - 1) tokens.push('pause');
    }
  }
  
  return tokens;
}

/**
 * Pretty-print moo for display (emojis)
 */
export function prettifyMoo(mooText: string): string {
  return mooText
    .replace(/\bm\b/g, '🐄')
    .replace(/\bM\b/g, '🐮')
    .replace(/~/g, '   ')
    .replace(/ \| /g, ' ');
}
