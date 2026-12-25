/* 线粒体养成 — 健康习惯养成与跟练工作台
 * 海盐奶芙色卡：#90ACF4 #FFF2BA #F9B2AC #FAC596
 * 纯前端，localStorage 持久化，版本号递增用于缓存破坏。 */
const DB_KEY = 'mito_db_v1';
const RAW_KEY = 'mito_db_v1__raw';   // 无法解析的旧数据留档，绝不覆盖
let loadIssue = null;                // 读取异常信息 {reason, raw}
const VERSION = '20261225d';

const METRICS = {
  morning:{label:'体重（早）',unit:'斤',color:'blue',colorVar:'#90ACF4',dark:'#6B8BD9'},
  evening:{label:'体重（晚）',unit:'斤',color:'navy',colorVar:'#6B8BD9',dark:'#4A6BB5'},
  waist:{label:'腰围',unit:'mm',color:'peach',colorVar:'#FAC596',dark:'#E4A774'},
  belly:{label:'肚围',unit:'mm',color:'pink',colorVar:'#F9B2AC',dark:'#E08F88'}
};

const PALETTE = [
  'linear-gradient(135deg,#90ACF4,#6B8BD9)',
  'linear-gradient(135deg,#F9B2AC,#E08F88)',
  'linear-gradient(135deg,#FAC596,#E4A774)',
  'linear-gradient(135deg,#FFF2BA,#F7E6A0)',
  'linear-gradient(135deg,#A8C6FA,#90ACF4)',
  'linear-gradient(135deg,#FBCFB6,#F9B2AC)'
];

function cn(n){
  const c=['零','一','二','三','四','五','六','七','八','九','十'];
  if(n<=10)return n===10?'十':c[n];
  if(n<20)return '十'+(n===10?'':c[n-10]);
  if(n<100){const t=Math.floor(n/10),o=n%10;return c[t]+'十'+(o?c[o]:'');}
  return ''+n;
}
function todayStr(){
  const d=new Date();
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function $(id){return document.getElementById(id);}
function parseDate(s){const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d);}
function dayDiff(a,b){return Math.round((parseDate(b)-parseDate(a))/(1000*60*60*24));}

/* ---------- 数据层 ---------- */
function defaultDB(){
  return {
    metrics:{
      morning:{label:'体重（早）',unit:'斤',records:[]},
      evening:{label:'体重（晚）',unit:'斤',records:[]},
      waist:{label:'腰围',unit:'mm',records:[]},
      belly:{label:'肚围',unit:'mm',records:[]}
    },
    bubbles:[
      {id:'shugui',title:'叔贵内脏脂肪消除',hasPractice:false,checkins:{},notes:{}},
      {id:'vacuum',title:'真空腹',hasPractice:true,
        practice:{cd1:10,cd2:15,groups:3},checkins:{},notes:{}}
    ]
  };
}
/* ---------- 记录字段归一化：兼容历史各种写法，绝不改动原始存储 ---------- */
function normDate(s){
  s=String(s==null?'':s).trim();
  let m=s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/);
  if(m)return m[1]+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[3]).slice(-2);
  if(/^\d{8}$/.test(s))return s.slice(0,4)+'-'+s.slice(4,6)+'-'+s.slice(6,8);
  return '';
}
// 把各种历史字段写法统一成 {date, value}，无法识别的项丢弃（不写回存储）
function normRecords(arr){
  if(!Array.isArray(arr))return [];
  const out=[];
  arr.forEach(x=>{
    if(!x||typeof x!=='object')return;
    let d=x.date!==undefined?x.date:(x.d!==undefined?x.d:(x.day!==undefined?x.day:(x.ymd!==undefined?x.ymd:(x.dateStr!==undefined?x.dateStr:''))));
    d=normDate(d);
    if(!d)return;
    let v=x.value;
    if(v===undefined)v=x.v;
    if(v===undefined)v=x.val;
    if(v===undefined)v=x.weight;
    if(v===undefined)v=x.num;
    if(typeof v==='string')v=parseFloat(v);
    if(typeof v!=='number'||!isFinite(v))return;
    out.push({date:d, value:v});
  });
  const map={};
  out.forEach(r=>{map[r.date]=r;});
  return Object.keys(map).sort().map(k=>map[k]);
}
function fmtNum(v,digits){
  const n=Number(v);
  return isFinite(n)?n.toFixed(digits):'—';
}

function loadDB(){
  let raw = null;
  try{ raw = localStorage.getItem(DB_KEY); }catch(e){ return defaultDB(); }
  if(!raw)return defaultDB();
  let r = null;
  try{ r = JSON.parse(raw); }catch(e){ markLoadIssue('JSON 解析失败', raw); return defaultDB(); }
  if(!r || typeof r!=='object'){ markLoadIssue('内容不是有效对象', raw); return defaultDB(); }
  try{
    // 迁移：旧版单一体重 → 四种指标（归入体重早）
    if(r.weight && Array.isArray(r.weight.records) && !r.metrics){
      r.metrics = {
        morning:{label:'体重（早）',unit:'斤',records:r.weight.records.map(x=>({...x}))},
        evening:{label:'体重（晚）',unit:'斤',records:[]},
        waist:{label:'腰围',unit:'mm',records:[]},
        belly:{label:'肚围',unit:'mm',records:[]}
      };
      delete r.weight;
      localStorage.setItem(DB_KEY, JSON.stringify(r));
    }
    if(r.bubbles && Array.isArray(r.bubbles)){
      // 迁移：真空腹早期版本固化为固定 steps，导致「组数」失效、设置面板被隐藏。
      // 若仍是默认标准序列（无用户自定义图片/偏离），恢复为动态组数生成。
      r.bubbles.forEach(b=>{
        if(b.id==='vacuum' && b.practice && Array.isArray(b.practice.steps)){
          const isDefault = b.practice.steps.length && b.practice.steps.every(s=>!s.img) &&
            b.practice.steps.some(s=>/第一组|深吸一口气|保持吸气|休息/.test(s.text||''));
          if(isDefault) delete b.practice.steps;
        }
      });
      localStorage.setItem(DB_KEY, JSON.stringify(r));
    }
  }catch(e){
    markLoadIssue('迁移过程出错', raw);
    return defaultDB();
  }
  // 记录字段归一化：旧数据可能用 d/v、day/val 等写法，统一成 {date,value}
  if(r.metrics && typeof r.metrics==='object'){
    Object.keys(r.metrics).forEach(k=>{
      const it=r.metrics[k];
      if(!it||typeof it!=='object')return;
      if(!Array.isArray(it.records))it.records=[];
      it.records=normRecords(it.records);
    });
  }
  if(r.bubbles && r.metrics)return r;
  // 结构不完整：不静默丢弃，把原始内容留档后再用默认值
  markLoadIssue('数据结构不完整（缺少 bubbles 或 metrics）', raw);
  return defaultDB();
}
// 记录读取异常，并把原始字符串另存一份，绝不覆盖丢失
function markLoadIssue(reason, raw){
  loadIssue = {reason:reason, raw:raw};
  try{
    if(raw && !localStorage.getItem(RAW_KEY)) localStorage.setItem(RAW_KEY, raw);
  }catch(e){}
}
function saveDB(){localStorage.setItem(DB_KEY,JSON.stringify(db));}
// 取原始留档（可能是无法解析的旧数据）
function getRawBackup(){
  try{ return localStorage.getItem(RAW_KEY) || (loadIssue && loadIssue.raw) || null; }catch(e){ return null; }
}

let db = loadDB();
let currentMetric = 'morning';

function bubbleColor(i){return PALETTE[i%PALETTE.length];}

/* ---------- toast ---------- */
let toastTimer=null;
function toast(msg){
  const t=$('toast');t.textContent=msg;t.classList.add('show');
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),1600);
}

/* ---------- 身体数据模块 ---------- */
function upsertMetric(key,date,value){
  const m=db.metrics[key];
  m.records = m.records.filter(r=>r.date!==date);
  m.records.push({date,value:Number(value)});
  m.records.sort((a,b)=>a.date<b.date?-1:1);
  saveDB();
}
function deleteMetric(key,date){
  db.metrics[key].records = db.metrics[key].records.filter(r=>r.date!==date);
  saveDB();
}

function renderMetricTabs(){
  const box=$('metric-tabs');
  box.innerHTML=Object.keys(METRICS).map(k=>{
    const m=METRICS[k],active=k===currentMetric?'active '+m.color:'';
    return `<div class="metric-tab ${active}" data-k="${k}">${m.label}</div>`;
  }).join('');
  box.querySelectorAll('.metric-tab').forEach(el=>el.onclick=()=>{
    currentMetric=el.dataset.k;renderMetricModule();
  });
}

// 各渲染环节互相隔离：任何一个出错都不影响其余部分（避免整页空白）
function safeRender(name,fn){
  try{ fn(); }catch(e){ console.error('[render:'+name+']',e); }
}
function renderMetricModule(){
  safeRender('tabs',renderMetricTabs);
  const m=METRICS[currentMetric]||METRICS.morning;
  try{
    $('m-unit').textContent=m.unit;
    $('m-add').textContent=editingKey?'保存修改':'添加';
    if(!editingKey){$('m-date').value=todayStr();$('m-value').value='';}
  }catch(e){console.error('[render:head]',e);}
  safeRender('stats',renderMetricStats);
  safeRender('chart',renderGlobalChart);
  safeRender('list',renderMetricList);
}

function renderMetricStats(){
  const box=$('metric-stats');
  const m=METRICS[currentMetric]||{unit:''};
  const mm=db.metrics[currentMetric]||{records:[]};
  const recs=Array.isArray(mm.records)?mm.records:[];
  if(recs.length===0){
    box.innerHTML='<div class="stat"><div class="k">最新</div><div class="v">—</div></div>'+
      '<div class="stat"><div class="k">记录次数</div><div class="v">0</div></div>'+
      '<div class="stat"><div class="k">较首次</div><div class="v">—</div></div>';
    return;
  }
  const first=Number(recs[0]&&recs[0].value), last=Number(recs[recs.length-1]&&recs[recs.length-1].value);
  const ok=isFinite(first)&&isFinite(last);
  const d=ok?last-first:0;
  const cls=ok?(d>0?'up':(d<0?'down':'')):'', sign=ok?(d>0?'+':(d<0?'':'')):'';
  const lastTxt=ok?last.toFixed(1):'—';
  const dTxt=ok?(sign+d.toFixed(1)):'—';
  box.innerHTML=
    `<div class="stat"><div class="k">最新</div><div class="v">${lastTxt}<span class="unit">${m.unit}</span></div></div>`+
    `<div class="stat"><div class="k">记录次数</div><div class="v">${recs.length}</div></div>`+
    `<div class="stat"><div class="k">较首次</div><div class="v ${cls}">${dTxt}<span class="unit">${m.unit}</span></div></div>`;
}

function renderGlobalChart(){
  const allRecs=Object.keys(METRICS).flatMap(k=>{
    const it=db.metrics[k]||{};
    const rs=Array.isArray(it.records)?it.records:[];
    return rs.filter(r=>r&&r.date&&isFinite(Number(r.value)))
             .map(r=>({...r,value:Number(r.value),key:k}));
  });
  const box=$('global-chart');
  const titleEl=$('global-chart-title');
  if(allRecs.length<2){
    if(titleEl)titleEl.textContent='📈 变化曲线';
    box.innerHTML='<div class="empty">至少 2 条记录才能生成变化曲线</div>';
    return;
  }
  const minDate=allRecs.reduce((a,b)=>a.date<b.date?a:b).date;
  const maxDate=allRecs.reduce((a,b)=>a.date>b.date?a:b).date;
  const totalDays=Math.max(1,dayDiff(minDate,maxDate));
  if(titleEl)titleEl.textContent='📈 变化曲线 近'+(totalDays+1)+'天';

  const vals=allRecs.map(r=>r.value);
  let minV=Math.min(...vals),maxV=Math.max(...vals);
  const padV=(maxV-minV)*0.15||1; minV-=padV; maxV+=padV;
  const range=(maxV-minV)||1;

  const w=320,h=220,legendH=46,topPad=50,bottomPad=26,leftPad=34,rightPad=14;
  const chartH=h-topPad-bottomPad;
  function xOf(date){return leftPad+(w-leftPad-rightPad)*(dayDiff(minDate,date)/totalDays);}
  function yOf(v){return topPad+chartH-(chartH*((v-minV)/range));}

  let svg=`<svg viewBox="0 0 ${w} ${h}" class="chart-svg global-chart-svg">`;
  // 水平网格线 + y 轴标签
  [minV,(minV+maxV)/2,maxV].forEach(v=>{
    const y=yOf(v);
    svg+=`<line x1="${leftPad}" y1="${y}" x2="${w-rightPad}" y2="${y}" class="grid"/>`;
    svg+=`<text x="2" y="${y+3}" class="axis">${Number(v.toFixed(1))}</text>`;
  });
  // 图例
  const legendItems=[
    {k:'morning',x:leftPad,y:18},{k:'waist',x:leftPad+148,y:18},
    {k:'evening',x:leftPad,y:38},{k:'belly',x:leftPad+148,y:38}
  ];
  legendItems.forEach(item=>{
    const m=METRICS[item.k];
    const isDashed=item.k==='evening'||item.k==='belly';
    svg+=`<line x1="${item.x}" y1="${item.y}" x2="${item.x+16}" y2="${item.y}" stroke="${m.colorVar}" stroke-width="2.8" ${isDashed?'stroke-dasharray="5 4"':''} stroke-linecap="round"/>`;
    svg+=`<text x="${item.x+22}" y="${item.y+4}" class="legend-text">${m.label}</text>`;
  });
  // 各指标折线
  Object.keys(METRICS).forEach(k=>{
    const recs=db.metrics[k].records;
    if(recs.length===0)return;
    const m=METRICS[k];
    const isDashed=k==='evening'||k==='belly';
    for(let i=0;i<recs.length-1;i++){
      const r1=recs[i],r2=recs[i+1];
      const gap=dayDiff(r1.date,r2.date);
      const dashClass=gap>1||isDashed?' class="line dashed"':' class="line"';
      svg+=`<line x1="${xOf(r1.date)}" y1="${yOf(r1.value)}" x2="${xOf(r2.date)}" y2="${yOf(r2.value)}"${dashClass} style="stroke:${m.colorVar}"/>`;
    }
    recs.forEach(r=>{
      svg+=`<circle cx="${xOf(r.date)}" cy="${yOf(r.value)}" r="3.2" fill="#fff" stroke="${m.colorVar}" stroke-width="2"/>`;
    });
  });
  // x 轴首末日期
  svg+=`<text x="${xOf(minDate)}" y="${h-8}" class="axis">${minDate.slice(5)}</text>`;
  svg+=`<text x="${xOf(maxDate)}" y="${h-8}" text-anchor="end" class="axis">${maxDate.slice(5)}</text>`;
  svg+=`</svg>`;
  box.innerHTML=svg;
}

function renderMetricList(){
  const metric=db.metrics[currentMetric]||{records:[]};
  const recs=Array.isArray(metric.records)?metric.records:[];
  const box=$('metric-list');
  const m=METRICS[currentMetric]||{unit:''};
  if(recs.length===0){box.innerHTML='<div class="empty">还没有记录，添加第一条吧</div>';return;}
  const digits=(currentMetric==='waist'||currentMetric==='belly')?0:1;
  box.innerHTML=recs.slice().reverse().map(r=>{
    const ds=(r&&r.date)?String(r.date):'';
    return `<div class="mrow">
       <span class="date">${escapeHtml(ds.length>=10?ds.slice(5):(ds||'—'))}</span>
       <span class="val">${fmtNum(r&&r.value,digits)}<span class="unit">${m.unit}</span></span>
       <button class="edit" data-d="${escapeHtml(ds)}">改</button>
       <button class="del" data-d="${escapeHtml(ds)}">✕</button>
     </div>`;
  }).join('');
  box.querySelectorAll('.del').forEach(b=>b.onclick=()=>{deleteMetric(currentMetric,b.dataset.d);renderMetricModule();toast('已删除');});
  box.querySelectorAll('.edit').forEach(b=>b.onclick=()=>{
    const r=db.metrics[currentMetric].records.find(x=>x.date===b.dataset.d);if(!r)return;
    $('m-date').value=r.date;$('m-value').value=r.value;
    editingKey=r.date;$('m-add').textContent='保存修改';
  });
}
function escapeHtml(s){return s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}

let editingKey=null;
function onMetricAdd(){
  const date=$('m-date').value||todayStr();
  const v=parseFloat($('m-value').value);
  if(!date||isNaN(v)){toast('请填写日期和数值');return;}
  if(editingKey && editingKey!==date)deleteMetric(currentMetric,editingKey);
  upsertMetric(currentMetric,date,v);
  editingKey=null;$('m-add').textContent='添加';
  $('m-date').value=todayStr();$('m-value').value='';
  renderMetricModule();toast('已记录');
}

/* ---------- 加速带 ---------- */
function totalCheckins(b){return Object.values(b.checkins).filter(Boolean).length;}
function activeBubbles(){return db.bubbles.filter(b=>!b.archived);}
function archBubbles(){return db.bubbles.filter(b=>b.archived);}

function renderBelt(){
  const belt=$('belt');
  const active=activeBubbles();
  const archived=archBubbles();
  let html=active.map((b,i)=>
    `<div class="bubble" data-id="${b.id}" style="background:${bubbleColor(i)}">
       <button class="del-b" data-id="${b.id}" title="删除">✕</button>
       <div class="bt">${escapeHtml(b.title)}</div>
       <div class="bc">打卡 <b>${totalCheckins(b)}</b> 次</div>
     </div>`).join('');
  html+=`<div class="bubble add" id="add-bubble">+</div>`;
  if(archived.length){
    html+=`<div class="belt-archive" id="belt-archive">
      <div class="ba-head"><span>📦 整理箱</span><b>${archived.length}</b></div>
      <div class="ba-list">
        ${archived.map(b=>`<div class="ba-item" data-id="${b.id}">
            <span class="ba-title">${escapeHtml(b.title)}</span>
            <button class="ba-restore" data-id="${b.id}" type="button">放回</button>
          </div>`).join('')}
      </div>
    </div>`;
  }
  belt.innerHTML=html;

  belt.querySelectorAll('.bubble:not(.add)').forEach(el=>{
    el.onclick=(e)=>{if(e.target.classList.contains('del-b'))return;openBubble(el.dataset.id);};
  });
  belt.querySelectorAll('.del-b').forEach(b=>b.onclick=(e)=>{
    e.stopPropagation();
    const t=(db.bubbles.find(x=>x.id===b.dataset.id)||{}).title||'';
    if(confirm('删除气泡「'+t+'」？删除后打卡记录也会一起消失')){
      db.bubbles=db.bubbles.filter(x=>x.id!==b.dataset.id);saveDB();renderBelt();toast('已删除');
    }
  });
  belt.querySelectorAll('.ba-item').forEach(el=>{
    el.onclick=(e)=>{if(e.target.classList.contains('ba-restore'))return;openBubble(el.dataset.id);};
  });
  belt.querySelectorAll('.ba-restore').forEach(btn=>btn.onclick=(e)=>{
    e.stopPropagation();setArchived(btn.dataset.id,false);
  });
  $('add-bubble').onclick=openAddModal;
}

/* 传送带：排序 / 归档 */
function moveBubble(id,dir){
  const active=activeBubbles();
  const i=active.findIndex(b=>b.id===id);
  const j=i+dir;
  if(i<0||j<0||j>=active.length)return false;
  const a=db.bubbles.indexOf(active[i]);
  const b=db.bubbles.indexOf(active[j]);
  if(a<0||b<0)return false;
  const tmp=db.bubbles[a];db.bubbles[a]=db.bubbles[b];db.bubbles[b]=tmp;
  saveDB();renderBelt();renderBdOps();
  return true;
}
function setArchived(id,flag){
  const b=db.bubbles.find(x=>x.id===id);if(!b)return;
  if(flag)b.archived=true;else delete b.archived;
  saveDB();renderBelt();renderBdOps();
  toast(flag?'已归档，滑到传送带末尾的整理箱可找回':'已放回传送带');
}
function renderBdOps(){
  const b=curBubble;if(!b)return;
  const prev=$('bd-prev'),next=$('bd-next'),arc=$('bd-archive');
  if(!prev||!next||!arc)return;
  const active=activeBubbles();
  const i=active.findIndex(x=>x.id===b.id);
  prev.disabled=!!b.archived||i<=0;
  next.disabled=!!b.archived||i<0||i>=active.length-1;
  arc.textContent=b.archived?'放回传送带':'归档到整理箱';
  arc.classList.toggle('restore',!!b.archived);
}

/* ---------- 气泡详情 ---------- */
let curBubble=null, calView=null, selectedDate=null;

function openBubble(id){
  curBubble=db.bubbles.find(b=>b.id===id);if(!curBubble)return;
  const now=new Date();
  calView={y:now.getFullYear(),m:now.getMonth()};
  selectedDate=todayStr();
  $('bd-title').textContent=curBubble.title;
  $('bd-sub').textContent=curBubble.hasPractice?'打卡 · 日历 · 备注 · 跟练助手':'打卡 · 日历 · 备注';
  $('bd-practice').classList.toggle('hidden',!curBubble.hasPractice);
  stopPractice();
  renderBubbleDetail();
  $('bubble-detail').classList.remove('hidden');
}
function closeBubble(){$('bubble-detail').classList.add('hidden');stopPractice();curBubble=null;}

function renderBubbleDetail(){
  const b=curBubble;if(!b)return;
  const done=!!b.checkins[todayStr()];
  const btn=$('bd-checkin');
  btn.textContent=done?'今日已打卡 ✓ 点击取消':'打卡（今日）';
  btn.classList.toggle('done',done);
  $('bd-total').innerHTML='总计打卡 <b>'+totalCheckins(b)+'</b> 次';
  renderCalendar();
  renderNote();
  if(b.hasPractice)renderPracticeSettings();
  renderBdOps();
}

function toggleCheckin(date){
  const b=curBubble;
  if(b.checkins[date])delete b.checkins[date];else b.checkins[date]=true;
  saveDB();renderBelt();renderBubbleDetail();
}

function renderCalendar(){
  const b=curBubble;if(!b)return;
  const {y,m}=calView;
  $('cal-title').textContent=y+'年'+(m+1)+'月';
  const first=new Date(y,m,1).getDay();
  const days=new Date(y,m+1,0).getDate();
  const wd=['日','一','二','三','四','五','六'];
  let html=wd.map(d=>`<div class="wd">${d}</div>`).join('');
  for(let i=0;i<first;i++)html+='<div></div>';
  const t=todayStr();
  for(let d=1;d<=days;d++){
    const key=`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const cls=['cal-day'];
    if(b.checkins[key])cls.push('checked');
    if(key===t)cls.push('today');
    if(key===selectedDate)cls.push('selected');
    html+=`<div class="${cls.join(' ')}" data-k="${key}">${d}</div>`;
  }
  const cal=$('bd-calendar');cal.innerHTML=html;
  cal.querySelectorAll('.cal-day').forEach(el=>el.onclick=()=>{
    selectedDate=el.dataset.k;toggleCheckin(selectedDate);
  });
}

function renderNote(){
  const b=curBubble;if(!b)return;
  $('bd-note-label').textContent='备注';
  $('bd-note').value=b.notes[selectedDate]||'';
}
function onNoteInput(){
  if(!curBubble)return;
  curBubble.notes[selectedDate]=$('bd-note').value;
  saveDB();
}

/* ---------- 跟练助手 ---------- */
let prac={active:false,seq:[],idx:0,counting:false,timer:null};

function defaultVacuumSteps(g,cd1,cd2){
  const seq=[{type:'line',text:'开始'}];
  for(let i=1;i<=g;i++){
    seq.push({type:'line',text:'第'+cn(i)+'组',group:true});
    seq.push({type:'line',text:'深吸一口气，肋骨像伞一样张开'});
    seq.push({type:'line',text:'吸到胸腔 背部 腹腔'});
    seq.push({type:'line',text:'慢慢用嘴吐气，肋骨像伞一样收拢'});
    seq.push({type:'line',text:'想象排尽体内所有空气，呈真空态'});
    seq.push({type:'line',text:'屏气，做吸气动作，想象把肚脐眼吸到嗓子眼'});
    seq.push({type:'line',cd:cd1,text:'骨盆微微后卷，保持吸气'+cd1+'秒'});
    seq.push({type:'line',cd:cd2,text:'休息'+cd2+'秒'});
  }
  seq.push({type:'end',text:'结束 · 完成'});
  return seq;
}
// 保证步骤序列末尾有且只有一个「结束行」，缺失时自动补（自愈旧数据）
function ensureEndRow(steps){
  let endText='结束 · 完成';
  const res=[];
  for(const s of (steps||[])){
    if(s.type==='end'){ if(s.text) endText=s.text; continue; }
    res.push({...s});
  }
  res.push({type:'end',text:endText});
  return res;
}
// 归一化旧数据中的 type:'cd'（+ 兼容 cd:1/2 标记）为多秒数字段
function normSteps(steps,b){
  return steps.map(s=>{
    s={...s};
    if(s.type==='cd'){
      s.type='line';
      s.cd = s.cd===2 ? (b.practice.cd2||15) : (b.practice.cd1||10);
    }
    if(s.type==='line' && (s.cd===1||s.cd===2)) s.cd = s.cd===2 ? (b.practice.cd2||15) : (b.practice.cd1||10);
    return s;
  });
}
function getSteps(b){
  if(b.practice.steps && b.practice.steps.length)return ensureEndRow(normSteps(b.practice.steps,b));
  // 无自定义步骤时，按组数回退到标准真空腹序列（保证有内容可练）
  return defaultVacuumSteps(b.practice.groups||3, b.practice.cd1||10, b.practice.cd2||15);
}
function renderPracticeSettings(){
  const b=curBubble;if(!b||!b.practice)return;
  // 自定义步骤的气泡：每行自己设倒计时，隐藏全局「保持吸气/休息/组数」设置
  const custom=!!(b.practice.steps && b.practice.steps.length);
  $('prac-settings').classList.toggle('hidden',custom);
  if(!custom){
    $('set-cd1').value=b.practice.cd1;
    $('set-cd2').value=b.practice.cd2;
    $('set-groups').value=b.practice.groups;
  }
}
function startPractice(){
  const b=curBubble;if(!b||!b.hasPractice)return;
  prac.active=true;prac.seq=getSteps(b).map(s=>({...s}));prac.idx=0;prac.counting=false;
  hideCd();
  showPracLine();
}
function stopPractice(){
  prac.active=false;prac.seq=[];prac.idx=0;prac.counting=false;
  if(prac.timer){clearInterval(prac.timer);prac.timer=null;}
  hideCd();
}
function showPracLine(){
  const item=prac.seq[prac.idx];
  const card=$('prac-card');
  card.classList.toggle('group',!!item.group);
  card.classList.remove('locked');
  // 渲染：纯文字，或 图片+文字
  let html='';
  if(item.img){
    html+='<img class="prac-img" src="'+item.img+'" alt="">';
    if(item.text)html+='<div class="prac-txt">'+escapeHtml(item.text)+'</div>';
  }else{
    html+=escapeHtml(item.text);
  }
  $('prac-line').innerHTML=html;
  $('prac-hint').textContent='点击继续';
  if(item.cd && item.cd>0){startCountdown(item.cd,item.text);}
  if(item.type==='end'){$('prac-hint').textContent='点击重新开始';}
}
function onPracCard(){
  if(prac.counting)return;
  if(!prac.active){startPractice();return;}   // 首点击启动跟练
  const item=prac.seq[prac.idx];
  if(item.type==='end'){startPractice();return;}
  prac.idx++;
  showPracLine();
}
function startCountdown(total,tip){
  let remain=total;
  prac.counting=true;
  const card=$('prac-card');card.classList.add('locked');
  $('prac-hint').textContent='倒计时进行中…';
  const ov=$('cd-overlay');
  ov.classList.remove('hidden');
  $('cd-tip').textContent=tip||'倒计时';
  const ring=$('cd-ring'),num=$('cd-num');
  const paint=()=>{
    num.textContent=remain;
    ring.style.setProperty('--p',(remain/total*360)+'deg');
  };
  paint();
  prac.timer=setInterval(()=>{
    remain--;
    if(remain<=0){
      clearInterval(prac.timer);prac.timer=null;
      prac.counting=false;
      hideCd();
      $('prac-hint').textContent='点击继续';
      return;
    }
    paint();
  },1000);
}
function hideCd(){$('cd-overlay').classList.add('hidden');}

function savePracticeSettings(){
  const b=curBubble;if(!b||!b.practice)return;
  b.practice.cd1=Math.max(1,parseInt($('set-cd1').value)||10);
  b.practice.cd2=Math.max(1,parseInt($('set-cd2').value)||15);
  b.practice.groups=Math.max(1,parseInt($('set-groups').value)||3);
  saveDB();
  toast('跟练设置已保存');
}

/* ---------- 跟练内容编辑（图文步骤） ---------- */
let editSteps=null;
function openEditSteps(){
  const b=curBubble;if(!b||!b.hasPractice)return;
  editSteps=ensureEndRow(getSteps(b)); // 打开即自愈：保证末尾有「结束行」
  renderEditSteps();
  $('edit-steps-modal').classList.remove('hidden');
}
function closeEditSteps(){$('edit-steps-modal').classList.add('hidden');editSteps=null;}
function renderEditSteps(){
  const box=$('edit-steps');
  if(!editSteps||editSteps.length===0){box.innerHTML='<div class="empty">还没有步骤，点下方“添加一行”开始</div>';return;}
  box.innerHTML=editSteps.map((s,i)=>{
    const isEnd = s.type==='end';
    const tv = isEnd ? 'end' : 'line';
    const hasCd = !isEnd && s.cd && s.cd>0;
    const imgBlock = s.img
      ? `<img class="estep-prev" src="${s.img}"><button class="estep-rmimg" type="button">移除图片</button>`
      : `<label class="estep-upload">＋ 上传图片<input type="file" accept="image/*" class="estep-file" hidden></label>`;
    const cdBlock = isEnd ? '' : `<label class="estep-cd">
        <input type="checkbox" class="estep-cd-chk"${hasCd?' checked':''}> 倒计时
        <input type="number" class="estep-cd-sec" min="1" value="${hasCd?s.cd:10}"${hasCd?'':' disabled'}> 秒
      </label>`;
    return `<div class="estep" data-i="${i}">
      <div class="estep-head">
        <select class="estep-type">
          <option value="line"${tv==='line'?' selected':''}>文字行</option>
          <option value="end"${tv==='end'?' selected':''}>结束行</option>
        </select>
        <button class="estep-del" type="button" title="删除">✕</button>
      </div>
      <textarea class="estep-text" rows="2" placeholder="这行显示的文字（可空）">${escapeHtml(s.text||'')}</textarea>
      <div class="estep-img">${imgBlock}</div>
      ${cdBlock}
      <div class="estep-ops-row">
        <button class="estep-up" type="button" title="上移">↑ 上移</button>
        <button class="estep-down" type="button" title="下移">↓ 下移</button>
      </div>
    </div>`;
  }).join('');
  box.querySelectorAll('.estep').forEach(el=>{
    const i=+el.dataset.i;
    el.querySelector('.estep-type').onchange=e=>{
      const v=e.target.value;
      if(v==='end'){editSteps[i].type='end';delete editSteps[i].cd;}
      else{editSteps[i].type='line';if(editSteps[i].cd===undefined)editSteps[i].cd=0;renderEditSteps();}
    };
    el.querySelector('.estep-text').oninput=e=>{editSteps[i].text=e.target.value;};
    const chk=el.querySelector('.estep-cd-chk');
    if(chk)chk.onchange=e=>{
      const sec=el.querySelector('.estep-cd-sec');
      if(e.target.checked){editSteps[i].cd=parseInt(sec.value)||10;sec.disabled=false;}
      else{editSteps[i].cd=0;sec.disabled=true;}
    };
    const sec=el.querySelector('.estep-cd-sec');
    if(sec)sec.oninput=e=>{if(editSteps[i].cd>0)editSteps[i].cd=parseInt(e.target.value)||10;};
    const file=el.querySelector('.estep-file');
    if(file)file.onchange=e=>{
      const f=e.target.files[0];if(!f)return;
      const r=new FileReader();
      r.onload=()=>{
        editSteps[i].img=r.result;
        if(r.result.length>2200000)toast('图片较大，可能存不下或加载慢');
        renderEditSteps();
      };
      r.readAsDataURL(f);
    };
    const rm=el.querySelector('.estep-rmimg');
    if(rm)rm.onclick=()=>{editSteps[i].img='';renderEditSteps();};
    el.querySelector('.estep-up').onclick=()=>{if(i>0){[editSteps[i-1],editSteps[i]]=[editSteps[i],editSteps[i-1]];renderEditSteps();}};
    el.querySelector('.estep-down').onclick=()=>{if(i<editSteps.length-1){[editSteps[i+1],editSteps[i]]=[editSteps[i],editSteps[i+1]];renderEditSteps();}};
    el.querySelector('.estep-del').onclick=()=>{editSteps.splice(i,1);renderEditSteps();};
  });
}
function addStep(){
  if(!editSteps)editSteps=[];
  // 默认插到「结束」行之前；没有结束行则插到倒数第二行（不让新行掉到最末尾）
  let idx=Math.max(0,editSteps.length-1);
  for(let i=editSteps.length-1;i>=0;i--){
    if(editSteps[i].type==='end'){idx=i;break;}
  }
  editSteps.splice(idx,0,{type:'line',text:'',img:''});
  renderEditSteps();
  const box=$('edit-steps');box.scrollTop=box.scrollHeight;
}
function saveSteps(){
  const b=curBubble;if(!b||!editSteps)return;
  b.practice.steps=editSteps.map(s=>({...s}));
  saveDB();
  closeEditSteps();
  toast('跟练内容已保存');
}

/* ---------- 加气泡弹窗 ---------- */
function openAddModal(){$('add-modal').classList.remove('hidden');$('add-title').value='';$('add-practice').checked=false;$('add-title').focus();}
function closeAddModal(){$('add-modal').classList.add('hidden');}
function confirmAdd(){
  const title=$('add-title').value.trim();
  if(!title){toast('请输入习惯名称');return;}
  const b={id:'b'+Date.now(),title,hasPractice:$('add-practice').checked,checkins:{},notes:{}};
  if(b.hasPractice)b.practice={
    cd1:10,cd2:15,groups:3,
    steps:[
      {type:'line',text:'开始'},
      {type:'end',text:'结束 · 完成'}
    ]
  };
  db.bubbles.push(b);saveDB();renderBelt();closeAddModal();toast('已添加「'+title+'」');
}

/* ---------- 数据备份：导出 / 导入 ---------- */
function buildBackup(){
  const o={app:'mito',schema:1,version:VERSION,exportedAt:new Date().toISOString(),db:db};
  const raw=getRawBackup();
  if(raw){o.raw=raw;o.loadIssue=loadIssue?loadIssue.reason:null;}
  return o;
}
// 读取异常时在备份卡片给出提示，并附「导出原始数据」
function renderBackupWarning(){
  const box=$('backup-warn');
  if(!box)return;
  const raw=getRawBackup();
  if(!raw){box.classList.add('hidden');return;}
  box.classList.remove('hidden');
  box.innerHTML='<b>检测到一份读不出来的旧数据</b>（'+
    escapeHtml((loadIssue&&loadIssue.reason)||'未知原因')+'，原样保留 '+raw.length+' 字符）。'+
    '点「导出备份」会把它一起带上，发给开发者可修复。';
}
/* ---------- 数据体检：把「这台设备这个网址下到底存了什么」查清楚 ---------- */
function buildDiag(){
  const L=[];
  L.push('【线粒体养成 · 数据体检】');
  L.push('版本：'+VERSION);
  L.push('时间：'+new Date().toLocaleString('zh-CN'));
  L.push('站点：'+location.host+' ｜ 路径：'+location.pathname);
  L.push('带参数：'+(location.search||'（无）'));
  L.push('浏览器：'+(navigator.userAgent||'').slice(0,150));
  L.push('');

  // 1. 本地存储全貌
  L.push('— 本地存储（localStorage）—');
  let keys=[];
  try{ for(let i=0;i<localStorage.length;i++) keys.push(localStorage.key(i)); }catch(e){ L.push('  读取失败：'+e.message); }
  keys=keys.filter(Boolean).sort();
  if(!keys.length){ L.push('  （一项都没有）'); }
  keys.forEach(k=>{
    let v=''; try{ v=localStorage.getItem(k)||''; }catch(e){}
    L.push('  '+k+'  →  '+v.length+' 字符');
  });
  L.push('');

  // 2. 主数据
  L.push('— 主数据 '+DB_KEY+' —');
  let mainRaw=null;
  try{ mainRaw=localStorage.getItem(DB_KEY); }catch(e){}
  if(mainRaw===null){
    L.push('  不存在');
    L.push('  ⇒ 这个浏览器在这个网址下没有保存过记录，或已被系统/浏览器清理');
  }else{
    L.push('  存在，共 '+mainRaw.length+' 字符');
    L.push('  开头 200 字：');
    L.push('  '+mainRaw.slice(0,200));
    let o=null,parsed=true;
    try{ o=JSON.parse(mainRaw); }catch(e){ parsed=false; }
    if(!parsed){
      L.push('  ⚠ 内容无法解析为 JSON（数据在，但读不出来）');
    }else if(!o||typeof o!=='object'){
      L.push('  ⚠ 内容不是有效对象');
    }else{
      const m=o.metrics;
      if(m){
        [['morning','体重(早)'],['evening','体重(晚)'],['waist','腰围'],['belly','肚围']].forEach(p=>{
          const it=m[p[0]]||{};
          const n=Array.isArray(it.records)?it.records.length:0;
          const u=it.unit?(' '+it.unit):'';
          L.push('  '+p[1]+'：'+n+' 条'+u);
        });
        // 原始样本：用于核对字段写法，判断是否被识别
        const sampleKey=Object.keys(m).find(k=>m[k]&&Array.isArray(m[k].records)&&m[k].records.length);
        if(sampleKey){
          const rs=m[sampleKey].records;
          L.push('  原始样本['+sampleKey+'] 首条：'+JSON.stringify(rs[0]).slice(0,120));
          L.push('  原始样本['+sampleKey+'] 末条：'+JSON.stringify(rs[rs.length-1]).slice(0,120));
          L.push('  识别结果：'+normRecords(rs).length+' 条（识别为 0 说明字段名对不上）');
        }
      }else if(o.weight&&Array.isArray(o.weight.records)){
        L.push('  旧结构 weight：'+o.weight.records.length+' 条');
        L.push('  原始样本：'+JSON.stringify(o.weight.records[0]||null).slice(0,120));
      }else{
        L.push('  没有 metrics 字段（结构不完整）');
      }
      const bs=Array.isArray(o.bubbles)?o.bubbles:[];
      L.push('  气泡：'+bs.length+' 个');
      bs.forEach(b=>{
        const n=b.checkins?Object.keys(b.checkins).length:0;
        const st=(b.practice&&Array.isArray(b.practice.steps))?b.practice.steps.length:0;
        L.push('    · '+(b.title||'(无标题)')+' ｜ 打卡 '+n+' 天 ｜ 步骤 '+st+' 行');
      });
      L.push('  顶层字段：'+Object.keys(o).join(', '));
    }
  }
  L.push('');

  // 3. 留档数据
  L.push('— 留档数据 '+RAW_KEY+' —');
  let rawv=null;
  try{ rawv=localStorage.getItem(RAW_KEY); }catch(e){}
  L.push(rawv?('  存在，共 '+rawv.length+' 字符'):'  不存在');
  L.push('');

  // 4. Cookie（旧沙箱站靠它免 sharecode）
  L.push('— Cookie —');
  let ck='';
  try{ ck=document.cookie||''; }catch(e){}
  L.push('  可读 cookie：'+(ck?ck:'（无）'));

  return L.join('\n');
}
function openDiag(){
  $('diag-text').value=buildDiag();
  $('diag-modal').classList.remove('hidden');
}
function closeDiag(){$('diag-modal').classList.add('hidden');}
function copyDiag(){
  const ta=$('diag-text');
  const txt=ta.value;
  const fallback=()=>{
    ta.removeAttribute('readonly');
    ta.focus();ta.select();ta.setSelectionRange(0,txt.length);
    let ok=false;
    try{ok=document.execCommand('copy');}catch(e){ok=false;}
    ta.setAttribute('readonly','');
    toast(ok?'已复制，发给开发者即可':'请长按文本框全选后手动复制');
  };
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(txt).then(()=>toast('已复制，发给开发者即可')).catch(fallback);
  }else fallback();
}

function openExport(){
  $('export-text').value=JSON.stringify(buildBackup());
  $('export-modal').classList.remove('hidden');
}
function closeExport(){$('export-modal').classList.add('hidden');}
function copyExport(){
  const ta=$('export-text');
  const txt=ta.value;
  const done=()=>toast('已复制，去新站「导入备份」粘贴');
  const fallback=()=>{
    ta.removeAttribute('readonly');
    ta.focus();ta.select();ta.setSelectionRange(0,txt.length);
    let ok=false;
    try{ok=document.execCommand('copy');}catch(e){ok=false;}
    ta.setAttribute('readonly','');
    toast(ok?'已复制，去新站「导入备份」粘贴':'请长按文本框全选后手动复制');
  };
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(txt).then(done).catch(fallback);
  }else fallback();
}
function downloadExport(){
  const txt=$('export-text').value;
  const d=new Date();
  const stamp=d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0');
  const name='线粒体养成-备份-'+stamp+'.json';
  try{
    const blob=new Blob([txt],{type:'application/json;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;a.download=name;
    document.body.appendChild(a);a.click();document.body.removeChild(a);
    setTimeout(()=>URL.revokeObjectURL(url),4000);
    toast('备份文件已下载');
  }catch(e){
    toast('当前浏览器不支持下载，请用「复制」');
  }
}
function openImport(){
  $('import-text').value='';
  $('import-file').value='';
  $('import-modal').classList.remove('hidden');
}
function closeImport(){$('import-modal').classList.add('hidden');}
// 兼容三种来源：备份包装 {app,db} / 裸 db / 更早期的 weight 结构
function normalizeImported(raw){
  let d = (raw && typeof raw==='object' && raw.db) ? raw.db : raw;
  if(!d || typeof d!=='object') throw new Error('不是有效的备份内容');
  if(!d.metrics && !d.bubbles && !d.weight) throw new Error('备份里没有可用数据');
  if(!d.metrics && d.weight){ d={metrics:{morning:d.weight}}; }
  const base=defaultDB();
  const out={metrics:{},bubbles:[]};
  for(const k of Object.keys(base.metrics)){
    const src=(d.metrics&&d.metrics[k])||null;
    if(src&&Array.isArray(src.records)){
      out.metrics[k]=Object.assign({},base.metrics[k],src);
      out.metrics[k].records=src.records
        .filter(r=>r&&r.date&&r.value!=null&&!isNaN(parseFloat(r.value)))
        .map(r=>({date:String(r.date),value:parseFloat(r.value),note:r.note||''}));
    }else out.metrics[k]=base.metrics[k];
  }
  const bs=(Array.isArray(d.bubbles)&&d.bubbles.length)?d.bubbles:base.bubbles;
  out.bubbles=bs.map((b,i)=>{
    const o={
      id:b.id||('b'+(Date.now()+i)),
      title:b.title||'未命名',
      hasPractice:!!b.hasPractice,
      checkins:(b.checkins&&typeof b.checkins==='object')?b.checkins:{},
      notes:(b.notes&&typeof b.notes==='object')?b.notes:{}
    };
    if(o.hasPractice){
      const p=b.practice||{};
      o.practice={
        cd1:Math.max(1,parseInt(p.cd1)||10),
        cd2:Math.max(1,parseInt(p.cd2)||15),
        groups:Math.max(1,parseInt(p.groups)||3)
      };
      if(Array.isArray(p.steps)&&p.steps.length)o.practice.steps=p.steps;
    }
    return o;
  });
  return out;
}
function confirmImport(){
  const raw=($('import-text').value||'').trim();
  if(!raw){toast('请先选择备份文件或粘贴备份内容');return;}
  let parsed;
  try{parsed=JSON.parse(raw);}catch(e){toast('内容不是合法的备份 JSON');return;}
  let nd;
  try{nd=normalizeImported(parsed);}catch(e){toast('导入失败：'+e.message);return;}
  const cnt=Object.keys(nd.metrics).reduce((n,k)=>n+nd.metrics[k].records.length,0);
  if(!confirm('导入会覆盖当前数据。\n将导入：'+nd.bubbles.length+' 个习惯、'+cnt+' 条身体记录。\n确定继续？'))return;
  db=nd;
  saveDB();
  closeImport();
  closeBubble();
  renderMetricModule();
  renderBelt();
  toast('导入成功');
}
function renderAll(){renderMetricModule();renderBelt();}

/* ---------- 事件绑定 ---------- */
function bind(){
  $('m-add').onclick=onMetricAdd;
  $('global-chart-toggle').onclick=()=>$('global-chart-fold').classList.toggle('open');
  $('list-toggle').onclick=()=>$('list-fold').classList.toggle('open');
  $('bd-close').onclick=closeBubble;
  $('bd-checkin').onclick=()=>toggleCheckin(todayStr());
  $('bd-note').oninput=onNoteInput;
  $('bd-prev').onclick=()=>{if(curBubble)moveBubble(curBubble.id,-1);};
  $('bd-next').onclick=()=>{if(curBubble)moveBubble(curBubble.id,1);};
  $('bd-archive').onclick=()=>{if(curBubble)setArchived(curBubble.id,!curBubble.archived);};
  $('cal-prev').onclick=()=>{calView.m--;if(calView.m<0){calView.m=11;calView.y--;}renderCalendar();};
  $('cal-next').onclick=()=>{calView.m++;if(calView.m>11){calView.m=0;calView.y++;}renderCalendar();};
  $('prac-card').onclick=onPracCard;
  $('prac-restart').onclick=startPractice;
  $('set-cd1').onchange=savePracticeSettings;
  $('set-cd2').onchange=savePracticeSettings;
  $('set-groups').onchange=savePracticeSettings;
  $('edit-steps-btn').onclick=openEditSteps;
  $('edit-steps-cancel').onclick=closeEditSteps;
  $('edit-steps-save').onclick=saveSteps;
  $('edit-steps-add').onclick=addStep;
  $('edit-steps-modal').addEventListener('click',e=>{if(e.target.id==='edit-steps-modal')closeEditSteps();});
  $('add-cancel').onclick=closeAddModal;
  $('add-confirm').onclick=confirmAdd;
  // 备份
  $('backup-export').onclick=openExport;
  $('backup-import').onclick=openImport;
  $('export-copy').onclick=copyExport;
  $('export-download').onclick=downloadExport;
  $('export-close').onclick=closeExport;
  $('import-cancel').onclick=closeImport;
  $('import-confirm').onclick=confirmImport;
  $('backup-diag').onclick=openDiag;
  $('diag-copy').onclick=copyDiag;
  $('diag-close').onclick=closeDiag;
  $('import-file').onchange=e=>{
    const f=e.target.files&&e.target.files[0];
    if(!f)return;
    const r=new FileReader();
    r.onload=()=>{$('import-text').value=String(r.result||'');toast('文件已读取，点「导入」生效');};
    r.onerror=()=>toast('文件读取失败');
    r.readAsText(f);
  };
  $('export-modal').addEventListener('click',e=>{if(e.target.id==='export-modal')closeExport();});
  $('import-modal').addEventListener('click',e=>{if(e.target.id==='import-modal')closeImport();});
  $('diag-modal').addEventListener('click',e=>{if(e.target.id==='diag-modal')closeDiag();});
  $('bubble-detail').addEventListener('click',e=>{if(e.target.id==='bubble-detail')closeBubble();});
  $('add-modal').addEventListener('click',e=>{if(e.target.id==='add-modal')closeAddModal();});
}

/* ---------- 启动 ----------
   每步独立隔离：任何一步出错都不至于让整页空白（这是「打开像没数据」的元凶之一） */
safeRender('bind',bind);
safeRender('metric',renderMetricModule);
safeRender('belt',renderBelt);
safeRender('backupWarn',renderBackupWarning);
