// This module handles browser audio input and converts it into simple data
// that the rest of the app can understand.
export function createAudioMonitor({ fftSize = 1024 } = {}) {
  let audioContext;
  let analyser;
  let dataArray;
  let stream;

  async function start() {
    // Reuse-safe startup makes the scan switch easier to turn on and off.
    if (stream) {
      stop();
    }

    // Ask the browser for microphone permission.
    stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });

    audioContext = new AudioContext();
    analyser = audioContext.createAnalyser();
    analyser.fftSize = fftSize;

    const source = audioContext.createMediaStreamSource(stream);
    source.connect(analyser);

    dataArray = new Uint8Array(analyser.frequencyBinCount);
  }

  function readLevel() {
    if (!analyser || !dataArray) {
      return { level: 0, peak: 0 };
    }

    analyser.getByteFrequencyData(dataArray);

    let total = 0;
    let peak = 0;

    // We average the FFT values to build a simple signal level.
    for (const value of dataArray) {
      total += value;
      if (value > peak) peak = value;
    }

    const average = total / dataArray.length;

    return {
      level: average / 255,
      peak: peak / 255,
    };
  }

  function stop() {
    stream?.getTracks().forEach((track) => track.stop());
    stream = null;
    analyser = null;
    dataArray = null;

    if (audioContext && audioContext.state !== 'closed') {
      audioContext.close();
    }
    audioContext = null;
  }

  return {
    start,
    readLevel,
    stop,
  };
}
