import { createAudioMonitor } from './modules/audio.js';
import { createGridRenderer } from './modules/grid.js';
import { createEventLog } from './modules/events.js';

// Small configuration object so new sensor modules can reuse the same pattern later.
const SENSOR_CONFIG = {
  audioThreshold: 0.35,
  futureModules: ['vibration', 'heart-rate', 'fall-detection', 'temperature'],
};

const startButton = document.querySelector('#start-button');
const clearLogButton = document.querySelector('#clear-log-button');
const permissionBadge = document.querySelector('#permission-badge');
const signalReadout = document.querySelector('#signal-readout');
const detectionReadout = document.querySelector('#detection-readout');
const environmentValue = document.querySelector('#environment-value');
const signalStrengthValue = document.querySelector('#signal-strength-value');
const activityLevelValue = document.querySelector('#activity-level-value');
const detectionStateValue = document.querySelector('#detection-state-value');
const thresholdValue = document.querySelector('#threshold-value');
const meterFill = document.querySelector('#meter-fill');
const eventLogElement = document.querySelector('#event-log');
const canvas = document.querySelector('#grid-canvas');

const audioMonitor = createAudioMonitor();
const gridRenderer = createGridRenderer(canvas);
const eventLog = createEventLog(eventLogElement);

let animationFrameId = null;
let isArmed = false;
let lastDetectionAt = 0;

thresholdValue.textContent = `${Math.round(SENSOR_CONFIG.audioThreshold * 100)}%`;
console.info('Future sensor slots:', SENSOR_CONFIG.futureModules.join(', '));

function describeActivity(level) {
  if (level > 0.65) return 'Surge';
  if (level > 0.35) return 'Elevated';
  if (level > 0.14) return 'Active';
  return 'Calm';
}

function describeEnvironment(level) {
  if (level > 0.6) return 'Crowded Zone';
  if (level > 0.28) return 'Occupied Space';
  if (level > 0.1) return 'Soft Motion';
  return 'Silent Room';
}

function updateDashboard(level, peak) {
  const signalPercent = Math.round(level * 100);
  const crossedThreshold = peak >= SENSOR_CONFIG.audioThreshold;

  signalReadout.textContent = `${signalPercent}%`;
  detectionReadout.textContent = crossedThreshold ? 'Triggered' : 'Idle';
  signalStrengthValue.textContent = `${signalPercent}%`;
  activityLevelValue.textContent = describeActivity(level);
  environmentValue.textContent = describeEnvironment(level);
  detectionStateValue.textContent = crossedThreshold ? 'Alert' : 'Standby';
  meterFill.style.width = `${signalPercent}%`;

  gridRenderer.drawGrid(level, peak);

  const now = performance.now();
  // Rate-limit detections so the log stays readable.
  if (crossedThreshold && now - lastDetectionAt > 1200) {
    lastDetectionAt = now;
    eventLog.add('Audio threshold crossed', signalPercent);
  }
}

function tick() {
  const { level, peak } = audioMonitor.readLevel();
  updateDashboard(level, peak);
  animationFrameId = requestAnimationFrame(tick);
}

async function startMonitoring() {
  if (isArmed) return;

  try {
    await audioMonitor.start();
    isArmed = true;
    permissionBadge.textContent = 'Microphone Live';
    permissionBadge.classList.remove('muted');
    permissionBadge.classList.add('live');
    startButton.textContent = 'Monitoring Active';
    startButton.disabled = true;
    tick();
  } catch (error) {
    console.error('Microphone access was denied or unavailable.', error);
    permissionBadge.textContent = 'Access Denied';
    detectionStateValue.textContent = 'Unavailable';
    detectionReadout.textContent = 'Offline';
  }
}

startButton.addEventListener('click', startMonitoring);
clearLogButton.addEventListener('click', () => eventLog.clear());

window.addEventListener('beforeunload', () => {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
  }
  audioMonitor.stop();
});

// Draw an initial idle state before the microphone is enabled.
updateDashboard(0, 0);
