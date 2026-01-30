const STORE_KEY = "josh_ctf_v3";

async function sha256Hex(str){
  const data = new TextEncoder().encode(str);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash)).map(b=>b.toString(16).padStart(2,'0')).join('');
}

function loadState(){
  const raw = localStorage.getItem(STORE_KEY);
  if(!raw) return { solved:{}, hints:{}, screenshots:{}, points:0, log:[] };
  try { return JSON.parse(raw); } catch { return { solved:{}, hints:{}, screenshots:{}, points:0, log:[] }; }
}
function saveState(state){ localStorage.setItem(STORE_KEY, JSON.stringify(state)); }

function addLog(state, msg){
  state.log.unshift({ts:new Date().toISOString(), msg});
  state.log = state.log.slice(0,50);
}

function computePoints(cfg, state){
  let total = 0;
  for(const cid of Object.keys(cfg.points)){
    if(state.solved[cid]) total += cfg.points[cid];
  }
  for(const [cid, used] of Object.entries(state.hints || {})){
    const hs = cfg.hints[cid] || [];
    for(const idx of Object.keys(used)){
      const i = parseInt(idx,10);
      if(hs[i]) total -= hs[i].cost;
    }
  }
  return Math.max(0,total);
}

async function submitFlag(cfg, cid, flag){
  const state = loadState();
  const expectedHash = cfg.hashes[cid];
  const got = await sha256Hex(flag.trim());
  if(got !== expectedHash) return {ok:false, msg:"Nope — that flag hash doesn't match."};
  if(!state.solved[cid]){
    state.solved[cid] = true;
    addLog(state, `Solved ${cid}`);
  } else addLog(state, `Re-submitted ${cid}`);
  state.points = computePoints(cfg, state);
  saveState(state);
  return {ok:true, msg:"✅ Flag accepted (stored locally)."};
}

function useHint(cfg, cid, idx){
  const state = loadState();
  state.hints = state.hints || {};
  state.hints[cid] = state.hints[cid] || {};
  if(state.hints[cid][idx]) return {ok:false, msg:"Hint already used for this session."};
  state.hints[cid][idx] = true;
  addLog(state, `Used hint ${cid}#${parseInt(idx)+1} (-${cfg.hints[cid][idx].cost})`);
  state.points = computePoints(cfg, state);
  saveState(state);
  return {ok:true, msg:cfg.hints[cid][idx].text, cost:cfg.hints[cid][idx].cost};
}

function resetSession(){ localStorage.removeItem(STORE_KEY); }

async function fileToJpegDataUrl(file, maxW=1280, quality=0.78){
  const buf = await file.arrayBuffer();
  const blob = new Blob([buf], {type: file.type || "application/octet-stream"});
  const img = await new Promise((res, rej)=>{
    const i = new Image();
    i.onload=()=>res(i);
    i.onerror=rej;
    i.src = URL.createObjectURL(blob);
  });
  const scale = Math.min(1, maxW / img.width);
  const w = Math.round(img.width * scale);
  const h = Math.round(img.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", quality);
}

async function saveScreenshot(cid, file){
  const state = loadState();
  state.screenshots = state.screenshots || {};
  const dataUrl = await fileToJpegDataUrl(file);
  state.screenshots[cid] = {
    ts: new Date().toISOString(),
    name: file.name || "screenshot.jpg",
    type: "image/jpeg",
    dataUrl
  };
  addLog(state, `Saved screenshot for ${cid}`);
  saveState(state);
  return true;
}

function getScreenshotMeta(cid){
  const state = loadState();
  const s = (state.screenshots||{})[cid];
  if(!s) return null;
  return {ts:s.ts, name:s.name, type:s.type, size:(s.dataUrl||"").length};
}

function initScreenshotUI(cid, inputId="shot", msgId="shotmsg"){
  const input = document.getElementById(inputId);
  const msg = document.getElementById(msgId);
  if(!input) return;
  const meta = getScreenshotMeta(cid);
  if(msg && meta) msg.textContent = `Saved: ${meta.name} (${meta.ts})`;
  input.addEventListener("change", async ()=>{
    if(!input.files || !input.files[0]) return;
    try{
      await saveScreenshot(cid, input.files[0]);
      const m = getScreenshotMeta(cid);
      if(msg && m) msg.textContent = `Saved: ${m.name} (${m.ts})`;
    }catch(e){
      if(msg) msg.textContent = "Screenshot save failed.";
    }
  });
}

window.JoshCTF = { loadState, saveState, submitFlag, useHint, resetSession, computePoints, saveScreenshot, getScreenshotMeta, initScreenshotUI };