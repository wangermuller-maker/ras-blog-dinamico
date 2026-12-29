const reportSearchText=new Map();
let reportSearchJob=null,reportSearchFailures=0;
let CATALOG=[],filtered=[],page=1,perPage=6,activeCategory='Todas',sliderIndex=0,sliderTimer=null,sliderPaused=false,calendarDate=new Date(2026,11,1);
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];

async function init(){
  try{
    const r=await fetch('data/catalog.json?v=20261216-editorial2',{cache:'no-store'});
    if(!r.ok) throw new Error('No se pudo cargar data/catalog.json ('+r.status+')');
    const data=await r.json();
    CATALOG=(data.items||[]).sort((a,b)=>b.date.localeCompare(a.date));
    renderCategories();
    await route();
  }catch(err){
    console.error('RAS init error',err);
    const app=document.querySelector('#app');
    if(app) app.innerHTML='<div style="margin:30px auto;max-width:900px;padding:20px;border:1px solid #d33;background:#fff5f5;color:#7a1d1d;border-radius:12px"><h2>No se pudo cargar el Blog RAS</h2><p>'+escapeHtml(err?.message||String(err))+'</p><p>Recarga con Ctrl + F5. Si persiste, informa este mensaje.</p></div>';
  }
}
window.addEventListener('hashchange',route);

function cleanupSlider(){
  if(sliderTimer){ clearInterval(sliderTimer); sliderTimer=null; }
  sliderPaused=false;
}
async function route(){
  cleanupSlider();
  stopRasAudio();
  const h=location.hash||'#home';
  if(h.startsWith('#article=')||h.startsWith('#edition=')){
    const date=h.split('=')[1];
    if(h.startsWith('#article=')) await showArticle(date);
    else await showEdition(date);
    // Después de montar la publicación, no heredar el desplazamiento de la vista anterior.
    if(location.hash===h) window.scrollTo({top:0,left:0,behavior:'instant'});
    return;
  }
  $('#app').innerHTML=homeTemplate();
  setupHome();
  if(h==='#archive') focusArchiveCalendar();
}

function openArchive(){
  if(location.hash==='#archive') focusArchiveCalendar();
  else location.hash='#archive';
}

function focusArchiveCalendar(){
  const calendar=$('#calendar'),app=$('#app');
  if(!calendar||!app)return;
  // En pantallas estrechas el archivo se presenta antes del feed, sin desplazar toda la página.
  // El calendario conserva sus controles, estado y selección de fechas.
  if(window.matchMedia('(max-width:850px)').matches){
    app.prepend(calendar);
    calendar.classList.add('archive-calendar');
  }
  requestAnimationFrame(()=>{
    if(location.hash==='#archive'&&calendar.isConnected){
      calendar.scrollIntoView({block:'start',inline:'nearest',behavior:'instant'});
    }
  });
}

function homeTemplate(){return `
<section class="hero">
  <div class="slider" id="slider" aria-label="Noticias destacadas"></div>
  <div class="hero-side">
    <div class="cta"><strong>Explora por categorías</strong><p>Filtra los Informes Ampliatorios por tema y continúa navegando entre contenidos relacionados.</p><button class="btn" onclick="openCategories()">Ver categorías</button></div>
    <div class="cta"><strong>Archivo de Boletines</strong><p>Elige una fecha publicada para abrir el Boletín Diario de Noticias correspondiente.</p><button class="btn" onclick="openArchive()">Abrir calendario</button></div>
  </div>
</section>
<div class="toolbar">
  <input id="q" placeholder="Buscar en todos los informes…" aria-label="Buscar informes">
  <select id="cat" aria-label="Filtrar por categoría"><option>Todas</option></select>
</div>
<div class="layout">
  <main>
    <h2 class="section-title" id="feedTitle">Informes Ampliatorios</h2><p id="searchStatus" role="status" aria-live="polite" hidden></p>
    <div class="feed" id="feed"></div>
    <div class="pagination" id="pager"></div>
  </main>
  <aside class="sidebar">
    <div class="cta"><strong>Rumbo al Saber</strong><p>Una edición diaria reúne el Boletín y su Informe Ampliatorio de la noticia destacada.</p></div>
    <div class="calendar" id="calendar"></div>
    <div class="cta"><strong>Compartir conocimiento</strong><p>Cada artículo ofrece accesos para compartir y continuar explorando categorías relacionadas.</p></div>
  </aside>
</div>`}

function setupHome(){
  buildSlider();
  const cats=allCats();
  $('#cat').innerHTML=['Todas',...cats].map(c=>`<option ${c===activeCategory?'selected':''}>${c}</option>`).join('');
  $('#cat').onchange=e=>{activeCategory=e.target.value;$('#q').value='';page=1;renderFeed()};
  $('#q').oninput=()=>{
    page=1;
    if($('#q').value.trim()){
      activeCategory='Todas';
      $('#cat').value='Todas';
      ensureReportSearchIndex();
    }
    renderFeed();
  };
  buildCalendar();
  renderFeed();
}
function allCats(){return [...new Set(CATALOG.flatMap(x=>x.categories))].sort((a,b)=>a.localeCompare(b,'es'))}
function renderCategories(){
  const box=$('#categoryList'); if(!box)return;
  const counts={}; CATALOG.forEach(i=>i.categories.forEach(c=>counts[c]=(counts[c]||0)+1));
  box.innerHTML=allCats().map(c=>`<button onclick="selectCategory('${esc(c)}')"><b>${c}</b><br><small>${counts[c]} publicaciones</small></button>`).join('')
}
function selectCategory(c){
  activeCategory=c; page=1; closeCategories();
  if(!location.hash.startsWith('#home')) location.hash='#home';
  setTimeout(()=>{if($('#cat')){$('#cat').value=c;$('#q').value='';renderFeed();$('#feedTitle')?.scrollIntoView({behavior:'smooth'})}},80);
}
function openCategories(){$('#catModal').classList.add('open')}
function closeCategories(){$('#catModal').classList.remove('open')}

function featuredItems(){
  const approved=CATALOG.filter(x=>x.featured_slider===true);
  return (approved.length?approved:CATALOG).slice(0,20);
}
function startSlider(){
  cleanupSlider();
  sliderTimer=setInterval(()=>{ if(!sliderPaused && $('#slider')) slide(1); },4000);
}
function buildSlider(){
  const items=featuredItems();
  if(!items.length){ $('#slider').innerHTML='<div class="placeholder">RAS</div>'; return; }
  async function draw(){
    const i=items[sliderIndex%items.length];
    let cover='';
    try{const e=await loadEdition(i.date); cover=e.report?.images?.[0]?.src||i.cover||''}catch(_){}
    $('#slider').innerHTML=`<div class="slide">${img(cover,i.title)}<div class="slide-copy"><div class="date">${fmt(i.date)} · ${i.country}</div><h1>${i.title}</h1><p>${short(i.summary,210)}</p><button class="btn" onclick="location.hash='#article=${i.date}'">Ver Informe</button></div></div><div class="slider-nav"><button aria-label="Anterior" onclick="slide(-1)">‹</button><button aria-label="Siguiente" onclick="slide(1)">›</button></div>`;
  }
  window.slide=d=>{sliderIndex=(sliderIndex+d+items.length)%items.length;draw();startSlider()};
  $('#slider').addEventListener('mouseenter',()=>sliderPaused=true);
  $('#slider').addEventListener('mouseleave',()=>sliderPaused=false);
  draw(); startSlider();
}

function norm(s=''){return s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase()}
function tokenMatch(hay,q){
  const h=norm(hay), tokens=norm(q).split(/\s+/).filter(Boolean);
  return tokens.every(t=>h.includes(t));
}
function reportTextStrings(value){
  if(typeof value==='string')return value;
  if(Array.isArray(value))return value.map(reportTextStrings).join(' ');
  if(value&&typeof value==='object')return Object.entries(value)
    .filter(([key])=>!['type','id','n','src','role','correct','section'].includes(key))
    .map(([,val])=>reportTextStrings(val)).join(' ');
  return '';
}
function reportSearchCorpus(report){
  return reportTextStrings([report?.dossier_title,report?.text,report?.sections,report?.tables,
    report?.doi,report?.source_doc,(report?.images||[]).map(img=>img.caption||'')]);
}
function ensureReportSearchIndex(){
  if(reportSearchJob)return reportSearchJob;
  const pending=CATALOG.filter(item=>!reportSearchText.has(item.date));
  if(!pending.length){reportSearchFailures=0;return;}
  reportSearchFailures=0;
  let next=0;
  const worker=async()=>{
    while(next<pending.length){
      const item=pending[next++];
      try{
        const edition=await loadEdition(item.date);
        if(!edition.report)throw new Error('Informe no disponible');
        reportSearchText.set(item.date,reportSearchCorpus(edition.report));
      }catch(_){reportSearchFailures++}
    }
  };
  reportSearchJob=Promise.all(Array.from({length:Math.min(4,pending.length)},worker)).then(()=>{
    reportSearchJob=null;
    if($('#q')?.value.trim()){page=1;renderFeed();}
  });
  return reportSearchJob;
}
function renderFeed(){
  const q=($('#q')?.value||'').trim();
  filtered=CATALOG.filter(i=>q
    ?tokenMatch(`${i.title} ${i.summary} ${i.categories.join(' ')} ${i.country} ${i.doi||''} ${reportSearchText.get(i.date)||''}`,q)
    :(activeCategory==='Todas'||i.categories.includes(activeCategory)));
  const start=(page-1)*perPage;
  $('#feedTitle').textContent=q?'Resultados de búsqueda · Todos los informes':activeCategory==='Todas'?'Informes Ampliatorios':`Categoría: ${activeCategory}`;
  const status=$('#searchStatus');
  if(status){
    status.hidden=!q;
    status.textContent=!q?'':reportSearchJob?'Buscando también en el contenido completo de los informes…':reportSearchFailures?`Búsqueda parcial: ${reportSearchFailures} informes no pudieron consultarse. Vuelve a escribir la consulta para reintentar.`:`${filtered.length} informe${filtered.length===1?'':'s'} coincidente${filtered.length===1?'':'s'}.`;
  }
  const shown=filtered.slice(start,start+perPage);
  $('#feed').innerHTML=shown.map(card).join('')||(q&&reportSearchJob?'<p>Buscando coincidencias…</p>':'<p>No hay publicaciones coincidentes. Prueba con menos palabras o términos relacionados.</p>');
  hydrateCovers(shown);
  const pages=Math.max(1,Math.ceil(filtered.length/perPage));
  $('#pager').innerHTML=Array.from({length:pages},(_,k)=>`<button onclick="goPage(${k+1})" ${k+1===page?'class="active-page"':''}>${k+1}</button>`).join('')
}
window.goPage=n=>{page=n;renderFeed();$('#feedTitle').scrollIntoView({behavior:'smooth'})};

async function hydrateCovers(items){
  for(const i of items){
    const box=document.querySelector(`.card-media[data-date="${i.date}"]`); if(!box)continue;
    try{const e=await loadEdition(i.date); const src=e.report?.images?.[0]?.src||i.cover||''; if(src)box.innerHTML=`<img src="${src}" alt="${escapeHtml(i.title)}">`}catch(_){}
  }
}

let rasAudioUtterance=null, rasAudioGeneration=0;
function spanishVoice(){
  const voices=window.speechSynthesis?.getVoices?.()||[];
  return voices.find(v=>/^es(-|_)/i.test(v.lang)&&/españ|spanish|microsoft|google/i.test(v.name)) ||
         voices.find(v=>/^es(-|_)/i.test(v.lang)) || voices[0] || null;
}
function speakRas(text){
  if(!('speechSynthesis' in window)){alert('Este navegador no ofrece síntesis de voz compatible.');return;}
  stopRasAudio();
  const generation=rasAudioGeneration;
  const voice=spanishVoice();
  const chunks=(text.match(/[^.!?…]+[.!?…]*|[.!?…]+/g)||[text])
    .map(t=>t.trim()).filter(Boolean);
  const queue=[];
  let part='';
  for(const chunk of chunks){
    if(part && (part.length+chunk.length>220)){queue.push(part);part='';}
    part+=(part?' ':'')+chunk;
  }
  if(part)queue.push(part);
  function next(){
    if(generation!==rasAudioGeneration||!queue.length)return;
    const u=new SpeechSynthesisUtterance(queue.shift());
    u.lang='es-PE';u.rate=1;u.pitch=1;
    if(voice)u.voice=voice;
    rasAudioUtterance=u;
    u.onend=next;
    speechSynthesis.speak(u);
  }
  next();
}
function pauseResumeRas(){
  if(!('speechSynthesis' in window))return;
  if(speechSynthesis.paused) speechSynthesis.resume();
  else if(speechSynthesis.speaking) speechSynthesis.pause();
}
function stopRasAudio(){
  rasAudioGeneration++;
  if('speechSynthesis' in window) speechSynthesis.cancel();
  rasAudioUtterance=null;
}
function cleanSpeech(s=''){return s.replace(/[#*_•·]/g,' ').replace(/\s+/g,' ').trim()}
function sectionSpeech(text,n){
  const re=new RegExp('(?:^|\\n)\\s*'+n+'\\.\\s+[^\\n]+\\n+([\\s\\S]*?)(?=\\n\\s*(?:'+(n+1)+'|10)\\.\\s+|$)','m');
  const m=text.match(re);
  return m?cleanSpeech(m[1]):'';
}
async function playFeedAudio(date){
  const e=await loadEdition(date);
  if(e.report?.feed_audio_script){speakRas(e.report.feed_audio_script);return;}
  const item=CATALOG.find(x=>x.date===date);
  const n=e.bulletin.news.find(x=>x.n===e.featured_news);
  const related=CATALOG.filter(x=>x.date!==date&&(x.categories||[]).some(c=>(item.categories||[]).includes(c))).length;
  const cats=(item.categories||[]).slice(0,2).join(' y ');
  const text=`Estás explorando una noticia de ${cats||'Rumbo al Saber'}. ${cleanSpeech(n.body)} En el Blog RAS hay actualmente ${related} Informes Ampliatorios relacionados por categoría. Si este tema despertó tu interés, abre su Informe Ampliatorio para conocer cómo se consiguió, qué cifras lo respaldan, cuáles son sus límites y qué podría ocurrir después. Continúa informándote en Rumbo al Saber.`;
  speakRas(text);
}
async function playReportAudio(date){
  const e=await loadEdition(date), r=e.report, n=e.bulletin.news.find(x=>x.n===e.featured_news);
  if(r.audio_script){speakRas(r.audio_script);return;}
  const t=sanitizeReportText(r.text||'');
  const occurred=sectionSpeech(t,1);
  const why=sectionSpeech(t,2);
  const method=sectionSpeech(t,5);
  const advance=sectionSpeech(t,6);
  const missing=sectionSpeech(t,9);
  const parts=[
    `Resumen hablado del Informe Ampliatorio: ${r.dossier_title}.`,
    occurred?short(occurred,420):cleanSpeech(n.body),
    why?short(why,360):'',
    method? `Entre los datos y métodos más importantes: ${short(method,330)}`:'',
    advance? `Sobre su grado de avance: ${short(advance,260)}`:'',
    missing? `Y todavía falta: ${short(missing,260)}`:'',
    'Si quieres profundizar, continúa con el Informe completo, explora los Informes relacionados o abre el Boletín del día para generar desde tu propia cuenta de ChatGPT el Informe Ampliatorio de otra noticia. Sigue informándote en Rumbo al Saber.'
  ].filter(Boolean);
  speakRas(parts.join(' '));
}
window.playFeedAudio=playFeedAudio;
window.playReportAudio=playReportAudio;
window.pauseResumeRas=pauseResumeRas;
window.stopRasAudio=stopRasAudio;

function card(i){return `<article class="card"><div class="card-media" data-date="${i.date}"><div class="placeholder">RAS</div></div><div class="card-body"><div class="date">${fmt(i.date)} · ${i.country}</div><h3>${i.title}</h3><p>${short(i.summary,280)}</p><div class="audio-box audio-feed"><strong>🔊 Escuchar por qué puede interesarte</strong><div class="audio-actions"><button class="audio-btn" onclick="playFeedAudio('${i.date}')">▶ Escuchar</button><button class="audio-btn secondary" onclick="pauseResumeRas()">⏯ Pausar / seguir</button><button class="audio-btn secondary" onclick="stopRasAudio()">■ Finalizar</button></div></div><div class="tags feed-tags">${i.categories.map(c=>`<button class="tag" onclick="selectCategory('${esc(c)}')">${c}</button>`).join('')}</div><div class="feed-cta-row"><button class="feed-open-report" onclick="location.hash='#article=${i.date}'">Ver informe</button></div></div></article>`}

function monthName(d){return d.toLocaleDateString('es-PE',{month:'long'})}
function changeMonth(delta){calendarDate=new Date(calendarDate.getFullYear(),calendarDate.getMonth()+delta,1);buildCalendar()}
function setCalendarMonth(v){calendarDate=new Date(calendarDate.getFullYear(),Number(v),1);buildCalendar()}
function setCalendarYear(v){calendarDate=new Date(Number(v),calendarDate.getMonth(),1);buildCalendar()}
function calendarYears(){
  const ys=[...new Set(CATALOG.map(x=>Number(x.date.slice(0,4))))];
  const current=new Date().getFullYear();
  ys.push(current,current+1);
  return [...new Set(ys)].sort((a,b)=>a-b);
}
function buildCalendar(){
  const y=calendarDate.getFullYear(),m=calendarDate.getMonth(),first=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate();
  const months=Array.from({length:12},(_,i)=>new Date(2026,i,1).toLocaleDateString('es-PE',{month:'long'}));
  const years=calendarYears();
  let h=`<div class="cal-head"><button onclick="changeMonth(-1)" aria-label="Mes anterior">‹</button><div class="cal-selector"><select aria-label="Mes" onchange="setCalendarMonth(this.value)">${months.map((name,i)=>`<option value="${i}" ${i===m?'selected':''}>${name}</option>`).join('')}</select><select aria-label="Año" onchange="setCalendarYear(this.value)">${years.map(yr=>`<option value="${yr}" ${yr===y?'selected':''}>${yr}</option>`).join('')}</select><small>Elige un día resaltado para abrir su Boletín Diario.</small></div><button onclick="changeMonth(1)" aria-label="Mes siguiente">›</button></div><div class="cal-grid">${['D','L','M','X','J','V','S'].map(x=>`<div><b>${x}</b></div>`).join('')}`;
  for(let i=0;i<first;i++)h+='<div></div>';
  for(let n=1;n<=days;n++){
    const ds=`${y}-${String(m+1).padStart(2,'0')}-${String(n).padStart(2,'0')}`,it=CATALOG.find(x=>x.date===ds);
    h+=it?`<button class="day published" title="Boletín publicado" onclick="location.hash='#edition=${ds}'">${n}</button>`:`<div class="day disabled">${n}</div>`
  }
  $('#calendar').innerHTML=h+'</div><p><small><span class="legend-dot"></span> Día con Boletín publicado.</small></p>'
}
window.changeMonth=changeMonth; window.setCalendarMonth=setCalendarMonth; window.setCalendarYear=setCalendarYear;

function relatedReports(current,limit=20){
  const cats=current.categories||[];
  return CATALOG.filter(x=>x.date!==current.date)
    .map(x=>({item:x,score:(x.categories||[]).filter(c=>cats.includes(c)).length}))
    .filter(x=>x.score>0)
    .sort((a,b)=>b.score-a.score||b.item.date.localeCompare(a.item.date))
    .slice(0,limit).map(x=>x.item);
}
function bulletinPlainText(e){
  const b=e.bulletin||{};
  const srcMap=new Map((b.sources||[]).map(s=>[Number(s.n),s.text]));
  const news=(b.news||[]).map(n=>{
    const src=srcMap.get(Number(n.n));
    return `${n.n}. ${n.country} - ${n.title}\n${n.body}${src?`\nFuente: ${src}`:''}`;
  }).join('\n\n');
  return `RUMBO AL SABER\n${b.date_label||fmt(e.date)}\n\n${news}\n\nUn día como hoy:\n${b.day_today||''}\n\nCita:\n${b.quote||''}\n\n${b.hashtags||''}\n${b.cta||''}`.trim();
}

async function copyFullRequest(date,number){
  const e=await loadEdition(date);
  const n=Number(number);
  const selected=(e.bulletin?.news||[]).find(x=>Number(x.n)===n);
  if(!selected){ alert('Selecciona primero un número de noticia válido.'); return; }

  let model;
  try{
    const response=await fetch('data/report-model.json?v=20261216-editorial2',{cache:'no-store'});
    if(!response.ok)throw new Error('modelo no disponible');
    model=await response.json();
    if(model.id!=='RAS-IA-MODELO-2.0'||model.sections?.length!==12)throw new Error('modelo no válido');
  }catch(err){alert('No se pudo cargar el formato uniforme RAS-IA 2.0. Recarga el Blog y vuelve a intentar.');return;}
  const structure=model.sections.map(section=>`${section.n}. ${section.title} — ${section.purpose}`).join('\n');
  const prompt=`Genera el Informe Ampliatorio de la noticia N.º ${n} del boletín del ${fmt(date)}.

Usa el formato uniforme ${model.id}. Actúa como ${model.role}
Identifica la noticia solicitada: conserva exactamente su título, país/ámbito, resumen y fuente del boletín. ${model.external_prompt}

REGLAS EDITORIALES:
${model.body_rules.paragraphs}
${model.body_rules.visual_policy}

ESTRUCTURA OBLIGATORIA (12 SECCIONES):
${structure}

EXPOSICIÓN MAGISTRAL, SI LA SOLICITO:
${model.audio.report}

BOLETÍN DIARIO COMPLETO:

${bulletinPlainText(e)}`;


  try{
    await navigator.clipboard.writeText(prompt);
    alert(`Solicitud completa de la noticia N.º ${n} copiada. Pégala en tu propia conversación de ChatGPT y envíala.`);
  }catch(_){
    const ta=document.createElement('textarea');
    ta.value=prompt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    alert(`Solicitud completa de la noticia N.º ${n} copiada. Pégala en tu propia conversación de ChatGPT y envíala.`);
  }
}
window.copyFullRequest=copyFullRequest;

function sanitizeReportText(text=''){
  let t=text.replace(/\r/g,'');
  const cut=t.search(/(?:^|\n)\s*🧭\s*¿?QUIERES AMPLIAR OTRA NOTICIA/i);
  if(cut>=0) t=t.slice(0,cut);
  return t.trim();
}

function reportSections(text='',sectionImages=[]){
  text=sanitizeReportText(text);
  const clean=text.replace(/\r/g,'').trim();
  const re=/(^|\n)\s*(?:[📌🎯🚀🔬👥🔮📚🏷📰]*\s*)?((?:\d{1,2}[.)]?\s+)[^\n]{2,120})/g;
  const hits=[...clean.matchAll(re)];
  if(hits.length<2) return `<div class="report-text">${escapeHtml(clean)}</div>`;
  let html='', last=0;
  hits.forEach((m,idx)=>{
    const headingStart=m.index+(m[1]?.length||0);
    if(idx===0 && headingStart>0){
      const intro=clean.slice(0,m.index).trim();
      if(intro) html+=`<div class="report-intro">${escapeHtml(intro).replace(/\n/g,'<br>')}</div>`;
    }
    const bodyStart=m.index+m[0].length;
    const bodyEnd=idx+1<hits.length ? hits[idx+1].index : clean.length;
    const title=m[2].trim();
    const body=clean.slice(bodyStart,bodyEnd).replace(/^\s+/, '').trim();
    const sectionNo=Number((title.match(/^\d+/)||['0'])[0]);
    const visual=sectionImages.find(x=>Number(x.section)===sectionNo && x.src);
    html+=`<section class="report-section"><h2>${escapeHtml(title)}</h2><div class="report-text">${escapeHtml(body).replace(/\n\n+/g,'</p><p>').replace(/\n/g,'<br>')}</div>${visual?`<figure class="section-visual"><img class="internal" src="${visual.src}" alt="${escapeHtml(visual.alt||visual.caption||'Visual RAS')}"><figcaption>${escapeHtml(visual.caption||'')}</figcaption></figure>`:''}</section>`;
    last=bodyEnd;
  });
  return html;
}

function formattedText(value=''){
  return escapeHtml(String(value)).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
}
function renderStructuredReport(report,images=[]){
  const blocks=b=>{
    if(b.type==='paragraph')return `<p>${formattedText(b.text)}</p>`;
    if(b.type==='list'){
      const tag=b.ordered?'ol':'ul';
      return `<${tag}>${b.items.map(x=>`<li>${formattedText(x)}</li>`).join('')}</${tag}>`;
    }
    if(b.type==='table'){
      // El modelo exige headers y rows; tolerar tablas previas que incluyan los encabezados como primera fila.
      const raw=Array.isArray(b.rows)?b.rows.filter(Array.isArray):[];
      const hasHeaders=Array.isArray(b.headers)&&b.headers.length>0;
      const headers=hasHeaders?b.headers:(raw[0]||[]);
      const rows=hasHeaders?raw:raw.slice(1);
      if(!headers.length)return '<p class="v2-table-caption">Tabla no disponible; consulta el texto del informe.</p>';
      const width=Math.max(headers.length,...rows.map(row=>row.length));
      const cols=Array.from({length:width},(_,i)=>headers[i]??'');
      return `<div class="v2-table-wrap" role="region" aria-label="${escapeAttr(b.caption||'Tabla comparativa')}" tabindex="0"><table class="ras-table v2-table"><thead><tr>${cols.map(h=>`<th scope="col">${formattedText(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${cols.map((_,i)=>i===0?`<th scope="row">${formattedText(row[i]??'')}</th>`:`<td>${formattedText(row[i]??'')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${b.caption?`<p class="v2-table-caption">${formattedText(b.caption)}</p>`:''}`;
    }
    if(b.type==='links')return `<ul class="v2-source-links">${b.items.map(x=>/^https:\/\//i.test(x.url)?`<li><a href="${escapeAttr(x.url)}" target="_blank" rel="noopener noreferrer">${formattedText(x.label)}</a></li>`:`<li>${formattedText(x.label)}</li>`).join('')}</ul>`;
    if(b.type==='challenge')return `<div class="v2-challenge"><h3>Comprueba lo aprendido</h3><p>${formattedText(b.question)}</p><fieldset><legend class="v2-sr-only">Selecciona tu respuesta</legend>${b.options.map((x,i)=>`<label class="v2-option"><input type="radio" name="ras-challenge" data-correct="${i===b.answer}" onchange="checkReportChallenge(this)"> <span>${formattedText(x)}</span></label>`).join('')}</fieldset><p class="v2-feedback" role="status" aria-live="polite" data-explanation="${escapeAttr(b.explanation)}" data-retry="${escapeAttr(b.retry||'')}"></p></div>`;
    return '';
  };
  return report.sections.map(sec=>{
    const visual=images.filter(x=>x.src&&Number(x.section)===sec.n).map(x=>`<figure class="section-visual"><img class="internal" loading="lazy" src="${escapeAttr(x.src)}" alt="${escapeAttr(x.alt||x.caption||'Ilustración didáctica RAS')}"><figcaption>${escapeHtml(x.caption||'')}</figcaption></figure>`).join('');
    return `<section class="report-section report-v2" id="ras-seccion-${sec.n}"><h2>${String(sec.n).padStart(2,'0')}. ${escapeHtml(sec.title)}</h2><div class="report-text v2-text">${sec.blocks.map(blocks).join('')}</div>${visual}</section>`;
  }).join('');
}
function escapeAttr(s=''){return escapeHtml(String(s)).replace(/"/g,'&quot;').replace(/'/g,'&#39;')}
window.checkReportChallenge=function(input){
  const feedback=input.closest('.v2-challenge').querySelector('.v2-feedback');
  const correct=input.dataset.correct==='true';
  feedback.textContent=correct?'¡Correcto! '+feedback.dataset.explanation:(feedback.dataset.retry||'Piénsalo de nuevo: un enlace químico puede formarse sin que exista un organismo.');
  feedback.classList.toggle('correct',correct);
};
function focusAnotherNews(){
  const el=document.getElementById('requestNewsArticle');
  if(el){el.scrollIntoView({behavior:'smooth',block:'center'});el.focus({preventScroll:true});}
}
function reportContinuation(date){
  return `<section class="v2-continuation"><h3>Continúa aprendiendo</h3><div class="v2-next-actions"><button class="btn" onclick="focusAnotherNews()">Ampliar otra noticia</button><button class="btn" onclick="playReportAudio('${date}')">Escuchar exposición magistral</button></div></section>`;
}
function highlightSummary(text=''){
  let s=escapeHtml(text);
  const patterns=[
    /(\b\d+(?:[.,]\d+)?\s*(?:%|km\/h|km|m|cm|mm|nm|W|kWh|as\/eV|attosegundos?|hercios?|Hz|kelvin|K|ciclos?|horas?|días?|años?)\b)/gi,
    /(por primera vez|demostración de laboratorio|preclínic[oa]|ensayo fase \d|revisad[oa] por pares|publicad[oa] en Nature|no demuestra|todavía no|aún no|requiere|faltan?)/gi
  ];
  patterns.forEach(re=>{s=s.replace(re,'<strong>$1</strong>')});
  return s;
}

async function showArticle(date){
  const e=await loadEdition(date),r=e.report,b=e.bulletin,n=b.news.find(x=>x.n===e.featured_news);
  document.title=`${r.dossier_title} | RAS`; setMeta(e.seo.description);
  const imgs=r.images||[];
  const v2=r.model==='RAS-IA-MODELO-2.0'&&r.sections?.length===12;
  const source=(b.sources||[]).find(s=>Number(s.n)===Number(e.featured_news))?.text||'No consignada';
  $('#app').innerHTML=`<div class="article"><article class="article-main"><button class="btn" onclick="location.hash='#home'">← Volver al Blog</button><div class="date">${fmt(date)} · Informe Ampliatorio</div><div class="status-row"><span class="status-badge">${e.state||'Publicado'}</span><span>Noticia destacada N.º ${e.featured_news}</span></div><h1>${r.dossier_title}</h1><div class="tags">${e.categories.map(c=>`<button class="tag" onclick="selectCategory('${esc(c)}')">${c}</button>`).join('')}</div>${imgs[0]?.src?`<figure><img class="cover" src="${rel(date,imgs[0].src)}" alt="${escapeAttr(imgs[0].alt||r.dossier_title)}"><figcaption>${imgs[0].caption||''}</figcaption></figure>`:''}
  <section class="featured-summary">
    <div class="featured-meta">
      <div><span>Boletín</span><strong>${fmt(date)}</strong></div>
      <div><span>Ámbito</span><strong>${escapeHtml(n.country)}</strong></div>
      <div><span>Noticia</span><strong>N.º ${e.featured_news}</strong></div>
      <div><span>DOI</span><strong>${escapeHtml(r.doi||'No consignado')}</strong></div>
    </div>
    <div class="featured-source"><span>Fuente</span><strong>${escapeHtml(source)}</strong></div>
    <div class="featured-summary-body"><div class="summary-kicker">Resumen de la noticia destacada</div><p>${highlightSummary(n.body)}</p></div>
  </section>
  <section class="audio-box audio-report"><div><strong>🔊 ${v2?"Escuchar exposición magistral":"Escuchar resumen del Informe"}</strong><p>${v2?"Una clase breve y amena: descubre las ideas clave, las evidencias y sus límites.":"Una explicación breve y didáctica de lo esencial, con cifras, grado de avance y lo que todavía falta."}</p></div><div class="audio-actions"><button class="audio-btn" onclick="playReportAudio('${date}')">▶ Escuchar</button><button class="audio-btn secondary" onclick="pauseResumeRas()">⏯ Pausar / seguir</button><button class="audio-btn secondary" onclick="stopRasAudio()">■ Finalizar</button></div></section>
  ${v2?renderStructuredReport(r,imgs.slice(1))+reportContinuation(date):`${reportSections(r.text,imgs.slice(1,4))}${renderTable(r.tables)}<hr><h3>Fuentes y respaldo</h3><p><b>DOI:</b> ${r.doi||'No consignado'}</p><p><b>Documento fuente:</b> ${r.source_doc||''}</p>`}<h3>Compartir</h3><div class="share"><button class="tag" onclick="share('whatsapp')">WhatsApp</button><button class="tag" onclick="copyWhatsAppMessage()">Copiar para WhatsApp</button><button class="tag" onclick="share('facebook')">Facebook</button><button class="tag" onclick="share('instagram')">Instagram</button><button class="tag" onclick="share('tiktok')">TikTok</button><button class="tag" onclick="share('linkedin')">LinkedIn</button><button class="tag" onclick="nativeShare()">Compartir…</button></div><div id="waShareStatus" class="wa-share-status" role="status" aria-live="polite" hidden></div><h3>Seguir informándome</h3><div class="tags">${e.categories.map(c=>`<button class="tag" onclick="selectCategory('${esc(c)}')">Más de ${c}</button>`).join('')}</div></article><aside class="sidebar">
<div class="cta"><strong>Boletín del día</strong><p>Consulta las noticias de la edición y distingue la noticia seleccionada para este Informe.</p><button class="btn" onclick="location.hash='#edition=${date}'">Abrir Boletín</button></div>
<div class="cta action-card"><strong>🧭 Amplía otra noticia</strong><p>En cada Boletín Diario RAS se desarrolla un solo Informe Ampliatorio destacado. Puedes generar cualquiera de las otras noticias desde tu propia cuenta de ChatGPT.</p><label class="request-label" for="requestNewsArticle">Elige la noticia:</label><select class="request-select" id="requestNewsArticle">${b.news.map(x=>`<option value="${x.n}">N.º ${x.n} · ${x.title}</option>`).join('')}</select><p class="request-help">El botón copiará la solicitud <b>junto con el Boletín completo</b>. Al pegarla en ChatGPT, esa conversación conservará el boletín para que después puedas pedir otros números del mismo día.</p><button class="btn" onclick="copyFullRequest('${date}',document.getElementById('requestNewsArticle').value)">Copiar solicitud completa</button></div>
<div class="cta"><strong>Informes relacionados</strong><div class="related-meta">Hasta 20 · desplaza para explorar</div><div class="related-list related-scroll">${relatedReports(e,20).map(x=>`<button onclick="location.hash='#article=${x.date}'"><span>${x.title}</span><small>${fmt(x.date)}</small></button>`).join('')||'<p>No hay otros Informes relacionados todavía.</p>'}</div></div>
<div class="cta"><strong>Estado editorial</strong><p>${e.state||'Publicado'} · Informe asociado · SEO disponible.</p></div>
</aside></div>`
}

async function showEdition(date){
  const e=await loadEdition(date),b=e.bulletin;
  const srcMap=new Map((b.sources||[]).map(s=>[s.n,s.text]));
  $('#app').innerHTML=`<div class="article"><main class="article-main"><button class="btn" onclick="location.hash='#home'">← Volver al Blog</button><h1>Boletín RAS · ${fmt(date)}</h1><p>${b.date_label||''}</p><div id="editionNews">${b.news.slice(0,10).map(n=>`<section class="bulletin-news ${n.n===e.featured_news?'featured':''}"><b>${n.n}. ${n.country} — ${n.title}</b>${n.n===e.featured_news?' <span>⭐ Noticia destacada</span>':''}<p>${n.body}</p>${srcMap.get(n.n)?`<p class="news-source"><b>Fuente:</b> ${escapeHtml(srcMap.get(n.n))}</p>`:''}${n.n===e.featured_news?`<button class="btn" onclick="location.hash='#article=${date}'">Ver Informe Ampliatorio</button>`:''}</section>`).join('')}</div><nav id="editionPager" class="pagination" aria-label="Páginas del boletín"></nav><h3>Un día como hoy</h3><p>${b.day_today||''}</p><h3>Cita</h3><p>${b.quote||''}</p><p>${b.hashtags||''}</p></main><aside class="sidebar">
<div class="cta"><strong>Informe Ampliatorio del día</strong><p>De las noticias de este Boletín, una sola fue seleccionada como Informe Ampliatorio destacado.</p><button class="btn" onclick="location.hash='#article=${date}'">Ver Informe destacado</button></div>
<div class="cta action-card"><strong>🧭 ¿Quieres ampliar otra noticia?</strong><p>Elige la noticia que deseas desarrollar. La solicitud copiada incluirá automáticamente <b>todo este Boletín Diario</b>, con sus fuentes.</p><label class="request-label" for="requestNewsEdition">Elige la noticia:</label><select class="request-select" id="requestNewsEdition">${b.news.map(x=>`<option value="${x.n}">N.º ${x.n} · ${x.title}</option>`).join('')}</select><p class="request-help">Después de pegarla y generar el primer Informe, podrás seguir pidiendo otros números del mismo boletín sin volver a cargarlo.</p><button class="btn" onclick="copyFullRequest('${date}',document.getElementById('requestNewsEdition').value)">Copiar solicitud completa</button></div>
<div class="cta"><strong>Categorías del Informe destacado</strong><div class="tags">${e.categories.map(c=>`<button class="tag" onclick="selectCategory('${esc(c)}')">${c}</button>`).join('')}</div></div>
<div class="cta"><strong>Estado</strong><p>${e.state||'Publicado'} · Boletín completo · Informe Ampliatorio asociado.</p></div>
</aside></div>`
  const newsRoot=document.getElementById('editionNews'), pager=document.getElementById('editionPager');
  const total=b.news.length, pages=Math.ceil(total/10);
  if(pages>1){
    const draw=(p,scroll=false)=>{
      newsRoot.innerHTML=`${b.news.slice((p-1)*10,p*10).map(n=>`<section class="bulletin-news ${n.n===e.featured_news?'featured':''}"><b>${n.n}. ${n.country} — ${n.title}</b>${n.n===e.featured_news?' <span>⭐ Noticia destacada</span>':''}<p>${n.body}</p>${srcMap.get(n.n)?`<p class="news-source"><b>Fuente:</b> ${escapeHtml(srcMap.get(n.n))}</p>`:''}${n.n===e.featured_news?`<button class="btn" onclick="location.hash='#article=${date}'">Ver Informe Ampliatorio</button>`:''}</section>`).join('')}`;
      pager.replaceChildren();
      const status=document.createElement('p');
      status.setAttribute('aria-live','polite');
      status.style.flexBasis='100%';
      status.textContent='Noticias '+((p-1)*10+1)+'–'+Math.min(p*10,total)+' de '+total+' · Página '+p+' de '+pages;
      pager.append(status);
      const add=(label,target,disabled=false,current=false)=>{
        const btn=document.createElement('button');btn.type='button';btn.textContent=label;btn.disabled=disabled;
        if(current){btn.className='active-page';btn.setAttribute('aria-current','page');}
        btn.addEventListener('click',()=>draw(target,true));pager.append(btn);
      };
      add('Anterior',p-1,p===1);
      for(let k=1;k<=pages;k++)add(String(k),k,false,k===p);
      add('Siguiente',p+1,p===pages);
      if(scroll){newsRoot.scrollIntoView({block:'start'});pager.querySelector('[aria-current="page"]')?.focus({preventScroll:true});}
    };
    draw(1);
  } else {pager.hidden=true;}

}
async function loadEdition(date){
  const r=await fetch(`data/editions/${date}.json?v=20261216-editorial2`,{cache:'no-store'});
  if(!r.ok) throw new Error('No se pudo cargar la edición '+date+' ('+r.status+')');
  return await r.json();
}
function img(src,alt){return src?`<img src="${src}" alt="${escapeHtml(alt)}">`:`<div class="placeholder">RAS</div>`}
function rel(date,src){return src}
function short(s,n){return s.length>n?s.slice(0,n).trim()+'…':s}
function fmt(d){return new Date(d+'T12:00:00').toLocaleDateString('es-PE',{day:'numeric',month:'long',year:'numeric'})}
function esc(s){return s.replaceAll("'","\\'")}
function escapeHtml(s=''){return s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))}
function setMeta(desc){let m=document.querySelector('meta[name=description]'); if(m)m.content=desc}
function renderTable(ts){if(!ts||!ts.length)return '';return ts.map(rows=>`<table class="ras-table">${rows.map((r,i)=>`<tr>${r.map(c=>`<${i?'td':'th'}>${c}</${i?'td':'th'}>`).join('')}</tr>`).join('')}</table>`).join('')}
function currentArticleDate(){
  const m=location.hash.match(/#article=(\d{4}-\d{2}-\d{2})/);
  return m?m[1]:null;
}
function socialUrl(date,channel='default'){
  if(!date)return location.href;
  const base=`${location.origin}${location.pathname.replace(/index\.html$/,'')}`;
  const item=CATALOG.find(x=>x.date===date);
  // La versión por sí sola no garantiza que exista una página especial de Instagram.
  const instagramPath=`share/${date}/instagram/`;
  if(channel==='instagram' && item?.instagram_version && item?.instagram_path===instagramPath){
    return `${base}${instagramPath}?v=${item.instagram_version}`;
  }
  const whatsappVersion=item?.whatsapp_version;
  const whatsappPath=`share/${date}/whatsapp/`;
  const versionedWhatsAppPath=`${whatsappPath}v${whatsappVersion}/`;
  if(channel==='whatsapp' && Number.isInteger(whatsappVersion) && whatsappVersion>0 && [whatsappPath,versionedWhatsAppPath].includes(item?.whatsapp_path)){
    return `${base}${item.whatsapp_path}?v=${whatsappVersion}`;
  }
  const v=item?.social_version||1;
  return `${base}share/${date}/?v=${v}`;
}
function socialCopy(item,date,channel='default'){
  // Las tarjetas de Meta ya presentan imagen, titular y resumen.
  const invitation='Descubre el Informe Ampliatorio en Rumbo al Saber.';
  // Instagram escritorio puede omitir og:description. Conservar un extracto breve en el mensaje.
  if(channel==='instagram'){
    const excerpt=short((item?.seo?.description||item?.summary||'').trim(),220);
    return `${excerpt?excerpt+'\n\n':''}${invitation}\n${socialUrl(date,channel)}`;
  }
  const cats=(item?.categories||[]).slice(0,2).join(' · ');
  return `${channel==='whatsapp'?'':'💡 '}${item?.title||document.title}\n\n${short(item?.summary||'',260)}\n\n${cats?cats+'\n\n':''}Conoce el Informe Ampliatorio completo en Rumbo al Saber y sigue explorando contenidos relacionados.\n${socialUrl(date,channel)}`;
}
async function copySocialText(text){
  try{await navigator.clipboard.writeText(text);return true}catch(_){return false}
}
function showWhatsAppCopyStatus(text,copied){
  const panel=document.getElementById('waShareStatus');
  if(!panel)return;
  panel.hidden=false;
  panel.replaceChildren();
  const message=document.createElement('p');
  message.textContent=copied
    ? 'Mensaje copiado. Si WhatsApp no abre la selección de destinatarios, elige el chat manualmente y pega el mensaje (Ctrl+V o Pegar). Espera a que aparezca la vista previa antes de enviarlo.'
    : 'No se pudo copiar automáticamente. Copia el mensaje de este cuadro y pégalo en el chat de WhatsApp que ya tienes abierto.';
  panel.append(message);
  if(!copied){
    const field=document.createElement('textarea');
    field.readOnly=true;field.rows=5;field.value=text;
    field.setAttribute('aria-label','Mensaje completo para copiar a WhatsApp');
    panel.append(field);
    const select=document.createElement('button');
    select.type='button';select.className='btn';select.textContent='Seleccionar mensaje';
    select.onclick=()=>{field.focus();field.select();};
    panel.append(select);
  }
}
async function copyWhatsAppMessage(){
  const date=currentArticleDate(),item=date?CATALOG.find(x=>x.date===date):null;
  const text=socialCopy(item,date,'whatsapp'),copied=await copySocialText(text);
  showWhatsAppCopyStatus(text,copied);
}
function showInstagramCopyStatus(text,copied){
  const panel=document.getElementById('waShareStatus');
  if(!panel)return;
  panel.hidden=false;
  panel.replaceChildren();
  const message=document.createElement('p');
  message.textContent=copied
    ? 'Texto y enlace copiados. En Instagram, selecciona un chat privado o crea un borrador y pega el texto (Ctrl+V o Pegar). Una publicación requiere seleccionar su imagen antes de compartirla.'
    : 'Instagram se ha abierto, pero no se pudo copiar automáticamente. Copia este mensaje manualmente y pégalo en Instagram.';
  panel.append(message);
  const field=document.createElement('textarea');
  field.readOnly=true;field.rows=5;field.value=text;
  field.setAttribute('aria-label','Texto y enlace de RAS para Instagram');
  if(!copied)panel.append(field);
  const retry=document.createElement('button');
  retry.type='button';retry.className='btn';retry.textContent=copied?'Volver a copiar':'Seleccionar mensaje';
  retry.onclick=()=>{
    if(!copied){field.focus();field.select();return;}
    copySocialText(text).then(ok=>showInstagramCopyStatus(text,ok));
  };
  panel.append(retry);
}
async function share(net){
  const date=currentArticleDate();
  const item=date?CATALOG.find(x=>x.date===date):null;
  const url=socialUrl(date);
  const text=socialCopy(item,date,net);
  if(net==='facebook'){
    const copied=await copySocialText(text);
    if(copied) alert('Texto social y enlace RAS copiados. En Facebook, pégalos con Ctrl+V en “¿Qué estás pensando?” y espera a que aparezca la tarjeta antes de publicar.');
    window.open('https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url),'_blank','noopener');
    return;
  }
  if(net==='linkedin'){
    const copied=await copySocialText(text);
    if(copied) alert('Texto social RAS copiado. En LinkedIn, pégalo con Ctrl+V en el comentario de la publicación.');
    window.open('https://www.linkedin.com/sharing/share-offsite/?url='+encodeURIComponent(url),'_blank','noopener');
    return;
  }
  if(net==='whatsapp'){
    // Sin número preasignado; WhatsApp se encarga de la selección de chat.
    const target='https://wa.me/?text='+encodeURIComponent(text);
    const copying=copySocialText(text);
    window.open(target,'_blank','noopener');
    copying.then(copied=>showWhatsAppCopyStatus(text,copied));
    return;
  }
  if(net==='instagram'){
    // La acción específica abre Instagram, no el selector de aplicaciones de Windows.
    // Iniciar la copia y abrir la pestaña dentro del gesto de clic evita bloqueos por espera.
    const instagramText=socialCopy(item,date,'instagram');
    const copying=copySocialText(instagramText);
    window.open('https://www.instagram.com/','_blank','noopener');
    copying.then(copied=>showInstagramCopyStatus(instagramText,copied));
    return;
  }
  if(net==='tiktok'){
    if(navigator.share){
      try{await navigator.share({title:item?.title||document.title,text:text,url:url});return}catch(_){}
    }
    await copySocialText(text);
    window.open('https://www.tiktok.com/','_blank','noopener');
    alert('Texto y enlace copiados. Pégalos en TikTok.');
  }
}
function nativeShare(){
  const date=currentArticleDate(),item=date?CATALOG.find(x=>x.date===date):null,url=socialUrl(date),text=socialCopy(item,date);
  if(navigator.share)navigator.share({title:item?.title||document.title,text,url});
  else copySocialText(text);
}
init();
