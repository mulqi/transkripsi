"use client";

import { useEffect, useRef, useState } from "react";

const BAR_COUNT = 24;
const INITIAL_NOISE_FLOOR = 0.004;
const MIN_SPEECH_THRESHOLD = 0.018;
const MAX_SPEECH_THRESHOLD = 0.06;
const EMPTY_LEVELS = Array.from({ length: BAR_COUNT }, () => 0);

export function useAudioVisualizer(
  stream: MediaStream | null,
  active: boolean,
  audioContext: AudioContext | null,
  onAudioFrame: (
    rms: number,
    speechThreshold: number,
    timestamp: number,
  ) => void,
) {
  const [levels, setLevels] = useState<number[]>(EMPTY_LEVELS);
  const onAudioFrameRef = useRef(onAudioFrame);

  useEffect(() => {
    onAudioFrameRef.current = onAudioFrame;
  }, [onAudioFrame]);

  useEffect(() => {
    if (!stream || !active || !audioContext) return;

    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 256;
    const source = audioContext.createMediaStreamSource(stream);
    source.connect(analyser);
    const frequencyData = new Uint8Array(analyser.frequencyBinCount);
    const timeDomainData = new Uint8Array(analyser.fftSize);
    let frameId = 0;
    let disposed = false;
    let noiseFloor = INITIAL_NOISE_FLOOR;

    const updateLevels = () => {
      if (disposed) return;
      analyser.getByteFrequencyData(frequencyData);
      analyser.getByteTimeDomainData(timeDomainData);
      const amplitude = Math.sqrt(
        timeDomainData.reduce((total, sample) => {
          const normalized = (sample - 128) / 128;
          return total + normalized * normalized;
        }, 0) / timeDomainData.length,
      );
      const speechThreshold = Math.min(
        MAX_SPEECH_THRESHOLD,
        Math.max(MIN_SPEECH_THRESHOLD, noiseFloor * 3.5),
      );
      if (amplitude < speechThreshold) {
        noiseFloor = noiseFloor * 0.98 + amplitude * 0.02;
      }
      onAudioFrameRef.current(amplitude, speechThreshold, performance.now());

      const nextLevels = Array.from({ length: BAR_COUNT }, (_, index) => {
        const start = Math.floor((index * frequencyData.length) / BAR_COUNT);
        const end = Math.max(
          start + 1,
          Math.floor(((index + 1) * frequencyData.length) / BAR_COUNT),
        );
        let total = 0;
        for (let sample = start; sample < end; sample += 1) {
          total += frequencyData[sample];
        }
        return Math.min(1, total / (end - start) / 180);
      });
      setLevels(nextLevels);
      frameId = window.requestAnimationFrame(updateLevels);
    };

    frameId = window.requestAnimationFrame(updateLevels);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      source.disconnect();
      analyser.disconnect();
    };
  }, [active, audioContext, stream]);

  return stream && active ? levels : EMPTY_LEVELS;
}
