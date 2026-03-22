import { createAudioMonitor } from './modules/audio.js';
import { createGridRenderer } from './modules/grid.js';
import { createEventLog } from './modules/events.js';

// Small configuration object so new sensor modules can reuse the same pattern later.
const SENSOR_CONFIG = {
  audioThreshold: 0.35,
  futureModules: ['vibration', 'heart-rate', 'fall-detection', 'temperature'],
};

const scanToggle = document.querySelector('#scan-toggle-input');
const scanStateText = document.querySelector('#scan-state-text');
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
let isMonitoring = false;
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

function setScanAppearance(isOn) {
  scanStateText.textContent = isOn ? 'ON' : 'OFF';
  permissionBadge.textContent = isOn ? 'Microphone Live' : 'Scan Offline';
  permissionBadge.classList.toggle('muted', !isOn);
  permissionBadge.classList.toggle('live', isOn);
}

function updateDashboard(level, peak, isOffline = false) {
  const signalPercent = Math.round(level * 100);
  const crossedThreshold = !isOffline && peak >= SENSOR_CONFIG.audioThreshold;

  signalReadout.textContent = `${signalPercent}%`;
  signalStrengthValue.textContent = `${signalPercent}%`;
  meterFill.style.width = `${signalPercent}%`;

  if (isOffline) {
    detectionReadout.textContent = 'Idle';
    activityLevelValue.textContent = 'Calm';
    environmentValue.textContent = 'Silent Room';
    detectionStateValue.textContent = 'Standby';
  } else {
    detectionReadout.textContent = crossedThreshold ? 'Triggered' : 'Idle';
    activityLevelValue.textContent = describeActivity(level);
    environmentValue.textContent = describeEnvironment(level);
    detectionStateValue.textContent = crossedThreshold ? 'Alert' : 'Monitoring';
  }

  gridRenderer.drawGrid(level, peak);

  const now = performance.now();
  // Rate-limit detections so the log stays readable while scan mode is active.
  if (isMonitoring && crossedThreshold && now - lastDetectionAt > 1200) {
    lastDetectionAt = now;
    eventLog.add('Audio threshold crossed', signalPercent);
  }
}

function stopMonitoring({ syncToggle = false } = {}) {
  isMonitoring = false;
  lastDetectionAt = 0;

  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }

  audioMonitor.stop();
  updateDashboard(0, 0, true);
  setScanAppearance(false);

  if (syncToggle) {
    scanToggle.checked = false;
  }
}

function tick() {
  if (!isMonitoring) return;

  const { level, peak } = audioMonitor.readLevel();
  updateDashboard(level, peak);
  animationFrameId = requestAnimationFrame(tick);
}

async function startMonitoring() {
  if (isMonitoring) return;

  try {
    await audioMonitor.start();
    isMonitoring = true;
    lastDetectionAt = 0;
    setScanAppearance(true);
    detectionStateValue.textContent = 'Monitoring';
    tick();
  } catch (error) {
    console.error('Microphone access was denied or unavailable.', error);
    stopMonitoring({ syncToggle: true });
    permissionBadge.textContent = 'Access Denied';
    detectionStateValue.textContent = 'Unavailable';
    detectionReadout.textContent = 'Offline';
  }
}

async function handleScanToggle() {
  if (scanToggle.checked) {
    await startMonitoring();
    return;
  }

  stopMonitoring();
}

scanToggle.addEventListener('change', handleScanToggle);
clearLogButton.addEventListener('click', () => eventLog.clear());

window.addEventListener('beforeunload', () => {
  stopMonitoring();
});

// Draw an initial idle state before the microphone is enabled.
setScanAppearance(false);
updateDashboard(0, 0, true);
