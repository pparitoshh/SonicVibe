"use client";

import { useRef, useState } from "react";
import { midiToNote } from "@/lib/pitchDetection";

interface Props {
  onComplete: (detectedMidi: number[]) => void;
  defaultBpm?: number;
  defaultBeats?: number;
}

type State = "idle" | "countdown" | "recording" | "processing";

const BPM_OPTIONS = [40, 50, 60, 70, 80, 90, 100, 110, 120];
const BEATS_OPTIONS = [2, 3, 4, 6];
const COUNT_OPTIONS = [3, 5, 10];

export default function AudioRecorder({ onComplete, defaultBpm = 60, defaultBeats = 4 }: Props) {
  const [state, setState] = useState<State>("idle");
  const [detectedNotes, setDetectedNotes] = useState<string[]>([]);
  const [micError, setMicError] = useState<string | null>(null);
  const [bpm, setBpm] = useState(defaultBpm);
  const [beatsPerBar, setBeatsPerBar] = useState(defaultBeats);
  const [startCount, setStartCount] = useState(10);
  const [currentBeat, setCurrentBeat] = useState<number | null>(null);
  const [countdown, setCountdown] = useState(0);
  const [countdownPhase, setCountdownPhase] = useState<"pre" | "metro">("pre");

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const toneRef = useRef<{ stop: () => void } | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function startMetronome(bpmVal: number, beats: number) {
    const audioCtx = new AudioContext();

    function scheduleClick(time: number, accent: boolean) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.frequency.value = accent ? 1000 : 800;
      gain.gain.setValueAtTime(accent ? 0.6 : 0.35, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.06);
      osc.start(time);
      osc.stop(time + 0.06);
    }

    // Chris Wilson lookahead scheduler
    const LOOKAHEAD_MS = 25;
    const SCHEDULE_AHEAD_S = 0.1;
    const beatQueue: { beat: number; time: number }[] = [];
    let scheduleBeat = 0;
    let nextNoteTime = audioCtx.currentTime + 0.05;
    let timerId: ReturnType<typeof setTimeout>;

    function scheduler() {
      while (nextNoteTime < audioCtx.currentTime + SCHEDULE_AHEAD_S) {
        scheduleClick(nextNoteTime, scheduleBeat === 0);
        beatQueue.push({ beat: scheduleBeat, time: nextNoteTime });
        scheduleBeat = (scheduleBeat + 1) % beats;
        nextNoteTime += 60.0 / bpmVal;
      }
      timerId = setTimeout(scheduler, LOOKAHEAD_MS);
    }
    scheduler();

    // Visual sync via rAF — reads from beatQueue
    let rafId: number;
    function draw() {
      const now = audioCtx.currentTime;
      while (beatQueue.length > 0 && beatQueue[0].time <= now + 0.02) {
        setCurrentBeat(beatQueue.shift()!.beat + 1);
      }
      rafId = requestAnimationFrame(draw);
    }
    rafId = requestAnimationFrame(draw);

    return {
      stop: () => {
        clearTimeout(timerId);
        cancelAnimationFrame(rafId);
        audioCtx.close();
        setCurrentBeat(null);
      },
    };
  }

  async function startRecording() {
    setMicError(null);
    setDetectedNotes([]);
    chunksRef.current = [];

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err: any) {
      setMicError(
        err.name === "NotFoundError"
          ? "No microphone found. Connect a mic and try again."
          : "Microphone access denied. Allow mic in browser settings."
      );
      return;
    }

    // Silent countdown then metronome + recording together
    setState("countdown");
    setCountdownPhase("pre");
    await new Promise<void>((resolve) => {
      let remaining = startCount;
      setCountdown(remaining);
      countdownRef.current = setInterval(() => {
        remaining -= 1;
        setCountdown(remaining);
        if (remaining <= 0) {
          clearInterval(countdownRef.current!);
          countdownRef.current = null;
          resolve();
        }
      }, 1000);
    });

    const metro = startMetronome(bpm, beatsPerBar);
    toneRef.current = metro;

    setState("recording");
    const recorder = new MediaRecorder(stream);
    recorderRef.current = recorder;

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    recorder.onstop = async () => {
      toneRef.current?.stop();
      toneRef.current = null;

      const blob = new Blob(chunksRef.current, { type: "audio/webm" });
      const arrayBuffer = await blob.arrayBuffer();
      const audioCtx = new AudioContext();

      try {
        const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
        const channelData = audioBuffer.getChannelData(0).slice();
        const sampleRate = audioBuffer.sampleRate;

        const worker = new Worker(
          new URL("../../workers/pitchAnalyzer.worker.ts", import.meta.url)
        );

        worker.onmessage = (e: MessageEvent<{ midi: number[] }>) => {
          const { midi } = e.data;
          setDetectedNotes(midi.map(midiToNote));
          onComplete(midi);
          worker.terminate();
          setState("idle");
        };

        worker.onerror = (err) => {
          console.error("Worker error:", err);
          onComplete([]);
          worker.terminate();
          setState("idle");
        };

        worker.postMessage({ channelData, sampleRate }, [channelData.buffer]);
      } catch (err) {
        console.error("Audio decode failed:", err);
        onComplete([]);
        setState("idle");
      } finally {
        audioCtx.close();
      }
    };

    recorder.start();
  }

  function stopRecording() {
    setState("processing");
    recorderRef.current?.stream.getTracks().forEach((t) => t.stop());
    recorderRef.current?.stop();
    recorderRef.current = null;
  }

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
      {/* Single row: controls + action always together */}
      {state !== "processing" && (
        <div className="flex items-center gap-4 mb-4 flex-wrap">
          <div className="flex items-center gap-2">
            <label className="text-xs text-gray-500">BPM</label>
            <select
              value={bpm}
              disabled={state !== "idle"}
              onChange={(e) => setBpm(Number(e.target.value))}
              className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-white disabled:opacity-40"
            >
              {BPM_OPTIONS.map((b) => (<option key={b} value={b}>{b}</option>))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-gray-500">Beats/bar</label>
            <select
              value={beatsPerBar}
              disabled={state !== "idle"}
              onChange={(e) => setBeatsPerBar(Number(e.target.value))}
              className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-white disabled:opacity-40"
            >
              {BEATS_OPTIONS.map((b) => (<option key={b} value={b}>{b}</option>))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-gray-500">Start in</label>
            <select
              value={startCount}
              disabled={state !== "idle"}
              onChange={(e) => setStartCount(Number(e.target.value))}
              className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-white disabled:opacity-40"
            >
              {COUNT_OPTIONS.map((s) => (<option key={s} value={s}>{s}s</option>))}
            </select>
          </div>

          {/* Action inline with controls */}
          {state === "idle" && (
            <button
              onClick={startRecording}
              className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-500 rounded-full text-sm font-semibold transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-white" />
              Record
            </button>
          )}

          {state === "countdown" && countdownPhase === "pre" && (
            <div className="flex items-center gap-3">
              <span className="text-2xl font-bold tabular-nums w-8 text-center text-yellow-400">{countdown}</span>
              <span className="text-xs text-gray-400">Get ready…</span>
            </div>
          )}

        </div>
      )}

      <div className="flex items-center gap-4">
        {state === "recording" && (
          <>
            <button
              onClick={stopRecording}
              className="flex items-center gap-2 px-5 py-2.5 bg-gray-700 hover:bg-gray-600 rounded-full text-sm font-semibold transition-colors"
            >
              <span className="w-2 h-2 bg-white" />
              Stop
            </button>

            {/* Beat indicator */}
            <div className="flex items-center gap-1.5">
              {Array.from({ length: beatsPerBar }).map((_, i) => (
                <span
                  key={i}
                  className={`w-4 h-4 rounded-full transition-all duration-100 ease-out ${
                    currentBeat === i + 1
                      ? i === 0
                        ? "bg-violet-400 scale-150 shadow-lg shadow-violet-500/50"
                        : "bg-cyan-400 scale-125 shadow-md shadow-cyan-500/40"
                      : "bg-gray-700 scale-100"
                  }`}
                />
              ))}
            </div>

            <span className="flex items-center gap-1.5 text-sm text-red-400">
              <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
              Recording
            </span>
          </>
        )}

        {state === "processing" && (
          <span className="text-sm text-gray-400 animate-pulse">Analyzing audio...</span>
        )}
      </div>

      {micError && <p className="text-sm text-red-400 mt-3">{micError}</p>}

      {state === "idle" && !micError && detectedNotes.length === 0 && (
        <p className="text-sm text-gray-500 mt-3">
          Set BPM and beats, press Record, play along, then Stop.
        </p>
      )}

      {detectedNotes.length > 0 && (
        <div className="mt-3">
          <p className="text-xs text-gray-500 mb-1.5">Detected notes</p>
          <div className="flex flex-wrap gap-1.5">
            {detectedNotes.map((note, i) => (
              <span key={i} className="px-2 py-0.5 bg-gray-800 rounded text-xs font-mono text-cyan-300">
                {note}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
