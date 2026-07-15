const trackCanvas = document.getElementById('trackCanvas');
const tctx = trackCanvas.getContext('2d');
const graphCanvas = document.getElementById('graphCanvas');
const gctx = graphCanvas.getContext('2d');

const tVal = document.getElementById('tVal');
const posVal = document.getElementById('posVal');
const velVal = document.getElementById('velVal');
const scrub = document.getElementById('scrub');
const scrubLabel = document.getElementById('scrubLabel');
const playBtn = document.getElementById('playBtn');
const runBtn = document.getElementById('runBtn');
const errorMsg = document.getElementById('errorMsg');
const controls = document.getElementById('controls');
const placeholder = document.getElementById('placeholder');

const accelInput = document.getElementById('accelInput');
const timeInput = document.getElementById('timeInput');
const dtInput = document.getElementById('dtInput');

let SIM_DATA = null;
let minPos, maxPos, maxVel, maxT;
let frame = 0;
let playing = false;
let lastTime = null;
const secondsPerFrame = 0.08; // playback speed, independent of dt

function drawTrack(i) {
  const [t, pos] = SIM_DATA[i];
  const w = trackCanvas.width, h = trackCanvas.height;
  tctx.clearRect(0, 0, w, h);

  const margin = 40;
  const trackY = h / 2;
  tctx.strokeStyle = '#262b36';
  tctx.lineWidth = 4;
  tctx.beginPath();
  tctx.moveTo(margin, trackY);
  tctx.lineTo(w - margin, trackY);
  tctx.stroke();

  const range = (maxPos - minPos) || 1;
  const x = margin + ((pos - minPos) / range) * (w - 2 * margin);

  tctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--pos-color');
  tctx.beginPath();
  tctx.arc(x, trackY, 9, 0, Math.PI * 2);
  tctx.fill();

  tVal.textContent = t.toFixed(2);
  posVal.textContent = pos.toFixed(2);
  velVal.textContent = SIM_DATA[i][2].toFixed(2);
  scrub.value = i;
  scrubLabel.textContent = `t = ${t.toFixed(2)} s`;
}

function drawGraph(i) {
  const w = graphCanvas.width, h = graphCanvas.height;
  gctx.clearRect(0, 0, w, h);

  const padL = 46, padR = 12, padT = 12, padB = 24;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  // Mapping formulas
  const xFor = t => padL + (t / (maxT || 1)) * plotW;
  const yForVel = v => padT + plotH - ((v + maxVel) / (2 * maxVel)) * plotH;
  const yForPos = p => padT + plotH - (p / (maxPos || 1)) * plotH;

  // Draw Axes
  gctx.strokeStyle = '#262b36';
  gctx.lineWidth = 1;
  gctx.beginPath();
  gctx.moveTo(padL, padT);
  gctx.lineTo(padL, padT + plotH);
  gctx.lineTo(padL + plotW, padT + plotH);
  gctx.stroke();

  // --- DRAW VELOCITY (Orange Line) ---
  gctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--vel-color');
  gctx.lineWidth = 2;
  gctx.beginPath();
  for (let k = 0; k <= i; k++) {
    const [t, , v] = SIM_DATA[k];
    const x = xFor(t), y = yForVel(v);
    if (k === 0) gctx.moveTo(x, y); else gctx.lineTo(x, y);
  }
  gctx.stroke();

  // --- DRAW POSITION (Blue Line) ---
  gctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--pos-color');
  gctx.lineWidth = 2;
  gctx.beginPath();
  for (let k = 0; k <= i; k++) {
    const [t, pos, ] = SIM_DATA[k];
    const x = xFor(t), y = yForPos(pos);
    if (k === 0) gctx.moveTo(x, y); else gctx.lineTo(x, y);
  }
  gctx.stroke();

  // Draw Active Tracking Dots
  const [t, pos, v] = SIM_DATA[i];
  
  // Velocity Dot
  gctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--vel-color');
  gctx.beginPath();
  gctx.arc(xFor(t), yForVel(v), 4, 0, Math.PI * 2);
  gctx.fill();

  // Position Dot
  gctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--pos-color');
  gctx.beginPath();
  gctx.arc(xFor(t), yForPos(pos), 4, 0, Math.PI * 2);
  gctx.fill();

  // Labels & Text
  gctx.fillStyle = '#8b93a5';
  gctx.font = '11px sans-serif';
  gctx.fillText('motion (pos: blue | vel: orange)', padL, 12);
  gctx.fillText('0', padL - 12, yForVel(0) + 4);
  gctx.fillText(maxT.toFixed(1) + 's', padL + plotW - 24, padT + plotH + 16);
}

function render(i) {
  drawTrack(i);
  drawGraph(i);
}

function step(timestamp) {
  if (!playing) { lastTime = null; return; }
  if (lastTime === null) lastTime = timestamp;
  const elapsed = (timestamp - lastTime) / 1000;
  
  if (elapsed >= secondsPerFrame) {
    if (frame < SIM_DATA.length - 1) {
      frame++;
      render(frame);
    } else {
      // Halt at the last frame rather than wrapping around
      playing = false;
      playBtn.textContent = 'Play';
    }
    lastTime = timestamp;
  }
  requestAnimationFrame(step);
}

function runSimulation() {
  errorMsg.textContent = '';

  const acceleration = parseFloat(accelInput.value);
  const total_time = parseFloat(timeInput.value);
  const dt = parseFloat(dtInput.value);

  if (Number.isNaN(acceleration) || Number.isNaN(total_time) || Number.isNaN(dt)) {
    errorMsg.textContent = 'All fields must be valid numbers.';
    return;
  }

  let model;
  try {
    model = new Model(acceleration, total_time, dt);
    model.run_simulation();
  } catch (e) {
    errorMsg.textContent = e.message;
    return;
  }

  SIM_DATA = model.to_sim_data();

  const positions = SIM_DATA.map(s => s[1]);
  const velocities = SIM_DATA.map(s => s[2]);
  minPos = Math.min(0, ...positions);
  maxPos = Math.max(...positions);
  maxVel = Math.max(...velocities.map(Math.abs), 1);
  maxT = SIM_DATA[SIM_DATA.length - 1][0];

  scrub.max = SIM_DATA.length - 1;
  frame = 0;
  playing = true;
  lastTime = null;

  placeholder.style.display = 'none';
  controls.style.display = 'flex';
  playBtn.textContent = 'Pause';

  render(0);
  requestAnimationFrame(step);
}

runBtn.addEventListener('click', runSimulation);

playBtn.addEventListener('click', () => {
  if (!SIM_DATA) return;
  playing = !playing;
  playBtn.textContent = playing ? 'Pause' : 'Play';
  if (playing) requestAnimationFrame(step);
});

scrub.addEventListener('input', () => {
  if (!SIM_DATA) return;
  playing = false;
  playBtn.textContent = 'Play';
  frame = parseInt(scrub.value, 10);
  render(frame);
});
