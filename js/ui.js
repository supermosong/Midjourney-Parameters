// ─── STATE ─────────────────────────────────────────────────────────────────
let selStyle='Realistic Photography',selAR='16:9',selModel='Midjourney';
let selVer='--v 7',selQ='1',selSp='',stylizeV=750,chaosV=0,weirdV=0;
let currentCat='All';
let _results=[];
let enhMode=true; // true=enhance+keywords, false=params only (one prompt per line, no keyword injection)

// ─── INIT ───────────────────────────────────────────────────────────────────
function init(){
  // Style pills
  const sg=document.getElementById('styleGrid');
  Object.entries(STYLES).forEach(([k,v])=>{
    const d=document.createElement('div');
    d.className='pill'+(k===selStyle?' on':'');
    d.textContent=v.e+' '+v.l;
    d.onclick=()=>{selStyle=k;sg.querySelectorAll('.pill').forEach(p=>p.classList.remove('on'));d.classList.add('on')};
    sg.appendChild(d);
  });

  // AR
  const ag=document.getElementById('arGrid');
  AR_OPTS.forEach(o=>{
    const d=document.createElement('div');
    d.className='ar-btn'+(o.ar===selAR?' on':'');
    d.innerHTML=`<div class="ar-box" style="width:${o.w}px;height:${o.h}px"></div><div class="ar-lbl">${o.ar}</div>`;
    d.onclick=()=>{selAR=o.ar;ag.querySelectorAll('.ar-btn').forEach(b=>b.classList.remove('on'));d.classList.add('on')};
    ag.appendChild(d);
  });

  // Version
  document.querySelectorAll('.vbtn').forEach(b=>{
    b.onclick=()=>{selVer=b.dataset.ver;document.querySelectorAll('.vbtn').forEach(x=>x.classList.remove('on'));b.classList.add('on')};
  });

  // Quality
  document.querySelectorAll('.qbtn').forEach(b=>{
    b.onclick=()=>{selQ=b.dataset.q;document.getElementById('qval').textContent=b.dataset.q;
      document.querySelectorAll('.qbtn').forEach(x=>x.classList.remove('on'));b.classList.add('on')};
  });

  // Speed
  document.querySelectorAll('[data-sp]').forEach(b=>{
    b.onclick=()=>{selSp=b.dataset.sp;document.querySelectorAll('[data-sp]').forEach(x=>x.classList.remove('on'));b.classList.add('on')};
  });

  // Sliders
  document.getElementById('stylize').addEventListener('input',function(){stylizeV=+this.value;document.getElementById('sval').textContent=stylizeV});
  document.getElementById('chaos').addEventListener('input',function(){chaosV=+this.value;document.getElementById('cval').textContent=chaosV});
  document.getElementById('weird').addEventListener('input',function(){weirdV=+this.value;document.getElementById('wval').textContent=weirdV});

  // Char count + prompt count
  document.getElementById('inp').addEventListener('input',function(){
    const splitter=enhMode?/\n\s*\n/:/\n/;
    const count=this.value.split(splitter).map(p=>p.trim()).filter(Boolean).length;
    document.getElementById('cc').textContent=this.value.length+' chars · '+count+' prompt'+(count!==1?'s':'');
  });

  // Reference
  buildRef();

  // Theme
  initTheme();
}

// ─── REFERENCE ─────────────────────────────────────────────────────────────
function buildRef(){
  const cats=['All',...new Set(PARAMS.map(p=>p.cat))];
  const cr=document.getElementById('catRow');
  cats.forEach(c=>{
    const b=document.createElement('button');
    b.className='cat-btn'+(c==='All'?' on':'');b.textContent=c;
    b.onclick=()=>{currentCat=c;cr.querySelectorAll('.cat-btn').forEach(x=>x.classList.remove('on'));b.classList.add('on');renderCards()};
    cr.appendChild(b);
  });
  renderCards();
}

function renderCards(){
  const pc=document.getElementById('paramCards');
  const filtered=currentCat==='All'?PARAMS:PARAMS.filter(p=>p.cat===currentCat);
  pc.innerHTML=filtered.map(p=>{
    const col=CAT_COLORS[p.cat]||'var(--acc)';
    return `<div class="pc">
      <div class="pc-top">
        <div>
          <div class="pc-name">${p.name}${p.alias?` <span style="font-size:.7rem;color:var(--mut);font-weight:600">${p.alias}</span>`:''}</div>
        </div>
        <div class="pc-cat" style="color:${col};background:${col}18">${p.cat}</div>
      </div>
      <div class="pc-desc">${p.desc}</div>
      <div class="pc-meta">
        <div class="pc-row"><span class="pc-key">Values</span><span class="pc-val">${p.vals}</span></div>
        <div class="pc-row"><span class="pc-key">Example</span><span class="pc-ex">${p.ex}</span></div>
      </div>
      ${p.tip?`<div class="pc-tip">💡 ${p.tip}</div>`:''}
    </div>`;
  }).join('');
}

// ─── MODE ───────────────────────────────────────────────────────────────────
function setMode(v){
  enhMode=v;
  document.getElementById('modeEnhance').classList.toggle('on',v);
  document.getElementById('modeParams').classList.toggle('on',!v);
  document.getElementById('styleCard').style.display=v?'':'none';
  const inp=document.getElementById('inp');
  if(v){
    document.getElementById('inpLbl').textContent='📝 Your Prompt(s) — separate multiple prompts with a blank line';
    inp.placeholder='a samurai standing in the rain at night\n\na girl reading under cherry blossom tree\n\nfuturistic city at dusk';
  } else {
    document.getElementById('inpLbl').textContent='📝 Your Prompts — one per line, no blank lines needed';
    inp.placeholder='Farmer planting seeds close up macro shot, detailed hands and soil texture\nFarmer harvesting oranges in citrus orchard, sunny Mediterranean countryside\nFarmer and child working together in garden, family farming tradition';
  }
  document.getElementById('ebtn').textContent=v?'✦ Enhance Prompt':'⚡ Add Parameters';
  inp.dispatchEvent(new Event('input'));
}

// ─── SETTINGS / THEME ────────────────────────────────────────────────────────
function setTheme(mode){
  document.documentElement.setAttribute('data-theme',mode);
  try{localStorage.setItem('theme',mode)}catch(e){}
  const t=document.getElementById('themeToggle');
  if(t)t.checked=(mode==='dark');
}
function initTheme(){
  let saved;try{saved=localStorage.getItem('theme')}catch(e){}
  if(!saved)saved=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
  setTheme(saved);
}
function openSettings(){
  document.getElementById('settingsOverlay').classList.add('show');
  document.getElementById('settingsPanel').classList.add('show');
}
function closeSettings(){
  document.getElementById('settingsOverlay').classList.remove('show');
  document.getElementById('settingsPanel').classList.remove('show');
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSettings()});

// ─── TABS ───────────────────────────────────────────────────────────────────
function switchTab(which,btn){
  document.querySelectorAll('.tab').forEach(t=>t.classList.remove('on'));
  btn.classList.add('on');
  document.getElementById('buildPage').style.display=which==='build'?'':'none';
  document.getElementById('refPage').classList.toggle('show',which==='ref');
}

// ─── UTILS ─────────────────────────────────────────────────────────────────
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function pickN(a,n){return[...a].sort(()=>Math.random()-.5).slice(0,Math.min(n,a.length))}
function fmt(prompt,params){return params?`"${prompt}" ${params}`:`"${prompt}"`}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}

// ─── COPY HELPERS ──────────────────────────────────────────────────────────
function flashBtn(id,msg){
  const b=document.getElementById(id);if(!b)return;
  const o=b.textContent;b.textContent=msg;b.classList.add('ok');
  setTimeout(()=>{b.textContent=o;b.classList.remove('ok')},2000);
}

function showCopyModal(text){
  const ov=document.createElement('div');
  ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.72);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box';
  const box=document.createElement('div');
  box.style.cssText='background:var(--surf);color:var(--txt);border-radius:14px;padding:20px;width:100%;max-width:640px;max-height:82vh;overflow-y:auto;box-shadow:0 8px 40px rgba(0,0,0,.4)';
  const lbl=document.createElement('div');
  lbl.style.cssText='font-weight:800;font-size:.9rem;margin-bottom:10px;color:var(--txt)';
  lbl.textContent='Clipboard blocked — select all & copy manually (Ctrl+A → Ctrl+C):';
  const ta=document.createElement('textarea');
  ta.readOnly=true;ta.value=text;
  ta.style.cssText='width:100%;min-height:180px;max-height:50vh;font-family:monospace;font-size:.78rem;line-height:1.6;border:1.5px solid var(--brd);background:var(--bg);color:var(--txt);border-radius:9px;padding:10px;resize:vertical;box-sizing:border-box;outline:none';
  const cl=document.createElement('button');
  cl.textContent='✕ Close';
  cl.style.cssText='margin-top:12px;padding:8px 22px;background:#6c47ff;color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:700;font-size:.85rem';
  cl.onclick=()=>ov.remove();
  box.append(lbl,ta,cl);ov.append(box);
  ov.onclick=(e)=>{if(e.target===ov)ov.remove()};
  document.body.appendChild(ov);
  setTimeout(()=>{ta.focus();ta.select();},80);
}

function doCopy(text,flashIds,flashMsg){
  // Try modern async API first
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(()=>{
      flashIds.forEach(id=>flashBtn(id,flashMsg));
    }).catch(()=>{
      // Async API rejected — try legacy execCommand
      if(!legacyCopy(text)) showCopyModal(text);
      else flashIds.forEach(id=>flashBtn(id,flashMsg));
    });
    return;
  }
  // No clipboard API at all
  if(!legacyCopy(text)) showCopyModal(text);
  else flashIds.forEach(id=>flashBtn(id,flashMsg));
}

function legacyCopy(text){
  try{
    const el=document.createElement('textarea');
    el.value=text;el.style.cssText='position:fixed;left:-9999px;top:-9999px;opacity:0';
    document.body.appendChild(el);el.focus();el.select();
    const ok=document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  }catch(e){return false;}
}

function copyOne(i,btnId){doCopy(_results[i]?.full||'',[btnId],'✓ Copied!')}
function copyAll(btnId){doCopy(_results.map(r=>r.full).join('\n'),['call','stickyAll'],'✓ All Copied!')}

init();
