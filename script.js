if ('speechSynthesis' in window) {
  window.speechSynthesis.getVoices(); // preload voices
}
/* ===================== S.H.I.N.O.B.I HUD SCRIPT ===================== */

/* ---------- BOOT SEQUENCE ---------- */
const BOOT_LINES = [
  {txt: "[ BOOT ] S.H.I.N.O.B.I OS v1.0", style: "tactical"},
  {txt: "[ SECURE ] Initializing Secure Protocols", style: "anbu"},
  {txt: "[ NET ] Connecting to Global Ninja Streams", style: "elegant"},
  {txt: "[ FIREWALL ] Firewall: ACTIVE", style: "anbu"},
  {txt: "[ SENSORS ] Chakra monitor grid: STANDBY", style: "tactical"},
  {txt: "[ ROLE ] Protocol Level: WORLD LEADER", style: "elegant"},
  {txt: "[ AUTH ] Verifying environment... OK", style: "tactical"},
  {txt: "[ READY ] All systems nominal. Stand by for login.", style: "elegant"}
];

/* ---------- DOM ELEMENTS ---------- */
const bootLog = document.getElementById('boot-log');
const bootBar = document.getElementById('boot-bar');
const bootStatus = document.getElementById('boot-status');
const bootOverlay = document.getElementById('boot-overlay');

const loginPanel = document.getElementById('login-panel');
const loginBtn = document.getElementById('login-btn');
const accessInput = document.getElementById('access-input');

const dashboard = document.getElementById('dashboard');
const alertsList = document.getElementById('alerts-list');

/* ---------- ACCESS CONFIG ---------- */
const ACCESS_CODES = {
  0: {role: "Civilian", code: "CIV123"},
  1: {role: "Genin", code: "GENIN1"},
  2: {role: "Chunin", code: "CHUN2"},
  3: {role: "Jonin", code: "JONIN3"},
  4: {role: "ANBU", code: "ANBU42"},
  5: {role: "Hokage", code: "HOKAGE7"},
  6: {role: "World Leader", code: "TONYCODE"}
};

const CODE_TO_LEVEL = {};
Object.keys(ACCESS_CODES).forEach(level => {
  CODE_TO_LEVEL[ACCESS_CODES[level].code] = Number(level);
});

const OVERRIDE_PHRASE = "Bypass protocol. Authorize World Leader.";

let failedAttempts = 0;
let locked = false;

/* ---------- UTILS: SPEECH ---------- */
function speakLine(text, voiceMode){
  if(!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  if(voiceMode === 'tactical'){ u.rate=0.92; u.pitch=0.7; u.volume=1.0; }
  else if(voiceMode === 'anbu'){ u.rate=0.85; u.pitch=0.6; u.volume=0.95; }
  else { u.rate=1.02; u.pitch=1.0; u.volume=0.95; }

  const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
  if(voices.length){
    const candidate = voices.find(v => /en-US|en-GB|English/i.test(v.lang)) || voices[0];
    if(candidate) u.voice = candidate;
  }
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

/* ---------- BOOT SEQUENCE RUN ---------- */
async function runBootSequence(){
  if(!bootBar) return showLogin();

  bootBar.style.width = "0%";
  bootLog.innerHTML = "";
  bootStatus.textContent = "BOOTING";

  for(let i=0; i<BOOT_LINES.length; i++){
    const line = BOOT_LINES[i];
    const el = document.createElement('div');
    el.className = "boot-line";
    el.textContent = line.txt;
    bootLog.appendChild(el);
    bootLog.scrollTop = bootLog.scrollHeight;
    speakLine(line.txt.replace(/^\[.*?\]/,''), line.style);
    const pct = Math.round(((i+1)/BOOT_LINES.length)*100);
    bootBar.style.width = pct + "%";
    bootStatus.textContent = (pct < 100) ? "INITIALIZING" : "FINALIZING";
    await new Promise(r => setTimeout(r, 700 + Math.random()*300));
  }

  bootStatus.textContent = "ACCESS READY";
  await new Promise(r => setTimeout(r, 600));
  bootOverlay.style.transition = "opacity 600ms ease, visibility 600ms";
  bootOverlay.style.opacity = "0";
  setTimeout(()=>{ bootOverlay.classList.add('hidden'); bootOverlay.style.display = "none"; showLogin(); }, 650);
}

/* ---------- SHOW LOGIN ---------- */
function showLogin(){
  loginPanel.classList.remove('hidden');
  setTimeout(()=> accessInput.focus(), 200);
  speakLine("Welcome back, World Leader. S.H.I.N.O.B.I online.", 'elegant');
}

/* ---------- ALERT / UI HELPERS ---------- */
function flashAlert(text, type="warn"){
  const li = document.createElement('li');
  li.textContent = text;
  li.className = type;
  alertsList.prepend(li);
  setTimeout(()=> {
    li.style.transition = "opacity 900ms, transform 900ms";
    li.style.opacity = "0";
    li.style.transform = "translateX(12px)";
  }, 7000);
  setTimeout(()=> { try{ li.remove(); } catch(e){} }, 8000);
}

/* ---------- LOGIN HANDLER ---------- */
async function handleLoginInput(inputRaw){
  if(locked){
    speakLine("System tracing in progress. Standby.", 'anbu');
    flashAlert("SYSTEM TRACE ACTIVE — WAIT", "warn");
    return;
  }

  const val = inputRaw.trim();

  if(val === OVERRIDE_PHRASE){
    grantAccess(6);
    speakLine("Override accepted. World Leader privileges granted.", 'elegant');
    return;
  }

  if(CODE_TO_LEVEL[val] !== undefined){
    const level = CODE_TO_LEVEL[val];
    grantAccess(level);
    failedAttempts = 0;
    return;
  }

  failedAttempts++;
  speakLine("Access denied. Please stop guessing your way into greatness.", 'elegant');
  flashAlert("ACCESS DENIED — INVALID CREDENTIALS", "crit");

  if(failedAttempts >= 2) runANBUTrace();
}

/* ---------- GRANT ACCESS ---------- */
function grantAccess(level){
  const info = ACCESS_CODES[level] || {role: "Unknown", code:"----"};
  if(level>=5){ speakLine(`Access level ${level} verified. Welcome, ${info.role}.`, 'elegant'); }
  else if(level>=3){ speakLine(`Access level ${level} accepted. Proceed with caution, ${info.role}.`, 'tactical'); }
  else { speakLine(`Access level ${level} granted. Hello, ${info.role}.`, 'elegant'); }

  loginPanel.classList.add('hidden');
  dashboard.classList.remove('hidden');

  const rightEl = document.querySelector('#hud-header .right');
  if(rightEl){ rightEl.innerHTML = `USER: <strong>${info.role.toUpperCase()}</strong>`; }

  flashAlert(`LOGIN: ${info.role} (L${level})`, "ok");
}

/* ---------- ANBU TRACE ---------- */
async function runANBUTrace(){
  locked = true;
  speakLine("ANBU trace protocol initiated. Locating source. Stand by.", 'anbu');
  flashAlert("ANBU TRACE: INITIATED", "warn");

  const traceLines = [
    "TRACE: pinging nearby nodes...",
    "TRACE: triangulating access vector...",
    "TRACE: analyzing network signature...",
    "TRACE: security elevation... ANBU SEAL ACTIVATED"
  ];
  for(let i=0;i<traceLines.length;i++){
    const li = document.createElement('li');
    li.textContent = traceLines[i];
    li.className = "warn";
    alertsList.prepend(li);
    await new Promise(r=>setTimeout(r,650));
  }

  accessInput.disabled=true;
  accessInput.placeholder="TRACE ACTIVE — WAIT...";
  loginBtn.disabled=true;

  for(let t=8;t>=1;t--){
    const ct=document.createElement('li');
    ct.textContent=`ANBU TRACE LOCK: ${t}s`;
    ct.className="warn";
    alertsList.prepend(ct);
    await new Promise(r=>setTimeout(r,1000));
  }

 accessInput.disabled=false;
accessInput.placeholder="Enter Access Code";
loginBtn.disabled=false;
failedAttempts=0;
locked=false;
speakLine("ANBU trace complete. Continue authentication.", 'anbu');
flashAlert("ANBU TRACE: COMPLETE", "ok");
}
	/* ---------- UI EVENT WIRING ---------- */
loginBtn.addEventListener('click', ()=> handleLoginInput(accessInput.value));
accessInput.addEventListener('keydown', function(e){
  if(e.key === 'Enter') handleLoginInput(accessInput.value);
});

/* ---------- OPTIONAL: HUD BUTTONS ---------- */
const hudButtons = document.querySelectorAll('.hud-btn');
hudButtons.forEach(btn=>{
  btn.addEventListener('click', ()=>{
    const target = btn.dataset.target; // e.g., "characters", "map", "chakra"
    showPanel(target);
    // play click sound
    const audio = new Audio('click.mp3'); // make sure you have a click.mp3 in your project folder
    audio.play();
  });
});

function showPanel(panelId){
  const panels = document.querySelectorAll('.panel');
  panels.forEach(p=> p.style.display='none');
  const targetPanel = document.getElementById(panelId);
  if(targetPanel) targetPanel.style.display='block';
}
// Close panel when X is clicked
const closeButtons = document.querySelectorAll('.close-btn');
closeButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const panel = btn.closest('.panel');
    if(panel) panel.style.display = 'none';
  });
});

/* ---------- BOOT RUN ON LOAD ---------- */
window.addEventListener('load', () => {
  runBootSequence().catch(e => {
    console.error(e);
    if (bootOverlay) { bootOverlay.classList.add('hidden'); }
    showLogin();
  });
});