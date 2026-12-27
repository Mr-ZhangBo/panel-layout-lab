'use strict';
const get = id=>document.getElementById(id);
const ids=['width','height','margin','gap'];
const shapes=[...document.querySelectorAll('[data-layout]')];
const label=n=>String(n).padStart(2,'0');
const art=get('art');
const palette=['#173b39','#ce6039','#1d5058','#405775','#995141','#56837b','#3c4760'];
let mode='rows', current=1, sheet;

function diagram() {
  const {width,height,panels}=sheet;
  art.setAttribute('viewBox',[0,0,width,height].join(' '));
  const ratio=width/height;
  const cap=matchMedia("(max-width:600px)").matches ? 390 : 460;
  art.setAttribute('width',Math.min(540,cap*ratio));
  art.setAttribute('height',Math.min(cap,540/ratio));
  art.setAttribute('aria-label',panels.length+' frames on a '+width+' by '+height+' sheet');
  const rows = panels.map(p=>{
    const active=p.id===current, color=active?'#e64d23':palette[p.id-1];
    const q=Panels.fit(p);
    const unit=Math.min(p.w,p.h);
    const point=Math.min(unit*.32,Math.max(width,height)*.05);
    const inset=get('inset').checked ?
      '<rect x="'+q.x+'" y="'+q.y+'" width="'+q.w+'" height="'+q.h+'" stroke="#fff" fill="none" stroke-width="1.4" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>' : '';
    // Abstract paper cutouts stay inside the bounds of each nested SVG.
    const ax=.28+(p.id%4)*.135, ay=.25+(p.id%3)*.06;
    return `<g data-panel="${p.id}"><svg x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" overflow="hidden">
      <rect width="100%" height="100%" fill="${color}"/>
      <circle cx="${p.w*ax}" cy="${p.h*ay}" r="${unit*.165}" fill="#fff" opacity=".23"/>
      <circle cx="${p.w*ax}" cy="${p.h*1.11}" r="${Math.max(unit*.61,p.h*.56)}" fill="#fff" opacity=".12"/>
      <text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" fill="#fff" font-family="monospace" font-size="${point}" font-weight="bold">${label(p.id)}</text></svg>${inset}</g>`;
  });
  art.innerHTML=rows.join('');
}
function pick(id) {
  current=id;
  const p=sheet.panels[id-1], f=Panels.fit(p);
  const saved = 100*f.w*f.h/(p.w*p.h);
  get('selected').textContent='Frame '+label(id)+' · '+p.w+' × '+p.h+' px';
  get('fitTitle').textContent='9∶16 fit · Frame '+label(id);
  get('fitNote').textContent=f.w+' × '+f.h+' px at ('+f.x+', '+f.y+'). A centred portrait fills '+saved.toFixed(1)+'% of this panel. The remaining space is padding.';
  [...get('numbers').rows].forEach((row,i)=>{
    row.classList.toggle('chosen',i===id-1);
    row.querySelector('button').setAttribute('aria-pressed',i===id-1);
  });
  diagram();
}
function paint() {
  shapes.forEach(b=>b.setAttribute('aria-pressed',b.dataset.layout===mode));
  const config=Object.fromEntries(ids.map(k=>[k,get(k).valueAsNumber]));
  try {
    sheet=Panels.build({...config,mode});
  } catch(e) {
    if (!(e instanceof RangeError)) throw e;
    sheet=null;
    get('validation').textContent=e.message;
    get('dimensions').textContent='Check dimensions';
    get('numbers').replaceChildren();
    art.replaceChildren();
    get('fitTitle').textContent='Preview unavailable';
    get('selected').textContent='Adjust the values';
    get('fitNote').textContent='';
    get('csv').disabled=get('svg').disabled=true;
    return;
  }
  get('csv').disabled=get('svg').disabled=false;
  get('validation').textContent='';
  get('dimensions').textContent=sheet.width+' × '+sheet.height;
  get('numbers').innerHTML=sheet.panels.map(p=>
    `<tr data-panel="${p.id}"><td><button aria-label="Inspect panel ${p.id}">${label(p.id)}</button></td><td>${p.x}</td><td>${p.y}</td><td>${p.w}</td><td>${p.h}</td></tr>`
  ).join('');
  pick(current<=sheet.panels.length?current:1);
}
function size() {
  if(get('preset').value==='custom') return;
  [get('width').value,get('height').value]=get('preset').value.split('x');
  paint();
}
get('preset').addEventListener('change',size);
for(const k of ids) get(k).addEventListener('input',()=>{
  if(k==='height'||k==='width')get('preset').value='custom';
  paint();
});
get('inset').addEventListener('change',()=>{if(sheet)diagram()});
for(const el of [get('numbers'),art]) el.addEventListener('click',e=>{
  const cell=e.target.closest('[data-panel]');
  if(cell && sheet)pick(Number(cell.dataset.panel));
});
for(const b of shapes)b.addEventListener('click',()=>{
  mode=b.dataset.layout;
  current=1;
  paint();
});
get('reset').addEventListener('click',()=>{
  mode='rows'; current=1;
  get('width').value=1080;get('height').value=1920;
  get('gap').value=18;get('margin').value=36;
  get('preset').value='1080x1920';get('inset').checked=false;
  paint();
});
function save(ext,type,data) {
  const url=URL.createObjectURL(new Blob([data],{type}));
  const a=document.createElement('a');
  a.href=url;
  a.download=sheet.mode+'-'+sheet.width+'x'+sheet.height+'.'+ext;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),5000);
}
get('csv').addEventListener('click',()=>save('csv','text/csv',Panels.csv(sheet)));
get('svg').addEventListener('click',()=>save('svg','image/svg+xml',Panels.guide(sheet,get('inset').checked)));
paint();
