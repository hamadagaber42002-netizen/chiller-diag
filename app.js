const $=s=>document.querySelector(s); const view=$('#view'); const S=JSON.parse(localStorage.getItem('settings')||'{"bridge":"http://192.168.4.1","unit":1,"demo":true}');
const save=()=>localStorage.setItem('settings',JSON.stringify(S));
const P=window.PLUGINS; P.forEach(p=>{ if(p.custom){ p.regs=JSON.parse(localStorage.getItem('map-'+p.id)||'[]'); p.blocks=p.regs.map(r=>({t:r.t,a:r.a,n:1})); } });
let timer=null; function stop(){clearInterval(timer);timer=null;}
function setConn(){const c=$('#conn'); c.textContent=S.demo?'تجريبي (محاكاة)':'جسر: '+S.bridge; c.className='pill '+(S.demo?'demo':'on');}
// ---- transport: ESP32 bridge exposes GET /api/read?unit=&fc=&addr=&count= -> {ok:true,regs:[...]}
async function readBlock(p,b){
  if(S.demo) return demo(p,b);
  const fc=b.t==='IR'?4:(b.t==='DI'?2:3); const r=await fetch(`${S.bridge}/api/read?unit=${S.unit}&fc=${fc}&addr=${b.a}&count=${b.n}`,{signal:AbortSignal.timeout(4000)});
  const j=await r.json(); if(!j.ok) throw new Error(j.error||'خطأ من الجسر'); return j.regs; }
function demo(p,b){ // simulator: plausible fake values so the UI can be tried without hardware
  const out=[]; for(let i=0;i<b.n;i++){const a=b.a+i, r=p.regs.find(x=>x.t===b.t&&x.a===a); let v=0;
    if(r&&p.demo){ v=p.demo(r); } else if(r){ const j=(Math.sin(Date.now()/4000+a)*0.5);
      const m={temp:()=>Math.round((a===2?7:a===33?7.8+j:a===32?12.5+j:a===42?38+j:a>=38&&a<=41?55+j:a>=76?85+j:a===7||a===8?4+j:a===11||a===12?50+j:7)*100),
      kpa:()=>Math.round((a===13?101:a<=6?400+j*10:a<=12?1500+j*20:800)*10),pct:()=>Math.round((a<=4?(a===2?0:0.62):0.6)*20000),hz:()=>450,raw:()=>a===102?(window.__diag||0):a===43?400:a===74?85:210,
      bool:()=>({93:window.__alarm?1:0,94:0,92:1,91:1,85:1}[a]??1),enum:()=>({96:2,97:0,98:4,99:0}[a]??0)}; v=(m[r.k]||(()=>0))(); }
    out.push(v&65535);} return out; }
async function readAll(p){ const v={}; for(const b of p.blocks){ const regs=await readBlock(p,b); regs.forEach((x,i)=>v[b.t+(b.a+i)]=x);} return v; }
function fmt(p,r,d){ if(d==null) return '-'; if(r.k==='bool'||r.k==='bin'||r.t==='DI') return d?'نعم':'لا'; if(r.k==='enum') return (r.e&&r.e[d])||('قيمة '+d); let u=p.unit?p.unit(r):r.u; if(u==='None') u=''; return d+(u?' '+u:''); }
// ---- views
function home(){ stop(); $('#back').hidden=true; $('#title').textContent='مشخّص الشيلرات ❄️'; setConn();
  view.innerHTML=`<div class="card"><b>اختار الكرت</b><div class="muted">كل كرت له قسم لوحده</div></div>`+
   P.filter(p=>!p.hidden).map(p=>`<button class="card tile" data-id="${p.id}"><b>${p.nameAr}</b><span class="tag ${p.status==='manufacturer'?'ok':''}">${p.status==='manufacturer'?'دليل المصنّع':p.status==='custom'?'يدوي':'⚠️ طرف تالت غير موثّق'}</span><small>${p.type}</small></button>`).join('')+
   `<button class="card tile" id="photo"><b>📷 تعرّف على الموديل بالصورة</b><small>صوّر لوحة الشيلر أو الكرت</small></button>
    <button class="card tile" id="scan"><b>🔎 ماسح Modbus</b><small>اقرا ريجسترات خام من أي كرت</small></button>
    <button class="card tile" id="set"><b>⚙️ الإعدادات</b><small>عنوان الجسر ورقم الوحدة والوضع التجريبي</small></button>`;
  view.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>section(P.find(p=>p.id===b.dataset.id)));
  $('#photo').onclick=photo; $('#scan').onclick=scanner; $('#set').onclick=settings; }
function sub(t){ stop(); $('#back').hidden=false; $('#back').onclick=home; $('#title').textContent=t; setConn(); }
function codeList(p){ const A=p.alarms; if(!A) return []; const out=[];
  if(A.fault&&A.op){ const names={op:'تشغيل',fault:'عطل/منع',warn:'تحذير'}; for(const k of ['fault','warn','op']) for(const [c,t] of Object.entries(A[k])) out.push({code:c,text:t,cls:names[k]}); }
  else { const names={f:'عطل',p:'مشكلة',w:'تحذير'}; for(const [c,v] of Object.entries(A)) out.push({code:c,text:v[1],cls:names[v[0]]}); }
  return out; }
function codeSearch(p){ const list=codeList(p); if(!list.length) return '';
  return `<div class="card"><b>🔎 بحث في أكواد الأعطال (${list.length} كود)</b><input id="cs" placeholder="رقم الكود أو جزء من الاسم" dir="auto"><div id="cr" class="muted">اكتب للبحث. النص زي ما هو مكتوب في دليل المصنّع.</div></div>`; }
function wireSearch(p){ const el=$('#cs'); if(!el) return; const list=codeList(p);
  el.oninput=()=>{ const q=el.value.trim().toLowerCase(); if(!q){$('#cr').textContent='اكتب للبحث.';return;}
    const r=list.filter(x=>x.code===q||x.code.startsWith(q)||x.text.toLowerCase().includes(q)).slice(0,40);
    $('#cr').innerHTML=r.length?r.map(x=>`<div class="diag info"><b>${x.code}</b> <span class="tag">${x.cls}</span><br><bdi>${x.text}</bdi></div>`).join('')+(r.length===40?'<div class="muted">أول 40 نتيجة. ضيّق البحث.</div>':''):'<div class="diag warn">مفيش كود بالاسم ده في الدليل.</div>'; }; }
const PV={};
function section(p){ sub(p.nameAr);
  view.innerHTML=`<div class="note">${p.statusNote}${p.sourceUrl?`<br><a href="${p.sourceUrl}" target="_blank">المصدر</a>`:''}<br>${p.serial.baud?`إعدادات السيريال المتوقعة: ${p.serial.baud} / ${p.serial.parity} / ${p.serial.stop}. `:''}${p.serial.note}</div>
  ${S.demo?'<div class="diag bad">⚠️ بيانات محاكاة (مش من جهاز حقيقي). مش تشخيص لأي معدة.</div>':''}<div class="row"><button class="btn" id="rd">قراءة الآن</button><button class="btn ghost" id="auto">تحديث تلقائي: إيقاف</button></div>
  ${p.paramBlocks?'<div class="row"><button class="btn alt" id="rp">قراءة البارامترات (قراءة فقط)</button></div><div class="muted">بتقرا قيم الإعدادات من الكرت بس. مفيش أي تعديل أو كتابة.</div>':''}
  ${S.demo?`<div class="row"><button class="btn ghost" id="sa">جرّب إنذار</button><button class="btn ghost" id="sc">إلغاء</button></div>`:''}
  ${p.custom?`<div class="card"><b>خريطة الريجسترات</b><div class="muted">JSON من دليل الكرت، مثال:</div><code>[{"t":"HR","a":0,"en":"Name","ar":"الاسم","scale":0.1,"u":"°C","alarm":false}]</code><textarea id="map" rows="5">${JSON.stringify(p.regs)}</textarea><button class="btn alt" id="sm">حفظ الخريطة</button></div>`:''}
  ${codeSearch(p)}<div id="out"></div>`; wireSearch(p);
  const run=async()=>{ try{ const v=await readAll(p); Object.assign(v,PV[p.id]||{}); render(p,v); }catch(e){ $('#out').innerHTML=`<div class="diag bad">تعذر القراءة: ${e.message}. راجع الجسر والتوصيلات وإعدادات السيريال.</div>`; } };
  if($('#rp')) $('#rp').onclick=async()=>{ const b=$('#rp'); b.disabled=true; b.textContent='جاري القراءة...'; try{ const o={}; let bad=0; for(const bl of p.paramBlocks){ try{ const regs=await readBlock(p,bl); regs.forEach((x,i)=>o[bl.t+(bl.a+i)]=x);}catch(e){bad++;} } window.__pbad=bad; PV[p.id]=o; await run(); if(window.__pbad) $('#out').insertAdjacentHTML('afterbegin',`<div class="diag warn">${window.__pbad} نقطة مقرتش (غالبا مش موجودة في موديلك حسب الدليل).</div>`); }catch(e){ $('#out').innerHTML=`<div class="diag bad">تعذر قراءة البارامترات: ${e.message}</div>`; } b.disabled=false; b.textContent='قراءة البارامترات (قراءة فقط)'; };
  $('#rd').onclick=run; $('#auto').onclick=e=>{ if(timer){stop();e.target.textContent='تحديث تلقائي: إيقاف';} else {run();timer=setInterval(run,3000);e.target.textContent='تحديث تلقائي: شغال';} };
  if($('#sa')){ $('#sa').onclick=()=>{window.__alarm=1;window.__diag=1;run();}; $('#sc').onclick=()=>{window.__alarm=0;window.__diag=0;run();}; }
  if($('#sm')) $('#sm').onclick=()=>{ try{ const m=JSON.parse($('#map').value); localStorage.setItem('map-'+p.id,JSON.stringify(m)); p.regs=m; p.blocks=m.map(r=>({t:r.t,a:r.a,n:1})); alert('اتحفظت'); }catch(e){alert('JSON غلط');} };
  run(); }
function render(p,v){ const dv={}; p.regs.forEach(r=>{const k=r.t+r.a; if(v[k]!=null) dv[k]=p.decodeV?p.decodeV(r,v):p.decode(r,v[k]);}); const d=p.diagnose(p.decodeV?v:dv,p.regs,dv); let h=`<h3>التشخيص</h3>`+d.map(x=>`<div class="diag ${x.lvl}">${x.ar}</div>`).join('');
  for(const [g,name] of Object.entries(p.groups)){ const rs=p.regs.filter(r=>r.g===g||(p.custom&&g==='custom')); if(!rs.length) continue;
    h+=`<h3>${name}</h3><div class="card"><table>`+rs.map(r=>`<tr><td>${r.ar||r.en}<div class="muted">${r.t}${r.a}</div></td><td class="v">${fmt(p,r,dv[r.t+r.a])}</td></tr>`).join('')+`</table></div>`; }
  $('#out').innerHTML=h; }
function photo(){ sub('التعرف على الموديل');
  view.innerHTML=`<div class="note">صوّر لوحة الشيلر أو ملصق الكرت من قريب وفي إضاءة كويسة. التطبيق بيقرا المكتوب (مش شكل الكرت). النتيجة بتتراجع قبل ما تعتمدها.</div>
  <input type="file" id="f" accept="image/*" capture="environment"><div id="st" class="muted"></div>
  <label>النص اللي اتقرا (تقدر تعدّله أو تكتب الموديل بإيدك)</label><textarea id="tx" rows="4" placeholder="مثال: TRANE RTAC 140"></textarea>
  <button class="btn" id="m">طابق الموديل</button><div id="res"></div>`;
  const match=()=>{ const r=matchModels($('#tx').value,P); $('#res').innerHTML= r.length?'<h3>أقرب الاختيارات</h3>'+r.map(x=>`<button class="card tile cand" data-id="${x.plugin.id}"><span><b>${x.plugin.nameAr}</b><small>تطابق ${Math.round(x.score*100)}% (${x.hit})</small></span><span>افتح ←</span></button>`).join(''):`<div class="diag warn">مفيش موديل معروف مطابق. جرّب تعدّل النص، أو استخدم ماسح Modbus وابعتلي صورة اللوحة أضيف الموديل.</div>`;
    $('#res').querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>section(P.find(p=>p.id===b.dataset.id))); };
  $('#m').onclick=match;
  $('#f').onchange=async e=>{ const f=e.target.files[0]; if(!f) return; $('#st').textContent='جاري قراءة الصورة (محتاج نت أول مرة لتحميل أداة القراءة)...';
    try{ if(!window.Tesseract) await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s);});
      const r=await Tesseract.recognize(f,'eng'); $('#tx').value=r.data.text.trim(); $('#st').textContent='تمت القراءة'; match(); }
    catch(err){ $('#st').textContent='تعذرت القراءة الآلية. اكتب الموديل بإيدك فوق.'; } }; }
function scanner(){ sub('ماسح Modbus');
  view.innerHTML=`<div class="note">قراءة خام فقط، من غير كتابة. استخدمه لتجربة أي كرت وتطابق القيم مع دليله.</div>
  <div class="row"><div><label>النوع</label><select id="fc"><option value="4">Input (04)</option><option value="3">Holding (03)</option></select></div><div><label>العنوان (0-based)</label><input id="ad" type="number" value="0"></div><div><label>العدد</label><input id="n" type="number" value="10" max="60"></div></div>
  <button class="btn" id="go">اقرا</button><div id="o"></div>`;
  $('#go').onclick=async()=>{ const t=$('#fc').value==='4'?'IR':'HR',a=+$('#ad').value,n=Math.min(+$('#n').value,60);
    try{ const regs=S.demo?Array.from({length:n},(_,i)=>(i*37)%1000):await readBlock({regs:[]},{t,a,n});
      $('#o').innerHTML='<div class="card"><table>'+regs.map((x,i)=>`<tr><td>${t}${a+i}</td><td class="v">${x} (0x${x.toString(16).toUpperCase()}) signed ${x>32767?x-65536:x}</td></tr>`).join('')+'</table></div>'; }
    catch(e){ $('#o').innerHTML=`<div class="diag bad">${e.message}</div>`; } }; }
function settings(){ sub('الإعدادات');
  view.innerHTML=`<div class="card"><label><input type="checkbox" id="dm" ${S.demo?'checked':''} style="width:auto"> الوضع التجريبي (محاكاة من غير جهاز)</label>
  <label>عنوان جسر ESP32</label><input id="br" value="${S.bridge}" dir="ltr"><label>رقم الوحدة (Slave ID)</label><input id="un" type="number" value="${S.unit}">
  <div class="muted">سرعة السيريال والباريتي بتتظبط في فيرمور الجسر (firmware/bridge.ino).</div><button class="btn alt" id="sv">حفظ</button></div>`;
  $('#sv').onclick=()=>{S.demo=$('#dm').checked;S.bridge=$('#br').value.trim();S.unit=+$('#un').value;save();home();}; }
home();
(function(){const h=location.hash.slice(1); if(!h) return; const q=h.split(':'); if(q[0]==='alarm'){window.__alarm=1;window.__diag=23;} if(q[0]==='photo'){photo(); if(q[1]){$('#tx').value=decodeURIComponent(q[1]);$('#m').click();}} else if(q[0]==='scan') scanner(); else if(P.find(p=>p.id===q[0])||q[0]==='alarm') section(P.find(p=>p.id===(q[1]||q[0]))||P[0]);})();
