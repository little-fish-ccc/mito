/* ATP 车间 · 今日训练
   数据：基础动作库（内置常量）+ 我的动作库（localStorage: mito_gym_v1）
*/
const GYM_KEY = 'mito_gym_v1';
const GYM_VERSION = '20261211g';
const $ = (id) => document.getElementById(id);
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function todayStr(){const d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
let toastTimer=null;
function toast(msg){
  const el=$('toast'); if(!el)return;
  el.textContent=msg; el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.classList.add('hidden'),1600);
}

const PARTS = ['胸','背','腿','肩','手臂','核心','全身','有氧'];

/* ============ 基础动作库 ============ */
const SVG = {
  bench:'<svg viewBox="0 0 120 80" class="act-svg"><rect x="16" y="54" width="88" height="6" rx="3" fill="#E8EEFD"/><circle cx="42" cy="44" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M49 46h26" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M34 30h56" stroke="#3E3A36" stroke-width="3" stroke-linecap="round"/><circle cx="34" cy="30" r="4" fill="#3E3A36"/><circle cx="90" cy="30" r="4" fill="#3E3A36"/></svg>',
  dumbbell:'<svg viewBox="0 0 120 80" class="act-svg"><rect x="16" y="54" width="88" height="6" rx="3" fill="#E8EEFD"/><circle cx="42" cy="44" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M49 46h26" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><rect x="30" y="28" width="8" height="12" rx="2" fill="#3E3A36"/><rect x="86" y="28" width="8" height="12" rx="2" fill="#3E3A36"/></svg>',
  incline:'<svg viewBox="0 0 120 80" class="act-svg"><path d="M20 62 L88 42" stroke="#E8EEFD" stroke-width="10" stroke-linecap="round"/><circle cx="52" cy="42" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M58 44l18 12" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M38 26h44" stroke="#3E3A36" stroke-width="3" stroke-linecap="round"/><circle cx="38" cy="26" r="4" fill="#3E3A36"/><circle cx="82" cy="26" r="4" fill="#3E3A36"/></svg>',
  pushup:'<svg viewBox="0 0 120 80" class="act-svg"><path d="M16 62h88" stroke="#EDE7DE" stroke-width="3"/><circle cx="34" cy="40" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M41 44l46 8" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M44 54l-6 10" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/></svg>',
  pullup:'<svg viewBox="0 0 120 80" class="act-svg"><path d="M18 16h84" stroke="#3E3A36" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="36" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M60 43v18" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M44 18l14 8M76 18L62 26" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/></svg>',
  latpull:'<svg viewBox="0 0 120 80" class="act-svg"><path d="M18 14h84" stroke="#3E3A36" stroke-width="3" stroke-linecap="round"/><path d="M60 14v22" stroke="#E8EEFD" stroke-width="3"/><circle cx="60" cy="46" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M60 53v14" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M38 22h44" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/></svg>',
  row:'<svg viewBox="0 0 120 80" class="act-svg"><circle cx="34" cy="34" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M41 40l30 12" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M46 60h44" stroke="#3E3A36" stroke-width="3" stroke-linecap="round"/><circle cx="46" cy="60" r="4" fill="#3E3A36"/><circle cx="90" cy="60" r="4" fill="#3E3A36"/></svg>',
  seatedrow:'<svg viewBox="0 0 120 80" class="act-svg"><rect x="20" y="56" width="44" height="6" rx="3" fill="#E8EEFD"/><circle cx="44" cy="40" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M44 47v10" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M52 42h22" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M74 34v18" stroke="#3E3A36" stroke-width="3" stroke-linecap="round"/></svg>',
  dbrow:'<svg viewBox="0 0 120 80" class="act-svg"><circle cx="36" cy="32" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M43 38l28 10" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M58 52v14" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><rect x="53" y="64" width="10" height="8" rx="2" fill="#3E3A36"/></svg>',
  squat:'<svg viewBox="0 0 120 80" class="act-svg"><path d="M14 66h92" stroke="#EDE7DE" stroke-width="2"/><circle cx="52" cy="28" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M52 35l-6 16 16 8" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M38 20h44" stroke="#3E3A36" stroke-width="3" stroke-linecap="round"/><circle cx="38" cy="20" r="4" fill="#3E3A36"/><circle cx="82" cy="20" r="4" fill="#3E3A36"/></svg>',
  legpress:'<svg viewBox="0 0 120 80" class="act-svg"><path d="M26 62 L74 22" stroke="#E8EEFD" stroke-width="9" stroke-linecap="round"/><circle cx="42" cy="44" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M50 42l20-16" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/></svg>',
  rdl:'<svg viewBox="0 0 120 80" class="act-svg"><circle cx="48" cy="28" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M48 35v18" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M48 40l18 16" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M30 58h44" stroke="#3E3A36" stroke-width="3" stroke-linecap="round"/><circle cx="30" cy="58" r="4" fill="#3E3A36"/><circle cx="74" cy="58" r="4" fill="#3E3A36"/></svg>',
  legcurl:'<svg viewBox="0 0 120 80" class="act-svg"><rect x="22" y="48" width="70" height="6" rx="3" fill="#E8EEFD"/><circle cx="40" cy="40" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M40 47h36" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M76 47l-8-14" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/></svg>',
  splitsquat:'<svg viewBox="0 0 120 80" class="act-svg"><path d="M16 66h88" stroke="#EDE7DE" stroke-width="2"/><circle cx="54" cy="30" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M54 37l-14 16M54 37l20 10 6 12" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round" fill="none"/></svg>',
  shoulderpress:'<svg viewBox="0 0 120 80" class="act-svg"><circle cx="60" cy="46" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M60 53v14" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M40 22l16 14M80 22L64 36" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><rect x="35" y="14" width="10" height="10" rx="2" fill="#3E3A36"/><rect x="75" y="14" width="10" height="10" rx="2" fill="#3E3A36"/></svg>',
  lateral:'<svg viewBox="0 0 120 80" class="act-svg"><circle cx="60" cy="40" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M60 47v18" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M60 50L28 50M60 50l32 0" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><rect x="20" y="45" width="10" height="10" rx="2" fill="#3E3A36"/><rect x="90" y="45" width="10" height="10" rx="2" fill="#3E3A36"/></svg>',
  facepull:'<svg viewBox="0 0 120 80" class="act-svg"><circle cx="34" cy="40" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M34 47v14" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M44 36h30" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M84 26v28" stroke="#3E3A36" stroke-width="3" stroke-linecap="round"/><circle cx="84" cy="40" r="5" fill="none" stroke="#3E3A36" stroke-width="2"/></svg>',
  curl:'<svg viewBox="0 0 120 80" class="act-svg"><circle cx="46" cy="34" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M46 41v16" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M46 48l14-14" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><rect x="56" y="22" width="10" height="10" rx="2" fill="#3E3A36"/></svg>',
  pushdown:'<svg viewBox="0 0 120 80" class="act-svg"><path d="M92 12v52" stroke="#EDE7DE" stroke-width="4"/><circle cx="40" cy="30" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M40 37v18" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M48 48h32" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M80 48l12-12" stroke="#3E3A36" stroke-width="3" stroke-linecap="round"/></svg>',
  plank:'<svg viewBox="0 0 120 80" class="act-svg"><path d="M16 62h88" stroke="#EDE7DE" stroke-width="3"/><circle cx="32" cy="42" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M39 46l52 4" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M44 52l-8 10" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/></svg>',
  crunch:'<svg viewBox="0 0 120 80" class="act-svg"><rect x="24" y="58" width="72" height="6" rx="3" fill="#E8EEFD"/><circle cx="42" cy="40" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M48 46l26 8" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M72 50l-10 4" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/></svg>',
  twist:'<svg viewBox="0 0 120 80" class="act-svg"><path d="M16 62h88" stroke="#EDE7DE" stroke-width="2"/><circle cx="60" cy="34" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M60 41v14" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M46 46h28" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><circle cx="46" cy="46" r="5" fill="#3E3A36"/></svg>',
  treadmill:'<svg viewBox="0 0 120 80" class="act-svg"><path d="M18 56h70" stroke="#E8EEFD" stroke-width="8" stroke-linecap="round"/><path d="M88 56V22" stroke="#EDE7DE" stroke-width="4"/><circle cx="44" cy="30" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M44 37l-8 12M44 37l14 10" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/></svg>',
  elliptical:'<svg viewBox="0 0 120 80" class="act-svg"><ellipse cx="60" cy="56" rx="26" ry="10" fill="none" stroke="#E8EEFD" stroke-width="4"/><circle cx="60" cy="30" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M60 37v14" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M52 44l-12 8M68 44l12 8" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/></svg>',
  bike:'<svg viewBox="0 0 120 80" class="act-svg"><circle cx="40" cy="54" r="14" fill="none" stroke="#E8EEFD" stroke-width="4"/><circle cx="34" cy="30" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M34 37l10 14" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M58 30h18" stroke="#3E3A36" stroke-width="3" stroke-linecap="round"/></svg>',
  rower:'<svg viewBox="0 0 120 80" class="act-svg"><path d="M18 58h84" stroke="#E8EEFD" stroke-width="7" stroke-linecap="round"/><circle cx="46" cy="32" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M46 39l-10 14" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M56 40h26" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/></svg>',
  jumpingjack:'<svg viewBox="0 0 120 80" class="act-svg"><circle cx="60" cy="26" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M60 33v16" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M60 38L34 20M60 38l26-18" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M60 49l-16 16M60 49l16 16" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/></svg>',
  jumprope:'<svg viewBox="0 0 120 80" class="act-svg"><circle cx="60" cy="28" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M60 35v14" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M60 44l-14 12M60 44l14 12" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M30 30q30 40 60 0" fill="none" stroke="#F9B2AC" stroke-width="3" stroke-linecap="round"/></svg>',
  /* 热身 */
  highknee:'<svg viewBox="0 0 120 80" class="act-svg"><circle cx="56" cy="24" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M56 31v16" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M56 38l-16 6M56 38l16 8" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M56 47l-16-4M56 47l14 14" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/></svg>',
  armcircle:'<svg viewBox="0 0 120 80" class="act-svg"><circle cx="60" cy="30" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M60 37v20" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M60 42L28 30M60 42l32-12" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M22 20a46 46 0 0 1 18-12" fill="none" stroke="#F9B2AC" stroke-width="2.5" stroke-linecap="round"/></svg>',
  shoulderroll:'<svg viewBox="0 0 120 80" class="act-svg"><circle cx="60" cy="30" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M60 37v20" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M46 42q14 8 28 0" fill="none" stroke="#F9B2AC" stroke-width="2.5"/><path d="M90 34a18 18 0 1 1-8-16" fill="none" stroke="#6B8BD9" stroke-width="2.5" stroke-linecap="round"/><path d="M84 14l6 4-5 5" fill="none" stroke="#6B8BD9" stroke-width="2.5" stroke-linecap="round"/></svg>',
  hipcircle:'<svg viewBox="0 0 120 80" class="act-svg"><circle cx="60" cy="26" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M60 33v18" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M60 51v14" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><ellipse cx="60" cy="52" rx="24" ry="7" fill="none" stroke="#F9B2AC" stroke-width="2.5"/></svg>',
  catcow:'<svg viewBox="0 0 120 80" class="act-svg"><path d="M18 62h84" stroke="#EDE7DE" stroke-width="2"/><circle cx="34" cy="42" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M41 46q26-12 46 2" fill="none" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M48 48v14M82 50v12" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/></svg>',
  lungewalk:'<svg viewBox="0 0 120 80" class="act-svg"><circle cx="52" cy="26" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M52 33v16" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M52 49l-16 14M52 49l18 10 4 6" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/></svg>',
  torsotwist:'<svg viewBox="0 0 120 80" class="act-svg"><circle cx="60" cy="26" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M60 33v18" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M44 40q16 8 32 0" fill="none" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M84 26a26 26 0 1 1-6-14" fill="none" stroke="#F9B2AC" stroke-width="2.5" stroke-linecap="round"/></svg>',
  airsquat:'<svg viewBox="0 0 120 80" class="act-svg"><path d="M14 66h92" stroke="#EDE7DE" stroke-width="2"/><circle cx="54" cy="30" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M54 37l-6 16 16 8" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M54 40l14-10" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/></svg>',
  bandrot:'<svg viewBox="0 0 120 80" class="act-svg"><circle cx="46" cy="28" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M46 35v20" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M46 42l20 4" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M66 46q14 6 22-4" fill="none" stroke="#F9B2AC" stroke-width="2.5" stroke-linecap="round"/></svg>',
  /* 拉伸 */
  chestdoor:'<svg viewBox="0 0 120 80" class="act-svg"><path d="M92 14v52" stroke="#EDE7DE" stroke-width="5"/><circle cx="48" cy="28" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M48 35v20" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M48 42l30-6" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M78 36l14 6" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/></svg>',
  latstretch:'<svg viewBox="0 0 120 80" class="act-svg"><circle cx="52" cy="34" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M52 41v16" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M52 46l26-20" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M80 26l8-8" stroke="#F9B2AC" stroke-width="2.5" stroke-linecap="round"/></svg>',
  hamstretch:'<svg viewBox="0 0 120 80" class="act-svg"><path d="M14 66h92" stroke="#EDE7DE" stroke-width="2"/><path d="M52 40q22 10 28 20" fill="none" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="36" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M48 46v20M80 60v6" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/></svg>',
  quadstretch:'<svg viewBox="0 0 120 80" class="act-svg"><circle cx="58" cy="24" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M58 31v20" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M58 51l-6 14M58 51l4 14" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M58 51l22 4" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/></svg>',
  glutestretch:'<svg viewBox="0 0 120 80" class="act-svg"><path d="M14 62h92" stroke="#EDE7DE" stroke-width="2"/><circle cx="50" cy="32" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M50 39v14" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M50 45l22 8M50 45l-14 8" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/></svg>',
  calfstretch:'<svg viewBox="0 0 120 80" class="act-svg"><path d="M92 12v56" stroke="#EDE7DE" stroke-width="5"/><circle cx="48" cy="24" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M48 31l18 20" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M66 51l20 4" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M48 31l-16 12" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/></svg>',
  tricepstretch:'<svg viewBox="0 0 120 80" class="act-svg"><circle cx="58" cy="34" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M58 41v18" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M58 44l-4-22" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M52 20l14 6" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/></svg>',
  crossshoulder:'<svg viewBox="0 0 120 80" class="act-svg"><circle cx="56" cy="28" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M56 35v20" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M56 42h30" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M92 42l-8-8M92 42l-8 8" stroke="#6B8BD9" stroke-width="2.5" stroke-linecap="round"/></svg>',
  childpose:'<svg viewBox="0 0 120 80" class="act-svg"><path d="M14 64h92" stroke="#EDE7DE" stroke-width="2"/><circle cx="32" cy="44" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M39 48q28-14 46 4" fill="none" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M40 50l-12 8" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/></svg>',
  neckstretch:'<svg viewBox="0 0 120 80" class="act-svg"><circle cx="58" cy="30" r="7" fill="none" stroke="#6B8BD9" stroke-width="3"/><path d="M58 37v20" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M58 44l-6-8" stroke="#6B8BD9" stroke-width="3" stroke-linecap="round"/><path d="M74 22a14 14 0 0 1 6 14" fill="none" stroke="#F9B2AC" stroke-width="2.5" stroke-linecap="round"/></svg>'
};

const BASE = [
  /* 胸 */
  {id:'b_bench',name:'杠铃卧推',part:['胸'],muscles:'胸大肌、三角肌前束、肱三头肌',type:'strength',desc:'练胸最经典的复合动作。',cues:['肩胛后缩下沉，背部贴紧凳面','脚踩实地面，腰部留一手掌空隙','下放到胸口中线，控制节奏'],svg:SVG.bench},
  {id:'b_db_bench',name:'哑铃卧推',part:['胸'],muscles:'胸大肌、三角肌前束、肱三头肌',type:'strength',desc:'活动幅度更大的卧推变式，左右更均衡。',cues:['两只哑铃下放保持在一条线','下放到肘部略低于身体','推起时不要锁死肘关节'],svg:SVG.dumbbell},
  {id:'b_incline',name:'上斜哑铃卧推',part:['胸'],muscles:'上胸、三角肌前束',type:'strength',desc:'练上胸的首选。',cues:['凳面角度 30°~45° 为宜','哑铃略收向内，顶峰稍停'],svg:SVG.incline},
  {id:'b_pushup',name:'俯卧撑',part:['胸','手臂'],muscles:'胸大肌、肱三头肌、核心',type:'strength',desc:'徒手练胸，随时可做。',cues:['身体呈一条直线，别塌腰','胸口贴近地面再推起'],svg:SVG.pushup},
  {id:'b_fly',name:'哑铃飞鸟',part:['胸'],muscles:'胸大肌',type:'strength',desc:'孤立胸口，找回泵感。',cues:['手肘微屈固定角度','像抱树一样画弧','下放有牵拉感即可，不必碰到'],svg:SVG.dumbbell},

  /* 背 */
  {id:'b_pullup',name:'引体向上',part:['背'],muscles:'背阔肌、大圆肌、肱二头肌',type:'strength',desc:'练背之王，能做几个做几个。',cues:['先沉肩再拉，用背发力','下巴过杠即可，下放要慢'],svg:SVG.pullup},
  {id:'b_latpull',name:'高位下拉',part:['背'],muscles:'背阔肌、大圆肌',type:'strength',desc:'引体的器械替代，控制重量。',cues:['握距略宽于肩','拉向锁骨方向，胸口上挺','下放回位时让背充分拉伸'],svg:SVG.latpull},
  {id:'b_row',name:'杠铃划船',part:['背'],muscles:'背阔肌、菱形肌、斜方肌',type:'strength',desc:'练背厚度。',cues:['髋铰链俯身约 45°，背部挺直','拉到下腹附近，肘向后走'],svg:SVG.row},
  {id:'b_seated_row',name:'坐姿划船',part:['背'],muscles:'背阔肌、菱形肌、肱二头肌',type:'strength',desc:'稳定的水平划船动作。',cues:['膝微屈，躯干保持直立','先收肩胛再拉手，别靠身体后仰'],svg:SVG.seatedrow},
  {id:'b_db_row',name:'单臂哑铃划船',part:['背'],muscles:'背阔肌、菱形肌',type:'strength',desc:'单手练背，找背的发力感。',cues:['一腿跪凳，另一脚撑地','拉到腰侧，想象用肘找腰'],svg:SVG.dbrow},

  /* 腿 */
  {id:'b_squat',name:'杠铃深蹲',part:['腿'],muscles:'股四头肌、臀大肌、核心',type:'strength',desc:'下肢王牌复合动作。',cues:['脚与肩同宽，脚尖微外八','膝盖跟随脚尖方向','下蹲至大腿与地面平行'],svg:SVG.squat},
  {id:'b_legpress',name:'腿举',part:['腿'],muscles:'股四头肌、臀大肌',type:'strength',desc:'安全的练腿器械。',cues:['脚掌踩实踏板，膝盖不要内扣','下放至 90°，别让腰离开靠垫'],svg:SVG.legpress},
  {id:'b_rdl',name:'罗马尼亚硬拉',part:['腿','背'],muscles:'腘绳肌、臀大肌、竖脊肌',type:'strength',desc:'练臀腿后链。',cues:['膝微屈，屈髋向后坐','杠铃贴着大腿下滑','感到大腿后侧拉伸即可起身'],svg:SVG.rdl},
  {id:'b_legcurl',name:'腿弯举',part:['腿'],muscles:'腘绳肌',type:'strength',desc:'孤立大腿后侧。',cues:['臀部贴紧垫子，别借力','动作慢，顶峰停一秒'],svg:SVG.legcurl},
  {id:'b_split_squat',name:'保加利亚分腿蹲',part:['腿'],muscles:'股四头肌、臀大肌',type:'strength',desc:'单腿练花瓣，稳定性要求高。',cues:['前腿膝盖不要内扣','重心放在前脚，后脚只是支撑'],svg:SVG.splitsquat},

  /* 肩 */
  {id:'b_shoulder_press',name:'哑铃肩推',part:['肩'],muscles:'三角肌前束、三角肌中束、肱三头肌',type:'strength',desc:'练肩围度的主力。',cues:['核心收紧，别塌腰','推起时手肘不要完全锁死','下放到耳边两侧'],svg:SVG.shoulderpress},
  {id:'b_lateral_raise',name:'侧平举',part:['肩'],muscles:'三角肌中束',type:'strength',desc:'把肩练宽的关键动作。',cues:['手肘微屈，哑铃略向前','抬到与肩同高即可','全程用三角肌，不要耸肩'],svg:SVG.lateral},
  {id:'b_face_pull',name:'面拉',part:['肩','背'],muscles:'三角肌后束、斜方肌',type:'strength',desc:'练后束，改善圆肩。',cues:['拉向面部，肘部抬高','顶峰时手肘打开，像两个月牙'],svg:SVG.facepull},

  /* 手臂 */
  {id:'b_curl',name:'哑铃弯举',part:['手臂'],muscles:'肱二头肌',type:'strength',desc:'最经典的练二头动作。',cues:['大臂夹紧身体，不要甩','下放慢，到手臂接近伸直'],svg:SVG.curl},
  {id:'b_pushdown',name:'绳索下压',part:['手臂'],muscles:'肱三头肌',type:'strength',desc:'练三头，练粗手臂必备。',cues:['大臂固定不动，只动前臂','下压到底稍微外展小臂'],svg:SVG.pushdown},

  /* 核心 */
  {id:'b_plank',name:'平板支撑',part:['核心'],muscles:'腹横肌、核心',type:'strength',desc:'练核心稳定，不是比谁久。',cues:['肘在肩正下方','臀部比肩略高一点，别塌腰','保持呼吸，不要憋气'],svg:SVG.plank},
  {id:'b_crunch',name:'卷腹',part:['核心'],muscles:'腹直肌',type:'strength',desc:'练腹，别做成仰卧起坐。',cues:['下背贴地，用腹发力卷起','下巴与胸口保持一拳距离','起来时呼气'],svg:SVG.crunch},
  {id:'b_twist',name:'俄罗斯转体',part:['核心'],muscles:'腹斜肌、腹直肌',type:'strength',desc:'练腹斜肌。',cues:['双脚可离地增加难度','转体时带动肩膀，不是手甩'],svg:SVG.twist},

  /* 有氧 */
  {id:'b_treadmill',name:'跑步机',part:['有氧'],muscles:'心肺、下肢',type:'cardio',desc:'最常用的有氧器械。',cues:['先快走 3 分钟热身','坡度 1~2 更接近路跑','心率控制在 130~150 之间'],svg:SVG.treadmill},
  {id:'b_elliptical',name:'椭圆机',part:['有氧'],muscles:'心肺、上肢下肢',type:'cardio',desc:'膝关节压力小的有氧器械。',cues:['脚掌不要离开踏板','手扶把手，上下肢配合发力'],svg:SVG.elliptical},
  {id:'b_bike',name:'动感单车',part:['有氧'],muscles:'心肺、下肢',type:'cardio',desc:'节奏感强的有氧器械。',cues:['座椅高度调到髋关节','踏频保持 70~90'],svg:SVG.bike},
  {id:'b_rower',name:'划船机',part:['有氧','背'],muscles:'心肺、背、腿',type:'cardio',desc:'全身参与的有氧器械。',cues:['顺序：腿→背→手','回位：手→背→腿','腿部发力占六成'],svg:SVG.rower},
  {id:'b_jumping_jack',name:'开合跳',part:['有氧','全身'],muscles:'心肺、全身',type:'cardio',desc:'徒手热身/有氧好动作。',cues:['落地前脚掌先着地','节奏稳定，不要越跳越快'],svg:SVG.jumpingjack},
  {id:'b_jumprope',name:'跳绳',part:['有氧','全身'],muscles:'心肺、小腿',type:'cardio',desc:'高效燃脂，几分钟就出汗。',cues:['手腕发力摇绳，大臂贴身','落地用前脚掌，别跳太高'],svg:SVG.jumprope}
];

/* ============ 热身基础库 ============ */
const WARM_BASE = [
  {id:'w_jack',name:'原地开合跳',part:['全身'],muscles:'心肺、全身',type:'warm',desc:'30 秒把心率提起来。',cues:['前脚掌落地，膝盖微屈缓冲','速度不用快，节奏稳即可'],svg:SVG.jumpingjack},
  {id:'w_highknee',name:'高抬腿',part:['全身','腿'],muscles:'髋屈肌、股四头肌、心肺',type:'warm',desc:'20~30 秒，带动下肢。',cues:['大腿抬到与地面平行','落地轻，不要砸地'],svg:SVG.highknee},
  {id:'w_armcircle',name:'手臂环绕',part:['肩','手臂'],muscles:'三角肌、肩袖',type:'warm',desc:'前后各 10 圈，打开肩关节。',cues:['从小圈逐渐放大','速度慢，有控制'],svg:SVG.armcircle},
  {id:'w_shoulder',name:'肩部绕环',part:['肩'],muscles:'斜方肌、三角肌',type:'warm',desc:'双肩前后各绕 10 圈。',cues:['先向上提肩，再向后绕','别耸肩太久，保持呼吸'],svg:SVG.shoulderroll},
  {id:'w_hip',name:'髋关节环绕',part:['腿','核心'],muscles:'髋关节、臀',type:'warm',desc:'单腿绕环，左右各 8 圈。',cues:['重心放在支撑腿','骨盆保持稳定'],svg:SVG.hipcircle},
  {id:'w_catcow',name:'猫牛式',part:['背','核心'],muscles:'竖脊肌、核心',type:'warm',desc:'活动脊柱，10 次。',cues:['吸气塌腰抬头，呼气拱背收腹','动作跟着呼吸走'],svg:SVG.catcow},
  {id:'w_lunge',name:'动态弓步走',part:['腿'],muscles:'股四头肌、臀大肌',type:'warm',desc:'左右交替，各 8 步。',cues:['前膝别超过脚尖太多','躯干保持直立'],svg:SVG.lungewalk},
  {id:'w_twist',name:'躯干旋转',part:['背','核心'],muscles:'腹斜肌、胸椎',type:'warm',desc:'左右各 10 次，打开胸椎。',cues:['双脚站稳，转动来自胸椎','手臂放松跟着甩'],svg:SVG.torsotwist},
  {id:'w_squat',name:'徒手深蹲热身',part:['腿'],muscles:'股四头肌、臀大肌',type:'warm',desc:'10~15 个，不追求重量。',cues:['空手做，动作幅度做满','膝盖跟脚尖同向'],svg:SVG.airsquat},
  {id:'w_band',name:'弹力带肩外旋',part:['肩'],muscles:'肩袖、三角肌后束',type:'warm',desc:'左右各 12 次，激活肩袖。',cues:['大臂夹紧身体，只转小臂','用轻阻力，别抢速度'],svg:SVG.bandrot}
];

/* ============ 拉伸基础库 ============ */
const STRETCH_BASE = [
  {id:'s_chest',name:'门框胸部拉伸',part:['胸'],muscles:'胸大肌、胸小肌',type:'stretch',desc:'扶门框，每侧 30 秒。',cues:['手肘略高于肩','身体前倾，感受胸侧拉伸'],svg:SVG.chestdoor},
  {id:'s_lat',name:'背阔肌拉伸',part:['背'],muscles:'背阔肌',type:'stretch',desc:'举手扶柱，身体向后坐，每侧 30 秒。',cues:['手臂伸直贴耳','重心向后，髋部下沉'],svg:SVG.latstretch},
  {id:'s_ham',name:'站姿腘绳肌拉伸',part:['腿'],muscles:'腘绳肌',type:'stretch',desc:'一脚前伸勾脚，屈髋俯身，每侧 30 秒。',cues:['膝盖微屈，别锁死','背挺直，从髋部折下去'],svg:SVG.hamstretch},
  {id:'s_quad',name:'股四头肌拉伸',part:['腿'],muscles:'股四头肌',type:'stretch',desc:'站姿拉脚，每侧 30 秒。',cues:['双膝并拢，骨盆不前倾','扶着墙保持平衡'],svg:SVG.quadstretch},
  {id:'s_glute',name:'坐姿臀部拉伸',part:['腿'],muscles:'臀大肌、梨状肌',type:'stretch',desc:'坐姿抱腿，每侧 30 秒。',cues:['背部挺直，不要弓腰','把腿往胸口方向收'],svg:SVG.glutestretch},
  {id:'s_calf',name:'小腿拉伸',part:['腿'],muscles:'小腿三头肌',type:'stretch',desc:'推墙拉小腿，每侧 30 秒。',cues:['后腿伸直、脚跟踩实','脚尖朝正前方'],svg:SVG.calfstretch},
  {id:'s_tricep',name:'三头肌拉伸',part:['手臂'],muscles:'肱三头肌',type:'stretch',desc:'举手过头屈肘，每侧 30 秒。',cues:['另一只手轻拉肘部','头不要前倾'],svg:SVG.tricepstretch},
  {id:'s_cross',name:'交叉肩拉伸',part:['肩'],muscles:'三角肌后束',type:'stretch',desc:'手臂横过胸前，每侧 30 秒。',cues:['手臂贴住身体压向胸口','不要耸肩'],svg:SVG.crossshoulder},
  {id:'s_child',name:'婴儿式',part:['背','核心'],muscles:'竖脊肌、背阔肌',type:'stretch',desc:'跪姿前伏，保持 40 秒。',cues:['臀部尽量坐向脚跟','手臂向前延伸，额头放松'],svg:SVG.childpose},
  {id:'s_neck',name:'颈部侧拉',part:['肩'],muscles:'斜方肌、胸锁乳突肌',type:'stretch',desc:'头向一侧倾，每侧 20 秒。',cues:['只用手轻压，不要用力扳','另一侧肩膀下沉'],svg:SVG.neckstretch}
];

const TYPE_LABEL = {strength:'力量', cardio:'有氧', warm:'热身', stretch:'拉伸'};

/* ============ 状态 ============ */
let gym = {
  custom: [], customWarm: [], customStretch: [],
  plan: { date: '', warm: [], strength: [], cardio: [], course: [], stretch: [] }
};
let currentTab = 'today';
let selectedParts = [];
let plans = null;
let baseFilterPart = '全部';
let baseQuery = '';
let baseType = 'all';        // all | strength | cardio | warm | stretch
let mineType = 'strength';   // strength | warm | stretch
let editingId = null;
let editingKind = 'strength';
let cmParts = [];
let guideTimer = null, guideSteps = [], guideIdx = 0;

function loadGym(){
  try{
    const raw = localStorage.getItem(GYM_KEY);
    if(!raw) return;
    const o = JSON.parse(raw);
    if(o && Array.isArray(o.custom)) gym.custom = o.custom;
    if(o && Array.isArray(o.customWarm)) gym.customWarm = o.customWarm;
    if(o && Array.isArray(o.customStretch)) gym.customStretch = o.customStretch;
    if(o && o.plan && typeof o.plan === 'object'){
      gym.plan = {
        date: o.plan.date || '',
        warm: Array.isArray(o.plan.warm) ? o.plan.warm : [],
        strength: Array.isArray(o.plan.strength) ? o.plan.strength : [],
        cardio: Array.isArray(o.plan.cardio) ? o.plan.cardio : [],
        course: Array.isArray(o.plan.course) ? o.plan.course : [],
        stretch: Array.isArray(o.plan.stretch) ? o.plan.stretch : []
      };
    }
  }catch(e){}
}
function saveGym(){ try{ localStorage.setItem(GYM_KEY, JSON.stringify(gym)); }catch(e){} }

/* ============ 工具 ============ */
function matchParts(parts, sel){
  if(!parts || !parts.length) return false;
  if(parts.indexOf('全身') >= 0) return true;
  if(sel.indexOf('全身') >= 0) return true;
  return parts.some(p => sel.indexOf(p) >= 0);
}
function lines(t){ return String(t||'').split('\n').map(s=>s.trim()).filter(Boolean); }
function tagsHtml(partArr, muscles){
  const ps = (partArr||[]).map(p=>'<span class="tag part">'+esc(p)+'</span>').join('');
  const ms = String(muscles||'').split(/[、,，/]/).map(s=>s.trim()).filter(Boolean)
    .map(m=>'<span class="tag mus">'+esc(m)+'</span>').join('');
  return '<div class="tags">'+ps+ms+'</div>';
}

/* ============ Tab ============ */
function switchTab(t){
  currentTab = t;
  document.querySelectorAll('#gym-tabs button').forEach(b=>b.classList.toggle('active', b.dataset.tab===t));
  ['today','base','mine'].forEach(k=>$('tab-'+k).classList.toggle('hidden', k!==t));
  if(t==='base') renderBase();
  if(t==='mine') renderCustom();
  if(t==='today') renderToday();
}

/* ============ 今日：选部位 + 两套方案 ============ */
function renderPartChips(){
  const box = $('part-chips');
  box.innerHTML = PARTS.map(p =>
    '<button type="button" class="chip'+(selectedParts.indexOf(p)>=0?' on':'')+'" data-part="'+esc(p)+'">'+esc(p)+'</button>'
  ).join('');
  box.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{
    const p = b.dataset.part;
    const i = selectedParts.indexOf(p);
    if(i>=0) selectedParts.splice(i,1); else selectedParts.push(p);
    renderPartChips();
  });
}

function customListByKind(kind){
  if(kind==='warm') return gym.customWarm;
  if(kind==='stretch') return gym.customStretch;
  return gym.custom;
}
function pickByParts(list, max){
  return list.filter(x=>matchParts(x.part||[], selectedParts)).slice(0, max);
}

function genPlans(){
  if(!selectedParts.length){ toast('先点选今天想练的部位'); return; }
  const hasCardio = selectedParts.indexOf('有氧') >= 0;
  plans = {
    A: {   // 来自「我的库」
      warm: pickByParts(gym.customWarm, 3),
      strength: pickByParts(gym.custom, 6),
      cardio: [],
      stretch: pickByParts(gym.customStretch, 3)
    },
    B: {   // 来自「基础库」
      warm: pickByParts(WARM_BASE, 3),
      strength: pickByParts(BASE.filter(x=>x.type==='strength'), 6),
      cardio: hasCardio ? BASE.filter(x=>x.type==='cardio').slice(0,4) : [],
      stretch: pickByParts(STRETCH_BASE, 3)
    }
  };
  renderPlans();
  const el = $('plans');
  if(el && el.scrollIntoView) try{ el.scrollIntoView({behavior:'smooth', block:'nearest'}); }catch(e){}
}

function renderPlans(){
  const box = $('plans');
  if(!plans){ box.innerHTML=''; return; }
  const GROUPS = [
    ['warm', '🔥 热身'],
    ['strength', '🏋️ 力量'],
    ['cardio', '🏃 有氧'],
    ['stretch', '🧘 拉伸']
  ];
  const mk = (title, note, pkg, which) => {
    const parts = GROUPS.filter(g => pkg && pkg[g[0]] && pkg[g[0]].length);
    if(!parts.length){
      return '<div class="plan-card"><div class="plan-head">'+title+'</div>'+
        '<div class="empty small">'+note+'</div></div>';
    }
    const body = parts.map(g => {
      const list = pkg[g[0]];
      return '<div class="pl-group"><div class="pl-gname">'+g[1]+'</div>'+
        list.map(x=>'<div class="pl-item"><span class="pl-name">'+esc(x.name)+'</span>'+
          '<span class="pl-meta">'+esc([x.weight, x.sets?x.sets+'组':'', x.reps?'× '+x.reps:''].filter(Boolean).join(' · ')||'')+'</span></div>').join('')+
        '</div>';
    }).join('');
    return '<div class="plan-card"><div class="plan-head">'+title+'</div>'+body+
      '<button class="pick-btn" type="button" data-which="'+which+'">就练这套</button></div>';
  };
  box.innerHTML = '<div class="plan-cards">'+
    mk('方案 A · 我的库', '「我的库」里还没有匹配的力量 / 热身 / 拉伸，先去建几个，或者直接用方案 B', plans.A, 'A')+
    mk('方案 B · 基础库', '没有匹配的内容，换几个部位试试', plans.B, 'B')+
    '</div>';
  box.querySelectorAll('.pick-btn').forEach(b=>b.onclick=()=>applyPlan(b.dataset.which));
}

function applyPlan(which){
  const src = plans ? (which==='A'?plans.A:plans.B) : null;
  if(!src){ toast('这套还没有内容'); return; }
  const any = ['warm','strength','cardio','stretch'].some(k => src[k] && src[k].length);
  if(!any){ toast('这套还没有内容'); return; }
  const mapItems = (list, kind) => (list||[]).map(x=>({
    key: (which==='A'?'c:':'b:')+x.id,
    refId: x.id,
    name: x.name,
    src: which,
    kind: kind,
    done: false
  }));
  const strength = (src.strength||[]).map(x=>({
    key: (which==='A'?'c:':'b:')+x.id,
    refId: x.id,
    name: x.name,
    weight: x.weight || '',
    sets: x.sets || '',
    reps: x.reps || '',
    src: which,
    kind: 'strength',
    done: false
  }));
  const warm = mapItems(src.warm, 'warm');
  const stretch = mapItems(src.stretch, 'stretch');
  const cardio = (src.cardio||[]).map(x=>({key:'b:'+x.id, refId:x.id, name:x.name, minutes:20, kind:'cardio', done:false}));
  const keepCourse = (gym.plan.date === todayStr()) ? (gym.plan.course||[]) : [];
  gym.plan = { date: todayStr(), warm, strength, cardio, course: keepCourse, stretch };
  saveGym();
  renderToday();
  toast('已生成今日训练');
  const el = $('today-plan');
  if(el && el.scrollIntoView) try{ el.scrollIntoView({behavior:'smooth', block:'start'}); }catch(e){}
}

/* ============ 今日训练渲染 ============ */
function findGuide(item){
  if(!item) return null;
  if(item.src !== 'A' && !(item.key && item.key.indexOf('c:')===0)) return null;
  const arr = customListByKind(item.kind || 'strength');
  const a = arr.find(x=>x.id===item.refId);
  if(a && a.guide && a.guide.steps && a.guide.steps.length) return a.guide.steps;
  return null;
}

function renderToday(){
  const p = gym.plan || {date:'',warm:[],strength:[],cardio:[],course:[],stretch:[]};
  $('plan-date').textContent = p.date ? ('· ' + p.date) : '';
  const box = $('today-plan');
  const has = (p.warm&&p.warm.length) || (p.strength&&p.strength.length) ||
              (p.cardio&&p.cardio.length) || (p.course&&p.course.length) ||
              (p.stretch&&p.stretch.length);
  if(!has){
    box.innerHTML = '<div class="empty">还没有今日计划 —— 上面选部位，点「给我两套方案」</div>';
    return;
  }
  const html = [];

  // 通用条目：热身 / 拉伸
  const itemRow = (kind, it, i) => {
    const guide = findGuide(it);
    const sub = (it.src==='A' ? '自建' : '基础');
    return '<div class="plan-item'+(it.done?' done':'')+'" data-kind="'+kind+'" data-i="'+i+'">'+
      '<button class="pi-chk" type="button">✓</button>'+
      '<div class="pi-main"><div class="pi-name">'+esc(it.name)+
        '<span class="pi-src">'+sub+'</span></div>'+
        '<div class="pi-sub">'+esc(sub)+'</div></div>'+
      (guide?'<button class="pi-guide" type="button">▶ 指引</button>':'')+
      '</div>';
  };

  // 热身
  html.push('<div class="plan-sec"><div class="ps-title">🔥 热身</div>');
  if(!p.warm || !p.warm.length) html.push('<div class="empty small">今天还没有安排</div>');
  else p.warm.forEach((it,i)=>html.push(itemRow('warm', it, i)));
  html.push('</div>');

  // 力量
  html.push('<div class="plan-sec"><div class="ps-title">🏋️ 力量</div>');
  if(!p.strength || !p.strength.length) html.push('<div class="empty small">今天还没有安排</div>');
  else p.strength.forEach((it,i)=>{
    const guide = findGuide(it);
    html.push('<div class="plan-item'+(it.done?' done':'')+'" data-kind="strength" data-i="'+i+'">'+
      '<button class="pi-chk" type="button">✓</button>'+
      '<div class="pi-main"><div class="pi-name">'+esc(it.name)+
        '<span class="pi-src">'+(it.src==='A'?'自建':'基础')+'</span></div>'+
        '<div class="pi-sub">'+esc([it.weight, it.sets?it.sets+'组':'', it.reps?'× '+it.reps:''].filter(Boolean).join(' · ')||'—')+'</div></div>'+
      (guide?'<button class="pi-guide" type="button">▶ 指引</button>':'')+
      '</div>');
  });
  html.push('</div>');

  // 有氧
  html.push('<div class="plan-sec"><div class="ps-title">🏃 有氧</div>');
  if(!p.cardio || !p.cardio.length) html.push('<div class="empty small">今天还没有安排</div>');
  else p.cardio.forEach((it,i)=>{
    html.push('<div class="plan-item'+(it.done?' done':'')+'" data-kind="cardio" data-i="'+i+'">'+
      '<button class="pi-chk" type="button">✓</button>'+
      '<div class="pi-main"><div class="pi-name">'+esc(it.name)+'</div>'+
        '<div class="pi-sub">'+esc(it.minutes||20)+' 分钟</div></div></div>');
  });
  html.push('</div>');

  // 课程
  html.push('<div class="plan-sec"><div class="ps-title">🎟️ 课程（可选）</div>');
  if(!p.course || !p.course.length) html.push('<div class="empty small">今天不上课</div>');
  else p.course.forEach((it,i)=>{
    html.push('<div class="plan-item'+(it.done?' done':'')+'" data-kind="course" data-i="'+i+'">'+
      '<button class="pi-chk" type="button">✓</button>'+
      '<div class="pi-main"><div class="pi-name">'+esc(it.name)+'</div>'+
        '<div class="pi-sub">'+esc(it.minutes||60)+' 分钟</div></div>'+
      '<button class="pi-del" type="button">✕</button></div>');
  });
  html.push('<div class="course-add">'+
    '<input id="course-name" type="text" placeholder="课程名，例如 动感单车">'+
    '<input id="course-min" type="number" min="1" placeholder="分钟">'+
    '<button id="course-add-btn" type="button">添加</button></div>');
  html.push('</div>');

  // 拉伸
  html.push('<div class="plan-sec"><div class="ps-title">🧘 拉伸</div>');
  if(!p.stretch || !p.stretch.length) html.push('<div class="empty small">今天还没有安排</div>');
  else p.stretch.forEach((it,i)=>html.push(itemRow('stretch', it, i)));
  html.push('</div>');

  box.innerHTML = html.join('');

  // 事件
  box.querySelectorAll('.plan-item').forEach(el=>{
    const kind = el.dataset.kind, i = Number(el.dataset.i);
    const chk = el.querySelector('.pi-chk');
    if(chk) chk.onclick = ()=>{
      const arr = gym.plan[kind]; if(!arr || !arr[i]) return;
      arr[i].done = !arr[i].done; saveGym(); renderToday();
    };
    const gd = el.querySelector('.pi-guide');
    if(gd) gd.onclick = ()=>{
      const arr = gym.plan[kind] || [];
      const steps = findGuide(arr[i]);
      if(steps) playGuide(steps);
    };
    const del = el.querySelector('.pi-del');
    if(del) del.onclick = ()=>{
      gym.plan.course.splice(i,1); saveGym(); renderToday();
    };
  });
  const addBtn = $('course-add-btn');
  if(addBtn) addBtn.onclick = ()=>{
    const name = ($('course-name').value||'').trim();
    if(!name){ toast('先写课程名'); return; }
    const min = Number($('course-min').value)||60;
    gym.plan.course.push({name, minutes:min, done:false});
    gym.plan.date = gym.plan.date || todayStr();
    saveGym(); renderToday();
  };
}

/* ============ 基础动作库（力量 / 有氧 / 热身 / 拉伸）============ */
function actCard(x){
  return '<div class="act-card">'+
    '<div class="act-fig">'+(x.svg||'')+'</div>'+
    '<div class="act-info">'+
      '<div class="act-name">'+esc(x.name)+'<span class="act-type">'+(TYPE_LABEL[x.type]||'力量')+'</span></div>'+
      tagsHtml(x.part, x.muscles)+
      '<div class="act-desc">'+esc(x.desc||'')+'</div>'+
      (x.cues&&x.cues.length?'<ul class="act-cues">'+x.cues.map(c=>'<li>'+esc(c)+'</li>').join('')+'</ul>':'')+
    '</div></div>';
}

function baseSource(){
  if(baseType==='warm') return WARM_BASE;
  if(baseType==='stretch') return STRETCH_BASE;
  if(baseType==='strength') return BASE.filter(x=>x.type==='strength');
  if(baseType==='cardio') return BASE.filter(x=>x.type==='cardio');
  return BASE.concat(WARM_BASE, STRETCH_BASE); // 全部
}

function renderBase(){
  // 类型分段
  const typeBox = $('base-type');
  const typeOpts = [['all','全部'],['strength','力量'],['cardio','有氧'],['warm','热身'],['stretch','拉伸']];
  typeBox.innerHTML = typeOpts.map(o =>
    '<button type="button" class="chip'+(baseType===o[0]?' on':'')+'" data-k="'+o[0]+'">'+o[1]+'</button>').join('');
  typeBox.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{ baseType = b.dataset.k; renderBase(); });

  // 部位筛选
  const filterBox = $('base-filter');
  const opts = ['全部'].concat(PARTS);
  filterBox.innerHTML = opts.map(p =>
    '<button type="button" class="chip'+(baseFilterPart===p?' on':'')+'" data-p="'+esc(p)+'">'+esc(p)+'</button>').join('');
  filterBox.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{ baseFilterPart = b.dataset.p; renderBase(); });

  const q = baseQuery.trim().toLowerCase();
  const list = baseSource().filter(x=>{
    if(baseFilterPart!=='全部' && x.part.indexOf(baseFilterPart)<0) return false;
    if(q){
      const hay = (x.name+' '+x.part.join(' ')+' '+x.muscles+' '+(x.desc||'')).toLowerCase();
      if(hay.indexOf(q)<0) return false;
    }
    return true;
  });
  const box = $('base-list');
  box.innerHTML = list.length ? list.map(actCard).join('') : '<div class="empty">没有匹配的内容</div>';
}

/* ============ 我的动作库（力量 / 热身 / 拉伸）============ */
function renderCustom(){
  // 类型分段
  const typeBox = $('mine-type');
  const typeOpts = [['strength','力量 / 有氧'],['warm','热身'],['stretch','拉伸']];
  typeBox.innerHTML = typeOpts.map(o =>
    '<button type="button" class="chip'+(mineType===o[0]?' on':'')+'" data-k="'+o[0]+'">'+o[1]+'</button>').join('');
  typeBox.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{ mineType = b.dataset.k; renderCustom(); });

  const arr = customListByKind(mineType);
  const box = $('custom-list');
  const emptyText = mineType==='warm' ? '还没有自建热身 —— 点右上角「＋ 新建」'
    : mineType==='stretch' ? '还没有自建拉伸 —— 点右上角「＋ 新建」'
    : '还没有自建动作 —— 点右上角「＋ 新建」';
  if(!arr.length){ box.innerHTML='<div class="empty">'+emptyText+'</div>'; return; }

  box.innerHTML = arr.map(x =>
    '<div class="cus-card" data-id="'+esc(x.id)+'">'+
      '<div class="cus-main">'+
        '<div class="cus-name">'+esc(x.name||'未命名')+'</div>'+
        tagsHtml(x.part, x.muscles)+
        '<div class="cus-sub">'+esc([x.weight, x.sets?x.sets+'组':'', x.reps?'× '+x.reps:''].filter(Boolean).join(' · ')||'—')+'</div>'+
      '</div>'+
      '<div class="cus-ops">'+
        '<button class="mini-btn" type="button" data-op="edit">编辑</button>'+
        '<button class="mini-btn danger" type="button" data-op="del">删</button>'+
      '</div></div>').join('');
  box.querySelectorAll('.cus-card').forEach(card=>{
    const id = card.dataset.id;
    card.querySelector('[data-op="edit"]').onclick = ()=>openCustom(id, mineType);
    card.querySelector('[data-op="del"]').onclick = ()=>{
      if(confirm('删除这个动作？')){
        const i = arr.findIndex(x=>x.id===id);
        if(i>=0) arr.splice(i,1);
        saveGym(); renderCustom();
      }
    };
  });
}

function renderCmParts(){
  const box = $('cm-parts');
  box.innerHTML = PARTS.map(p =>
    '<button type="button" class="chip'+(cmParts.indexOf(p)>=0?' on':'')+'" data-p="'+esc(p)+'">'+esc(p)+'</button>').join('');
  box.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{
    const p = b.dataset.p;
    const i = cmParts.indexOf(p);
    if(i>=0) cmParts.splice(i,1); else cmParts.push(p);
    renderCmParts();
  });
}
function stepRow(s){
  return '<div class="cm-step">'+
    '<input class="cm-step-text" type="text" placeholder="这一步做什么" value="'+esc((s&&s.text)||'')+'">'+
    '<input class="cm-step-cd" type="number" min="0" placeholder="秒" value="'+esc((s&&s.cd)||'')+'">'+
    '<button type="button" class="cm-step-del">✕</button></div>';
}
function bindStepRows(){
  document.querySelectorAll('#cm-steps .cm-step-del').forEach(b=>b.onclick=()=>b.parentNode.remove());
}
function openCustom(id, kind){
  editingId = id || null;
  editingKind = kind || mineType || 'strength';
  const arr = customListByKind(editingKind);
  const x = id ? arr.find(a=>a.id===id) : null;
  const label = editingKind==='warm' ? '热身' : (editingKind==='stretch' ? '拉伸' : '动作');
  $('cm-title').textContent = (id ? '编辑' : '新建') + label;
  $('cm-name').value = x ? (x.name||'') : '';
  cmParts = x && x.part ? x.part.slice() : [];
  renderCmParts();
  $('cm-muscles').value = x ? (x.muscles||'') : '';
  $('cm-weight').value = x ? (x.weight||'') : '';
  $('cm-sets').value = (x && x.sets) ? x.sets : '';
  $('cm-reps').value = x ? (x.reps||'') : '';
  $('cm-do').value = x && x.notesDo ? x.notesDo.join('\n') : '';
  $('cm-avoid').value = x && x.notesAvoid ? x.notesAvoid.join('\n') : '';
  // 热身 / 拉伸不需要重量、组数、次数
  const sf = $('cm-strength-fields');
  if(sf) sf.style.display = (editingKind==='strength') ? '' : 'none';
  const steps = (x && x.guide && x.guide.steps) ? x.guide.steps : [];
  $('cm-steps').innerHTML = steps.map(stepRow).join('');
  bindStepRows();
  $('custom-modal').classList.remove('hidden');
}
function closeCustom(){ $('custom-modal').classList.add('hidden'); editingId = null; }
function saveCustom(){
  const name = ($('cm-name').value||'').trim();
  if(!name){ toast('先写名称'); return; }
  const steps = [...document.querySelectorAll('#cm-steps .cm-step')].map(r=>{
    const t = (r.querySelector('.cm-step-text').value||'').trim();
    const cd = Number(r.querySelector('.cm-step-cd').value)||0;
    return { text:t, cd:cd };
  }).filter(s=>s.text);
  const isStrength = editingKind === 'strength';
  const obj = {
    id: editingId || ('c'+Date.now()+Math.floor(Math.random()*1000)),
    name: name,
    part: cmParts.slice(),
    muscles: ($('cm-muscles').value||'').trim(),
    weight: isStrength ? ($('cm-weight').value||'').trim() : '',
    sets: isStrength ? (Number($('cm-sets').value)||'') : '',
    reps: isStrength ? ($('cm-reps').value||'').trim() : '',
    notesDo: lines($('cm-do').value),
    notesAvoid: lines($('cm-avoid').value)
  };
  if(steps.length) obj.guide = { steps };
  const arr = customListByKind(editingKind);
  if(editingId){
    const i = arr.findIndex(a=>a.id===editingId);
    if(i>=0) arr[i] = obj; else arr.push(obj);
  }else arr.push(obj);
  saveGym(); closeCustom(); renderCustom(); toast('已保存');
}

/* ============ 跟练指引 ============ */
function playGuide(steps){
  if(!steps || !steps.length) return;
  guideSteps = steps.map(s=>({text:s.text||'', cd:Number(s.cd)||0}));
  guideIdx = 0;
  $('guide-overlay').classList.remove('hidden');
  showGuide();
}
function showGuide(){
  if(guideIdx >= guideSteps.length){ closeGuide(); return; }
  const s = guideSteps[guideIdx];
  $('guide-line').textContent = s.text || '';
  $('guide-hint').textContent = guideIdx < guideSteps.length-1 ? '点一下继续' : '点一下结束';
  clearInterval(guideTimer);
  const numEl = $('guide-num');
  if(s.cd > 0){
    let left = s.cd;
    numEl.textContent = left;
    guideTimer = setInterval(()=>{
      left--;
      numEl.textContent = left>0 ? left : '';
      if(left <= 0){ clearInterval(guideTimer); guideTimer = null; }
    }, 1000);
  }else{
    numEl.textContent = '';
  }
}
function closeGuide(){
  clearInterval(guideTimer); guideTimer = null;
  $('guide-overlay').classList.add('hidden');
  guideSteps = []; guideIdx = 0;
}

/* ============ 绑定 ============ */
function bindGym(){
  document.querySelectorAll('#gym-tabs button').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));
  $('gen-plans').onclick = genPlans;
  $('base-search').addEventListener('input', e=>{ baseQuery = e.target.value; renderBase(); });
  $('add-custom').onclick = ()=>openCustom(null);
  $('cm-add-step').onclick = ()=>{ $('cm-steps').insertAdjacentHTML('beforeend', stepRow(null)); bindStepRows(); };
  $('cm-cancel').onclick = closeCustom;
  $('cm-save').onclick = saveCustom;
  $('act-close').onclick = ()=>$('act-modal').classList.add('hidden');
  $('guide-close').onclick = (e)=>{ e.stopPropagation(); closeGuide(); };
  $('guide-overlay').onclick = ()=>{ guideIdx++; showGuide(); };
}

/* ============ 启动 ============ */
loadGym();
bindGym();
renderPartChips();
renderToday();
renderBase();
renderCustom();
switchTab('today');
