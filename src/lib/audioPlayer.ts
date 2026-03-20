/**
 * MooCode Audio Player
 * Uses expo-av to play cow moo sound sequences.
 * 
 * Sound source: Public domain cow moo from Freesound (or fallback URL)
 * Short moo = 0.4s clip, Long moo = 0.9s clip
 */

import { Audio } from 'expo-av';
import { SoundToken } from './mooAlphabet';

// Public domain cow moo sound URLs
// Using a reliable public CDN source
const SHORT_MOO_URL = 'https://www.soundjay.com/nature/sounds/cow-1.mp3';
const LONG_MOO_URL = 'https://www.soundjay.com/nature/sounds/cow-1.mp3';

// Timing constants (ms)
const SHORT_MOO_DURATION = 500;
const LONG_MOO_DURATION = 1100;
const PAUSE_DURATION = 300;
const LETTER_GAP = 200;

let shortSound: Audio.Sound | null = null;
let longSound: Audio.Sound | null = null;
let isPlaying = false;

export async function initAudio() {
  try {
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: true,
    });
  } catch (e) {
    console.warn('Audio mode setup failed:', e);
  }
}

async function loadSounds() {
  if (!shortSound) {
    const { sound } = await Audio.Sound.createAsync(
      { uri: SHORT_MOO_URL },
      { shouldPlay: false, volume: 1.0 }
    );
    shortSound = sound;
  }
  if (!longSound) {
    const { sound } = await Audio.Sound.createAsync(
      { uri: LONG_MOO_URL },
      { shouldPlay: false, volume: 1.0 }
    );
    longSound = sound;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function playSoundTokens(
  tokens: SoundToken[],
  onToken?: (index: number, token: SoundToken) => void
): Promise<void> {
  if (isPlaying) return;
  isPlaying = true;

  try {
    await loadSounds();

    for (let i = 0; i < tokens.length; i++) {
      if (!isPlaying) break;
      
      const token = tokens[i];
      onToken?.(i, token);

      if (token === 'short' && shortSound) {
        await shortSound.setPositionAsync(0);
        await shortSound.playAsync();
        await sleep(SHORT_MOO_DURATION);
        await shortSound.stopAsync();
        await sleep(LETTER_GAP);
      } else if (token === 'long' && longSound) {
        await longSound.setPositionAsync(0);
        await longSound.playAsync();
        await sleep(LONG_MOO_DURATION);
        await longSound.stopAsync();
        await sleep(LETTER_GAP);
      } else if (token === 'pause') {
        await sleep(PAUSE_DURATION);
      }
    }
  } catch (e) {
    console.warn('Playback error:', e);
  } finally {
    isPlaying = false;
  }
}

export function stopPlayback() {
  isPlaying = false;
  shortSound?.stopAsync().catch(() => {});
  longSound?.stopAsync().catch(() => {});
}

export async function unloadSounds() {
  await shortSound?.unloadAsync();
  await longSound?.unloadAsync();
  shortSound = null;
  longSound = null;
}
