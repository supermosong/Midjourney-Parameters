// ─── PROMPT BUILDERS ─────────────────────────────────────────────────────────
function buildBase(userPrompt,styleName,idx=0){
  const s=STYLES[styleName];
  // idx offset guarantees different picks even for identical base prompts
  const ip=(a,ex=0)=>a[(Math.floor(Math.random()*a.length)+idx+ex)%a.length];
  return[userPrompt.trim(),ip(s.artistic),ip(s.lighting,1),ip(s.camera,2),
         ip(s.mood,3),ip(s.color,4),ip(s.texture,5),...pickN(s.quality,3)
        ].filter(Boolean).join(', ');
}

function buildParams(model,ar){
  let p=`--ar ${ar} --stylize ${stylizeV} ${selVer} --quality ${selQ}`;
  if(chaosV>0) p+=` --chaos ${chaosV}`;
  if(weirdV>0) p+=` --weird ${weirdV}`;
  if(selSp) p+=` ${selSp}`;
  return p.trim();
}

// ─── ENHANCE ───────────────────────────────────────────────────────────────
function enhance(){
  const raw=document.getElementById('inp').value;
  const splitter=enhMode?/\n\s*\n/:/\n/;
  const prompts=raw.split(splitter).map(p=>p.trim()).filter(Boolean);
  if(!prompts.length){alert('Please enter at least one prompt.');return}

  const btn=document.getElementById('ebtn');
  btn.disabled=true;btn.innerHTML='<span class="spin"></span>Building…';

  const out=document.getElementById('out');
  out.classList.add('show');
  document.getElementById('outContent').innerHTML=`<div style="text-align:center;padding:20px;color:var(--mut);font-size:.85rem">⚙️ Enhancing ${prompts.length} prompt${prompts.length>1?'s':''}…</div>`;

  setTimeout(()=>{
    try{
      const params=buildParams(selModel,selAR);
      _results=prompts.map((p,i)=>{
        const enhanced=enhMode?buildBase(p,selStyle,i):p;
        // Params Only: no quotes, just prompt + space + params
        const full=enhMode?fmt(enhanced,params):(params?`${enhanced} ${params}`:enhanced);
        return{enhanced,full};
      });
      renderOut(_results,params);
    }catch(e){
      document.getElementById('outContent').innerHTML=`<div style="color:var(--red);padding:12px">Error: ${esc(e.message)}</div>`;
    }finally{
      btn.disabled=false;btn.innerHTML='✦ Enhance Prompt';
    }
  },60);
}

function renderOut(results,params){
  const isSingle=results.length===1;

  const headerHTML=!isSingle?`
    <div class="rb" style="border-left:3px solid var(--grn);margin-bottom:12px">
      <div class="rh">
        <div class="rt" style="color:var(--grn)">✓ ${results.length} Prompts Enhanced — Paste Ready</div>
        <button class="cbtn" id="call" onclick="copyAll('call')">Copy All</button>
      </div>
    </div>`:'';

  const cardsHTML=results.map((r,i)=>{
    let pDisp;
    if(!enhMode){
      // Params Only: no quotes
      pDisp=params
        ?`<span class="b">${esc(r.enhanced)}</span> <span class="pm">${esc(params)}</span>`
        :`<span class="b">${esc(r.enhanced)}</span>`;
    } else {
      pDisp=params
        ?`<span class="q">"</span><span class="b">${esc(r.enhanced)}</span><span class="q">"</span> <span class="pm">${esc(params)}</span>`
        :`<span class="q">"</span><span class="b">${esc(r.enhanced)}</span><span class="q">"</span>`;
    }
    return`<div class="rb main" style="margin-bottom:11px">
      <div class="rh">
        <div class="rt" style="color:var(--acc)">${isSingle?'✦ Enhanced Prompt':'Prompt '+( i+1)}</div>
        <button class="cbtn" id="cp${i}" onclick="copyOne(${i},'cp${i}')">Copy</button>
      </div>
      <div class="div"></div>
      <div class="po">${pDisp}</div>
    </div>`;
  }).join('');

  document.getElementById('outContent').innerHTML=headerHTML+cardsHTML;
  document.getElementById('out').scrollIntoView({behavior:'smooth',block:'start'});

  // show/hide sticky Copy All button
  const sticky=document.getElementById('stickyAll');
  if(!isSingle){sticky.classList.add('show');sticky.textContent='📋 Copy All Prompts';}
  else{sticky.classList.remove('show');}
}
