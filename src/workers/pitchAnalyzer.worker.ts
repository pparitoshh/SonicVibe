import { PitchDetector } from "pitchy";

function freqToMidi(freq: number): number {
  return Math.round(12 * Math.log2(freq / 440) + 69);
}

const DEBOUNCE_FRAMES = 5;
const MIN_FREQ = 220;  // A3 — below ukulele range
const MAX_FREQ = 660;  // E5 — above standard exercise range
const MIN_CLARITY = 0.93;

self.onmessage = (e: MessageEvent<{ channelData: Float32Array; sampleRate: number }>) => {
  const { channelData, sampleRate } = e.data;
  const windowSize = 2048;
  const hopSize = 512;
  const detector = PitchDetector.forFloat32Array(windowSize);
  const window = new Float32Array(windowSize);
  const midi: number[] = [];
  let lastEmitted = -1;
  let candidateMidi = -1;
  let candidateCount = 0;

  for (let i = 0; i + windowSize <= channelData.length; i += hopSize) {
    window.set(channelData.subarray(i, i + windowSize));
    const [freq, clarity] = detector.findPitch(window, sampleRate);

    if (clarity > MIN_CLARITY && freq >= MIN_FREQ && freq <= MAX_FREQ) {
      const m = freqToMidi(freq);
      if (m === candidateMidi) {
        candidateCount++;
        if (candidateCount === DEBOUNCE_FRAMES && m !== lastEmitted) {
          midi.push(m);
          lastEmitted = m;
        }
      } else {
        candidateMidi = m;
        candidateCount = 1;
      }
    } else {
      candidateMidi = -1;
      candidateCount = 0;
    }
  }

  self.postMessage({ midi });
};
