/* ATP 车间 · 今日训练
   数据：基础动作库（内置常量）+ 我的动作库（localStorage: mito_gym_v1）
*/
const GYM_KEY = 'mito_gym_v1';
const GYM_VERSION = '20261227e';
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

const PARTS = ['胸','背','腿','臀','肩','手臂','核心','全身','有氧'];

/* ============ 基础动作库 ============ */
const BASE = [
  /* 胸 */
  {id:'b_bench',name:'杠铃卧推',part:['胸'],muscles:'胸大肌、三角肌前束、肱三头肌',type:'strength',desc:'练胸最经典的复合动作。',cues:['肩胛后缩下沉，背部贴紧凳面','脚踩实地面，腰部留一手掌空隙','下放到胸口中线，控制节奏']},
  {id:'b_db_bench',name:'哑铃卧推',part:['胸'],muscles:'胸大肌、三角肌前束、肱三头肌',type:'strength',desc:'活动幅度更大的卧推变式，左右更均衡。',cues:['两只哑铃下放保持在一条线','下放到肘部略低于身体','推起时不要锁死肘关节']},
  {id:'b_incline',name:'上斜哑铃卧推',part:['胸'],muscles:'上胸、三角肌前束',type:'strength',desc:'练上胸的首选。',cues:['凳面角度 30°~45° 为宜','哑铃略收向内，顶峰稍停']},
  {id:'b_pushup',name:'俯卧撑',part:['胸','手臂'],muscles:'胸大肌、肱三头肌、核心',type:'strength',desc:'徒手练胸，随时可做。',cues:['身体呈一条直线，别塌腰','胸口贴近地面再推起']},
  {id:'b_fly',name:'哑铃飞鸟',part:['胸'],muscles:'胸大肌',type:'strength',desc:'孤立胸口，找回泵感。',cues:['手肘微屈固定角度','像抱树一样画弧','下放有牵拉感即可，不必碰到']},

  /* 背 */
  {id:'b_pullup',name:'引体向上',part:['背'],muscles:'背阔肌、大圆肌、肱二头肌',type:'strength',desc:'练背之王，能做几个做几个。',cues:['先沉肩再拉，用背发力','下巴过杠即可，下放要慢']},
  {id:'b_latpull',name:'高位下拉',part:['背'],muscles:'背阔肌、大圆肌',type:'strength',desc:'引体的器械替代，控制重量。',cues:['握距略宽于肩','拉向锁骨方向，胸口上挺','下放回位时让背充分拉伸']},
  {id:'b_row',name:'杠铃划船',part:['背'],muscles:'背阔肌、菱形肌、斜方肌',type:'strength',desc:'练背厚度。',cues:['髋铰链俯身约 45°，背部挺直','拉到下腹附近，肘向后走']},
  {id:'b_seated_row',name:'坐姿划船',part:['背'],muscles:'背阔肌、菱形肌、肱二头肌',type:'strength',desc:'稳定的水平划船动作。',cues:['膝微屈，躯干保持直立','先收肩胛再拉手，别靠身体后仰']},
  {id:'b_db_row',name:'单臂哑铃划船',part:['背'],muscles:'背阔肌、菱形肌',type:'strength',desc:'单手练背，找背的发力感。',cues:['一腿跪凳，另一脚撑地','拉到腰侧，想象用肘找腰']},

  /* 腿 */
  {id:'b_squat',name:'杠铃深蹲',part:['腿','臀'],muscles:'股四头肌、臀大肌、核心',type:'strength',desc:'下肢王牌复合动作。',cues:['脚与肩同宽，脚尖微外八','膝盖跟随脚尖方向','下蹲至大腿与地面平行']},
  {id:'b_legpress',name:'腿举',part:['腿','臀'],muscles:'股四头肌、臀大肌',type:'strength',desc:'安全的练腿器械。',cues:['脚掌踩实踏板，膝盖不要内扣','下放至 90°，别让腰离开靠垫']},
  {id:'b_rdl',name:'罗马尼亚硬拉',part:['腿','背','臀'],muscles:'腘绳肌、臀大肌、竖脊肌',type:'strength',desc:'练臀腿后链。',cues:['膝微屈，屈髋向后坐','杠铃贴着大腿下滑','感到大腿后侧拉伸即可起身']},
  {id:'b_legcurl',name:'腿弯举',part:['腿'],muscles:'腘绳肌',type:'strength',desc:'孤立大腿后侧。',cues:['臀部贴紧垫子，别借力','动作慢，顶峰停一秒']},
  {id:'b_split_squat',name:'保加利亚分腿蹲',part:['腿','臀'],muscles:'股四头肌、臀大肌',type:'strength',desc:'单腿练花瓣，稳定性要求高。',cues:['前腿膝盖不要内扣','重心放在前脚，后脚只是支撑']},

  /* 肩 */
  {id:'b_shoulder_press',name:'哑铃肩推',part:['肩'],muscles:'三角肌前束、三角肌中束、肱三头肌',type:'strength',desc:'练肩围度的主力。',cues:['核心收紧，别塌腰','推起时手肘不要完全锁死','下放到耳边两侧']},
  {id:'b_lateral_raise',name:'侧平举',part:['肩'],muscles:'三角肌中束',type:'strength',desc:'把肩练宽的关键动作。',cues:['手肘微屈，哑铃略向前','抬到与肩同高即可','全程用三角肌，不要耸肩']},
  {id:'b_face_pull',name:'面拉',part:['肩','背'],muscles:'三角肌后束、斜方肌',type:'strength',desc:'练后束，改善圆肩。',cues:['拉向面部，肘部抬高','顶峰时手肘打开，像两个月牙']},

  /* 手臂 */
  {id:'b_curl',name:'哑铃弯举',part:['手臂'],muscles:'肱二头肌',type:'strength',desc:'最经典的练二头动作。',cues:['大臂夹紧身体，不要甩','下放慢，到手臂接近伸直']},
  {id:'b_pushdown',name:'绳索下压',part:['手臂'],muscles:'肱三头肌',type:'strength',desc:'练三头，练粗手臂必备。',cues:['大臂固定不动，只动前臂','下压到底稍微外展小臂']},

  /* 核心 */
  {id:'b_plank',name:'平板支撑',part:['核心'],muscles:'腹横肌、核心',type:'strength',desc:'练核心稳定，不是比谁久。',cues:['肘在肩正下方','臀部比肩略高一点，别塌腰','保持呼吸，不要憋气']},
  {id:'b_crunch',name:'卷腹',part:['核心'],muscles:'腹直肌',type:'strength',desc:'练腹，别做成仰卧起坐。',cues:['下背贴地，用腹发力卷起','下巴与胸口保持一拳距离','起来时呼气']},
  {id:'b_twist',name:'俄罗斯转体',part:['核心'],muscles:'腹斜肌、腹直肌',type:'strength',desc:'练腹斜肌。',cues:['双脚可离地增加难度','转体时带动肩膀，不是手甩']},

  /* 有氧 */
  {id:'b_treadmill',name:'跑步机',part:['有氧'],muscles:'心肺、下肢',type:'cardio',desc:'最常用的有氧器械。',cues:['先快走 3 分钟热身','坡度 1~2 更接近路跑','心率控制在 130~150 之间']},
  {id:'b_elliptical',name:'椭圆机',part:['有氧'],muscles:'心肺、上肢下肢',type:'cardio',desc:'膝关节压力小的有氧器械。',cues:['脚掌不要离开踏板','手扶把手，上下肢配合发力']},
  {id:'b_bike',name:'动感单车',part:['有氧'],muscles:'心肺、下肢',type:'cardio',desc:'节奏感强的有氧器械。',cues:['座椅高度调到髋关节','踏频保持 70~90']},
  {id:'b_rower',name:'划船机',part:['有氧','背'],muscles:'心肺、背、腿',type:'cardio',desc:'全身参与的有氧器械。',cues:['顺序：腿→背→手','回位：手→背→腿','腿部发力占六成']},
  {id:'b_jumping_jack',name:'开合跳',part:['有氧','全身'],muscles:'心肺、全身',type:'cardio',desc:'徒手热身/有氧好动作。',cues:['落地前脚掌先着地','节奏稳定，不要越跳越快']},
  {id:'b_jumprope',name:'跳绳',part:['有氧','全身'],muscles:'心肺、小腿',type:'cardio',desc:'高效燃脂，几分钟就出汗。',cues:['手腕发力摇绳，大臂贴身','落地用前脚掌，别跳太高']}
];

/* ============ 热身基础库 ============ */
const WARM_BASE = [
  {id:'w_jack',name:'原地开合跳',part:['全身'],muscles:'心肺、全身',type:'warm',desc:'30 秒把心率提起来。',cues:['前脚掌落地，膝盖微屈缓冲','速度不用快，节奏稳即可']},
  {id:'w_highknee',name:'高抬腿',part:['全身','腿'],muscles:'髋屈肌、股四头肌、心肺',type:'warm',desc:'20~30 秒，带动下肢。',cues:['大腿抬到与地面平行','落地轻，不要砸地']},
  {id:'w_armcircle',name:'手臂环绕',part:['肩','手臂'],muscles:'三角肌、肩袖',type:'warm',desc:'前后各 10 圈，打开肩关节。',cues:['从小圈逐渐放大','速度慢，有控制']},
  {id:'w_shoulder',name:'肩部绕环',part:['肩'],muscles:'斜方肌、三角肌',type:'warm',desc:'双肩前后各绕 10 圈。',cues:['先向上提肩，再向后绕','别耸肩太久，保持呼吸']},
  {id:'w_hip',name:'髋关节环绕',part:['腿','臀','核心'],muscles:'髋关节、臀',type:'warm',desc:'单腿绕环，左右各 8 圈。',cues:['重心放在支撑腿','骨盆保持稳定']},
  {id:'w_catcow',name:'猫牛式',part:['背','核心'],muscles:'竖脊肌、核心',type:'warm',desc:'活动脊柱，10 次。',cues:['吸气塌腰抬头，呼气拱背收腹','动作跟着呼吸走']},
  {id:'w_lunge',name:'动态弓步走',part:['腿','臀'],muscles:'股四头肌、臀大肌',type:'warm',desc:'左右交替，各 8 步。',cues:['前膝别超过脚尖太多','躯干保持直立']},
  {id:'w_twist',name:'躯干旋转',part:['背','核心'],muscles:'腹斜肌、胸椎',type:'warm',desc:'左右各 10 次，打开胸椎。',cues:['双脚站稳，转动来自胸椎','手臂放松跟着甩']},
  {id:'w_squat',name:'徒手深蹲热身',part:['腿','臀'],muscles:'股四头肌、臀大肌',type:'warm',desc:'10~15 个，不追求重量。',cues:['空手做，动作幅度做满','膝盖跟脚尖同向']},
  {id:'w_band',name:'弹力带肩外旋',part:['肩'],muscles:'肩袖、三角肌后束',type:'warm',desc:'左右各 12 次，激活肩袖。',cues:['大臂夹紧身体，只转小臂','用轻阻力，别抢速度']}
];

/* ============ 拉伸基础库 ============ */
const STRETCH_BASE = [
  {id:'s_chest',name:'门框胸部拉伸',part:['胸'],muscles:'胸大肌、胸小肌',type:'stretch',desc:'扶门框，每侧 30 秒。',cues:['手肘略高于肩','身体前倾，感受胸侧拉伸']},
  {id:'s_lat',name:'背阔肌拉伸',part:['背'],muscles:'背阔肌',type:'stretch',desc:'举手扶柱，身体向后坐，每侧 30 秒。',cues:['手臂伸直贴耳','重心向后，髋部下沉']},
  {id:'s_ham',name:'站姿腘绳肌拉伸',part:['腿'],muscles:'腘绳肌',type:'stretch',desc:'一脚前伸勾脚，屈髋俯身，每侧 30 秒。',cues:['膝盖微屈，别锁死','背挺直，从髋部折下去']},
  {id:'s_quad',name:'股四头肌拉伸',part:['腿'],muscles:'股四头肌',type:'stretch',desc:'站姿拉脚，每侧 30 秒。',cues:['双膝并拢，骨盆不前倾','扶着墙保持平衡']},
  {id:'s_glute',name:'坐姿臀部拉伸',part:['腿','臀'],muscles:'臀大肌、梨状肌',type:'stretch',desc:'坐姿抱腿，每侧 30 秒。',cues:['背部挺直，不要弓腰','把腿往胸口方向收']},
  {id:'s_calf',name:'小腿拉伸',part:['腿'],muscles:'小腿三头肌',type:'stretch',desc:'推墙拉小腿，每侧 30 秒。',cues:['后腿伸直、脚跟踩实','脚尖朝正前方']},
  {id:'s_tricep',name:'三头肌拉伸',part:['手臂'],muscles:'肱三头肌',type:'stretch',desc:'举手过头屈肘，每侧 30 秒。',cues:['另一只手轻拉肘部','头不要前倾']},
  {id:'s_cross',name:'交叉肩拉伸',part:['肩'],muscles:'三角肌后束',type:'stretch',desc:'手臂横过胸前，每侧 30 秒。',cues:['手臂贴住身体压向胸口','不要耸肩']},
  {id:'s_child',name:'婴儿式',part:['背','核心'],muscles:'竖脊肌、背阔肌',type:'stretch',desc:'跪姿前伏，保持 40 秒。',cues:['臀部尽量坐向脚跟','手臂向前延伸，额头放松']},
  {id:'s_neck',name:'颈部侧拉',part:['肩'],muscles:'斜方肌、胸锁乳突肌',type:'stretch',desc:'头向一侧倾，每侧 20 秒。',cues:['只用手轻压，不要用力扳','另一侧肩膀下沉']}
];

const TYPE_LABEL = {strength:'力量', cardio:'有氧', warm:'热身', stretch:'拉伸'};

/* 有动图（ex/gif/{id}.gif）的动作，其余只有起始/结束两张静帧 */
const GIF_IDS = [
  'b_bench', 'b_db_bench', 'b_incline', 'b_pushup', 'b_fly', 'b_pullup', 'b_latpull', 'b_row',
  'b_seated_row', 'b_db_row', 'b_squat', 'b_legpress', 'b_rdl', 'b_legcurl', 'b_split_squat',
  'b_shoulder_press', 'b_lateral_raise', 'b_face_pull', 'b_curl', 'b_pushdown', 'b_plank',
  'b_crunch', 'b_twist', 'b_treadmill', 'b_elliptical', 'b_bike', 'b_jumping_jack', 'b_jumprope',
  'w_jack', 'w_highknee', 'w_lunge', 'w_twist', 'w_squat', 'w_band',
  's_chest', 's_lat', 's_ham', 's_quad', 's_glute', 's_calf', 's_tricep', 's_cross', 's_neck'
];

/* ============ 状态 ============ */
let gym = {
  custom: [], customCardio: [], customWarm: [], customStretch: [],
  plans: {},         // 每天一份训练安排：{ 'YYYY-MM-DD': plan }
  plan: null,        // 正在看的那一天 = plans[viewDate]（同一对象）
  logs: {},          // 打卡记录：{ 'YYYY-MM-DD': { date, at, plan:{...} } }
  records: {}        // 动作历史记录：{ 'a:<自建id>|b:<基础id>': [ {id, weight, sets, reps, date, at} ] }
};
let viewDate = todayStr();   // 正在安排的日期（默认今天，可提前排后面几天）
let lastDay = todayStr();    // 上次见到「今天」是哪天，用来发现跨过十二点
let midnightTimer = null;
let currentTab = 'today';
let selectedParts = [];
let plans = null;
let baseFilterPart = '全部';
let baseQuery = '';
let baseType = 'all';        // all | strength | cardio | warm | stretch
let mineType = 'strength';   // strength | warm | stretch
let mineQuery = '';          // 我的库：关键字搜索
let minePart = '全部';        // 我的库：按部位标签筛选（全部 | 胸 背 腿 臀 肩 手臂 核心 全身 有氧）
let editingId = null;
let editingKind = 'strength';   // 打开编辑时所在的库（保存时用来判断有没有换类型）
let cmKind = 'strength';        // 编辑弹窗里选的类型：strength | warm | stretch（可直接改，保存后搬到对应库）
let cmParts = [];
let cmPics = [];    // 编辑弹窗里在编的图片（草稿数组，可多张）：每项 {kind, img:{ref?,file?,url,type,name}, video:{...}, changed, orig}
let cmPic = null;   // 兼容镜像 = cmPics 的第一张（没有就 null）
let guideTimer = null, guideSteps = [], guideIdx = 0;
let guideMedia = null;   // 指引里展示的动作媒体：{pics, pic}（我的库上传的图 / 动图 / 视频，倒计时上方并排播前两张）
let swapCtx = null;   // 搜索替换的目标：{scope:'plan',which,kind,i} / {scope:'today',kind,i}
let calView = null;   // 待办日历当前显示月份 {y, m(0-11)}
let calSel = '';      // 日历里选中的日期

function normPlan(p, d){
  p = p && typeof p === 'object' ? p : {};
  return {
    date: d,
    warm: Array.isArray(p.warm) ? p.warm : [],
    strength: Array.isArray(p.strength) ? p.strength : [],
    cardio: Array.isArray(p.cardio) ? p.cardio : [],
    course: Array.isArray(p.course) ? p.course : [],
    stretch: Array.isArray(p.stretch) ? p.stretch : []
  };
}
/* 取（必要时建）某一天的安排，返回的正是 gym.plans[date] 本身 */
function ensurePlan(d){
  d = d || viewDate || todayStr();
  if(!gym.plans || typeof gym.plans !== 'object' || Array.isArray(gym.plans)) gym.plans = {};
  gym.plans[d] = normPlan(gym.plans[d], d);
  return gym.plans[d];
}
function loadGym(){
  try{
    const raw = localStorage.getItem(GYM_KEY);
    if(!raw) return;
    const o = JSON.parse(raw);
    if(o && Array.isArray(o.custom)) gym.custom = o.custom;
    if(o && Array.isArray(o.customWarm)) gym.customWarm = o.customWarm;
    if(o && Array.isArray(o.customCardio)) gym.customCardio = o.customCardio;
    if(o && Array.isArray(o.customStretch)) gym.customStretch = o.customStretch;
    if(o && o.plans && typeof o.plans === 'object' && !Array.isArray(o.plans)){
      Object.keys(o.plans).forEach(k=>{
        if(/^\d{4}-\d{2}-\d{2}$/.test(k)) gym.plans[k] = normPlan(o.plans[k], k);
      });
    }
    // 老数据只有一个 plan：按它自己的日期归位（没有日期就当今天的）
    if(o && o.plan && typeof o.plan === 'object'){
      const d = /^\d{4}-\d{2}-\d{2}$/.test(o.plan.date||'') ? o.plan.date : todayStr();
      if(!gym.plans[d]) gym.plans[d] = normPlan(o.plan, d);
    }
    if(o && o.logs && typeof o.logs === 'object' && !Array.isArray(o.logs)) gym.logs = o.logs;
    if(o && o.records && typeof o.records === 'object' && !Array.isArray(o.records)) gym.records = o.records;
  }catch(e){}
}
function saveGym(){
  try{
    if(!gym.plans || typeof gym.plans !== 'object' || Array.isArray(gym.plans)) gym.plans = {};
    if(viewDate && gym.plan) gym.plans[viewDate] = gym.plan;
    localStorage.setItem(GYM_KEY, JSON.stringify({
      custom: gym.custom, customCardio: gym.customCardio, customWarm: gym.customWarm, customStretch: gym.customStretch,
      plan: gym.plan, plans: gym.plans, logs: gym.logs, records: gym.records
    }));
  }catch(e){}
}

/* 某天排了多少条；以及已经提前排好的日期（今天及以后） */
function planItemCount(p){
  if(!p) return 0;
  return ['warm','strength','cardio','course','stretch'].reduce((n,k)=>n+((p[k]||[]).length),0);
}
function upcomingDates(){
  const t = todayStr();
  return Object.keys(gym.plans || {}).filter(k=>k >= t && planItemCount(gym.plans[k]) > 0).sort();
}

/* ============ 跨过十二点：前一日的方案自动清空 ============ */
function purgeStalePlans(){
  const t = todayStr();
  let n = 0;
  if(gym.plans) Object.keys(gym.plans).forEach(k=>{
    if(k < t){ delete gym.plans[k]; n++; }
  });
  return n;
}
function rolloverIfNeeded(){
  const t = todayStr();
  if(t === lastDay) return false;
  lastDay = t;
  const removed = purgeStalePlans();
  if(viewDate < t || !gym.plans[viewDate]) viewDate = t;
  gym.plan = ensurePlan(viewDate);
  saveGym();
  renderToday(); renderCal();
  syncDayInput();
  if(removed) toast('新的一天，前一天的训练方案已清空');
  return true;
}
function scheduleMidnight(){
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 3, 0);
  const ms = Math.max(1000, next.getTime() - now.getTime());
  clearTimeout(midnightTimer);
  midnightTimer = setTimeout(()=>{ rolloverIfNeeded(); scheduleMidnight(); }, ms);
}
function setViewDate(d){
  const t = todayStr();
  if(!/^\d{4}-\d{2}-\d{2}$/.test(d||'')){
    d = t;
  }
  if(d < t){
    toast('已经过去的日期不用排计划');
    d = t;
  }
  viewDate = d;
  gym.plan = ensurePlan(d);
  syncDayInput();
  renderToday();
}
function syncDayInput(){
  const inp = $('plan-day');
  if(inp){
    inp.min = todayStr();
    inp.value = viewDate;
  }
  const hint = $('day-hint');
  if(hint){
    const t = todayStr();
    hint.textContent = viewDate === t ? ''
      : (viewDate === addDays(t, 1) ? '明天' : (viewDate > t ? '提前排' : ''));
  }
  const backBtn = $('day-today-btn');
  if(backBtn) backBtn.disabled = (viewDate === todayStr());
}
function addDays(d, n){
  const p = String(d||'').split('-').map(Number);
  const dt = new Date(p[0], (p[1]||1)-1, p[2]||1);
  dt.setDate(dt.getDate() + n);
  return dt.getFullYear() + '-' + ('0'+(dt.getMonth()+1)).slice(-2) + '-' + ('0'+dt.getDate()).slice(-2);
}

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
  if(t==='today'){ renderToday(); renderCal(); }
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

/* ============ 我的库：图片 / GIF 动图 / 实况图（IndexedDB 存文件，页面里自动播放） ============ */
const GYM_FILE_DB = 'mito_gym_files';
const PIC_MAX = 40 * 1024 * 1024;    // 单个文件上限 40MB
const PIC_KIND_LABEL = { img:'图片', gif:'动图', video:'视频', live:'实况' };
let fileDb = null;
const fileUrls = {};     // ref -> blob: / data: （页面渲染直接用）
const memFiles = {};     // 没有 IndexedDB 时的兜底（只在本次会话有效）

function hasIdb(){
  try{ return typeof indexedDB !== 'undefined' && !!indexedDB && typeof indexedDB.open === 'function'; }
  catch(e){ return false; }
}
function openFileDb(){
  return new Promise((res, rej)=>{
    if(!hasIdb()) return rej(new Error('no idb'));
    if(fileDb) return res(fileDb);
    let rq;
    try{ rq = indexedDB.open(GYM_FILE_DB, 1); }catch(e){ return rej(e); }
    rq.onupgradeneeded = ()=>{ const db = rq.result; if(!db.objectStoreNames.contains('files')) db.createObjectStore('files', {keyPath:'ref'}); };
    rq.onsuccess = ()=>{ fileDb = rq.result; res(fileDb); };
    rq.onerror = ()=>rej(rq.error || new Error('idb open failed'));
  });
}
function idbPutFile(rec){
  return openFileDb().then(db=>new Promise((res, rej)=>{
    const tx = db.transaction('files','readwrite');
    tx.objectStore('files').put(rec);
    tx.oncomplete = ()=>res(true);
    tx.onerror = ()=>rej(tx.error || new Error('idb put failed'));
    tx.onabort = ()=>rej(tx.error || new Error('idb put aborted'));
  }));
}
function idbGetFile(ref){
  return openFileDb().then(db=>new Promise((res, rej)=>{
    const tx = db.transaction('files','readonly');
    const rq = tx.objectStore('files').get(ref);
    rq.onsuccess = ()=>res(rq.result || null);
    rq.onerror = ()=>rej(rq.error || new Error('idb get failed'));
  }));
}
function idbDelFile(ref){
  return openFileDb().then(db=>new Promise((res, rej)=>{
    const tx = db.transaction('files','readwrite');
    tx.objectStore('files').delete(ref);
    tx.oncomplete = ()=>res(true);
    tx.onerror = ()=>rej(tx.error || new Error('idb del failed'));
  }));
}
function readAsDataUrl(blob){
  return new Promise(res=>{
    try{
      const fr = new FileReader();
      fr.onload = ()=>res(String(fr.result || ''));
      fr.onerror = ()=>res('');
      fr.readAsDataURL(blob);
    }catch(e){ res(''); }
  });
}
/* blob → 可渲染的 address（优先 blob:，环境不支持就用 data:） */
async function urlForBlob(blob){
  if(typeof blob === 'string') return blob;
  try{
    if(typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function'){
      const u = URL.createObjectURL(blob);
      if(u) return u;
    }
  }catch(e){}
  return await readAsDataUrl(blob);
}
function newFileRef(tag){
  return 'g' + tag + Date.now().toString(36) + Math.floor(Math.random()*46656).toString(36);
}
async function saveFileBlob(ref, file){
  const rec = { ref: ref, blob: file, name: file.name || '', type: file.type || '' };
  let ok = false;
  if(hasIdb()){
    try{ await idbPutFile(rec); ok = true; }catch(e){ ok = false; }
  }
  if(!ok) memFiles[ref] = rec;
  fileUrls[ref] = await urlForBlob(file);
  return fileUrls[ref];
}
async function loadFileUrl(ref){
  if(fileUrls[ref]) return fileUrls[ref];
  let rec = memFiles[ref] || null;
  if(!rec && hasIdb()){
    try{ rec = await idbGetFile(ref); }catch(e){ rec = null; }
  }
  if(rec && rec.blob){ fileUrls[ref] = await urlForBlob(rec.blob); }
  return fileUrls[ref] || '';
}
function picRefs(pic){
  const out = [];
  if(!pic) return out;
  if(pic.imgRef) out.push(pic.imgRef);
  if(pic.videoRef) out.push(pic.videoRef);
  return out;
}
/* 一个自建动作的全部图：新数据放在 pics 数组，老数据只有单个 pic（或直接是个数组） */
function itemPics(x){
  if(!x) return [];
  if(Array.isArray(x.pics)) return x.pics.filter(Boolean);
  if(Array.isArray(x.pic)) return x.pic.filter(Boolean);
  if(x.pic) return [x.pic];
  return [];
}
function picsRefs(pics){
  const out = [];
  (Array.isArray(pics) ? pics : [pics]).forEach(p=>{ picRefs(p).forEach(r=>{ if(out.indexOf(r) < 0) out.push(r); }); });
  return out;
}
function eachCustomItem(fn){
  allCustomLists().forEach(list=>(list||[]).forEach(fn));
}
function allPicRefs(){
  const out = [];
  eachCustomItem(x=>{ picsRefs(itemPics(x)).forEach(r=>{ if(out.indexOf(r) < 0) out.push(r); }); });
  return out;
}
/* 没有 IndexedDB 的环境：把图片以 data: 形式塞进记录里，至少刷新不丢 */
function primeInlinePicData(){
  eachCustomItem(x=>{
    itemPics(x).forEach(p=>{
      if(p.imgRef && p.imgData && !fileUrls[p.imgRef]) fileUrls[p.imgRef] = p.imgData;
      if(p.videoRef && p.videoData && !fileUrls[p.videoRef]) fileUrls[p.videoRef] = p.videoData;
    });
  });
}
async function hydrateGymFiles(){
  const refs = allPicRefs();
  if(!refs.length) return 0;
  let n = 0;
  for(let i=0;i<refs.length;i++){ const u = await loadFileUrl(refs[i]); if(u) n++; }
  if(currentTab === 'mine') renderCustom();
  renderToday();
  return n;
}
/* 删掉没被任何动作引用的图片文件（可传单张 pic 或 pic 数组） */
async function dropUnusedFiles(oldPics){
  const used = allPicRefs();
  const olds = picsRefs(oldPics).filter(r=>used.indexOf(r) < 0);
  for(let i=0;i<olds.length;i++){
    const r = olds[i];
    if(hasIdb()){ try{ await idbDelFile(r); }catch(e){} }
    delete memFiles[r]; delete fileUrls[r];
  }
}

/* --- 渲染：小缩略图 / 大图 / 弹窗预览 --- */
function picKindOf(pic){ return (pic && PIC_KIND_LABEL[pic.kind]) ? pic.kind : ((pic && pic.videoRef) ? 'video' : 'img'); }
function picUrlsOf(pic){
  return {
    kind: picKindOf(pic),
    img: pic && pic.imgRef ? (fileUrls[pic.imgRef] || pic.imgData || '') : '',
    video: pic && pic.videoRef ? (fileUrls[pic.videoRef] || pic.videoData || '') : ''
  };
}
function picElHtml(u, size){
  const cls = size === 'thumb' ? 'pic-thumb' : 'pic-big';
  const v = u.video, i = u.img;
  const vattr = ' autoplay loop muted playsinline webkit-playsinline preload="'+(size==='thumb'?'metadata':'auto')+'"';
  if(v && (u.kind === 'video' || u.kind === 'live')){
    return '<video class="'+cls+'" src="'+esc(v)+'"'+(i?' poster="'+esc(i)+'"':'')+vattr+'></video>';
  }
  if(i) return '<img class="'+cls+'" src="'+esc(i)+'" alt="">';
  if(v) return '<video class="'+cls+'" src="'+esc(v)+'"'+vattr+'></video>';
  return '';
}
function picThumbHtml(pic, cls, count){
  if(!pic) return '';
  const c = cls || 'cus-pic';
  const u = picUrlsOf(pic);
  const inner = picElHtml(u, 'thumb');
  if(!inner) return '<div class="'+c+' cus-pic-empty">图</div>';
  return '<div class="'+c+'">'+inner+
    (u.kind==='gif'||u.kind==='video'||u.kind==='live' ? '<span class="pic-dot">'+PIC_KIND_LABEL[u.kind]+'</span>' : '')+
    ((count && count > 1) ? '<span class="pic-count">'+count+'</span>' : '')+
    '</div>';
}
/* 用 innerHTML 塞进来的 video 在手机（尤其 iOS）经常只停在第一帧：
   显式补上 muted / loop / playsinline 属性并主动 play()，让它真的动起来 */
function kickMedia(root){
  const box = root || document;
  if(!box || !box.querySelectorAll) return;
  Array.prototype.forEach.call(box.querySelectorAll('video'), v=>{
    try{
      v.muted = true; v.defaultMuted = true; v.loop = true;
      v.playsInline = true;
      v.setAttribute('muted',''); v.setAttribute('loop',''); v.setAttribute('playsinline','');
      v.setAttribute('webkit-playsinline','');
      const p = v.play && v.play();
      if(p && p.catch) p.catch(()=>{});
    }catch(e){}
  });
}
/* 一个动作只有第 1 张做卡片缩略图，多张时角上标张数 */
function itemThumbHtml(x, cls){
  const pics = itemPics(x);
  if(!pics.length) return '';
  return picThumbHtml(pics[0], cls, pics.length);
}
function picDetailHtml(pic){
  return picsDetailHtml([pic]);
}
/* 详情：所有图都显示（多张时逐张排下来，标 1/3 2/3…） */
function picsDetailHtml(pics){
  const list = (Array.isArray(pics) ? pics : [pics]).filter(Boolean);
  if(!list.length) return '';
  const multi = list.length > 1;
  const frames = list.map((pic, idx)=>{
    const u = picUrlsOf(pic);
    const inner = picElHtml(u, 'big');
    if(!inner) return '<div class="ad-note">'+(multi ? '第 '+(idx+1)+' 张' : '图片')+'还没载入，等一下或重新打开</div>';
    const label = (multi ? (idx+1)+'/'+list.length+' · ' : '') + PIC_KIND_LABEL[u.kind];
    return '<div class="ad-gif ad-pic'+(multi?' ad-pic-multi':'')+'"><div class="ad-pic-frame">'+inner+
      '<span class="ad-gif-tag">'+label+'</span></div></div>';
  }).join('');
  const note = multi ? '<div class="ad-note">共 '+list.length+' 张</div>' : '';
  return '<div class="ad-pic-list">'+frames+'</div>'+note;
}

/* --- 编辑弹窗：选择 / 预览 / 清除（可放多张） --- */
function picDraftFromPic(pic){
  if(!pic) return null;
  const u = picUrlsOf(pic);
  return {
    kind: u.kind,
    img: pic.imgRef ? { ref:pic.imgRef, url:u.img, type:pic.imgType||'', name:pic.imgName||'' } : null,
    video: pic.videoRef ? { ref:pic.videoRef, url:u.video, type:pic.videoType||'', name:pic.videoName||'' } : null,
    changed: false,
    orig: pic
  };
}
function isGifSlot(slot){
  return !!slot && (/^image\/gif$/i.test(slot.type || '') || /\.gif$/i.test(slot.name || ''));
}
function draftKind(d){
  if(!d) return 'img';
  if(d.img && d.video) return 'live';
  if(d.video) return 'video';
  if(d.img && isGifSlot(d.img)) return 'gif';
  return 'img';
}
/* 当前在编的草稿列表；兼容直接改 cmPic 的老写法 */
function cmDrafts(){
  if(!cmPics.length){ if(cmPic) cmPics = [cmPic]; return cmPics; }
  if(cmPic === null) return [];
  if(cmPics[0] !== cmPic) cmPics = [cmPic];
  return cmPics;
}
function setCmDrafts(list){
  cmPics = (list || []).filter(Boolean);
  cmPic = cmPics[0] || null;
}
function cmPicTileHtml(d, i, total){
  const u = { kind: draftKind(d), img: d.img ? d.img.url : '', video: d.video ? d.video.url : '' };
  const inner = picElHtml(u, 'big');
  if(!inner) return '<div class="cm-pic-item"><div class="cm-pic-none">第 '+(i+1)+' 张读取中…</div></div>';
  const names = [d.img && d.img.name, d.video && d.video.name].filter(Boolean).join(' + ');
  const tag = (total > 1 ? (i+1)+'/'+total+' · ' : '') + PIC_KIND_LABEL[u.kind];
  return '<div class="cm-pic-item" data-i="'+i+'">'+
    '<div class="ad-pic-frame">'+inner+'<span class="ad-gif-tag">'+tag+'</span></div>'+
    '<button type="button" class="cm-pic-del" data-i="'+i+'" title="移除这张">✕</button>'+
    '<div class="cm-pic-info">'+esc(names || '已选图片')+'</div>'+
    '</div>';
}
function renderCmPicPreview(){
  const box = $('cm-pic-preview');
  if(!box) return;
  const drafts = cmDrafts();
  if(!drafts.length){ box.innerHTML = '<div class="cm-pic-none">还没有图片</div>'; return; }
  let h = '<div class="cm-pic-grid'+(drafts.length>1?' multi':'')+'">'+
    drafts.map((d,i)=>cmPicTileHtml(d, i, drafts.length)).join('')+'</div>';
  if(drafts.length > 1){
    h += '<div class="cm-pic-summary">共 '+drafts.length+' 张</div>';
  }
  if(drafts.length === 1 && draftKind(drafts[0]) === 'img'){
    h += '<div class="cm-pic-warn">静图不会动，实况图请再选一次补上视频</div>';
  }
  box.innerHTML = h;
  kickMedia(box);
  box.querySelectorAll('.cm-pic-del').forEach(b=>{
    b.onclick = ()=>{
      const i = Number(b.dataset.i);
      const list = cmDrafts().slice();
      if(!list[i]) return;
      list.splice(i,1);
      setCmDrafts(list);
      renderCmPicPreview();
      toast('已移除第 ' + (i+1) + ' 张，保存后生效');
    };
  });
}
function clearCmPic(){
  setCmDrafts([]);
  const inp = $('cm-pic-file');
  if(inp) try{ inp.value = ''; }catch(e){}
  renderCmPicPreview();
}
/* 读文件字节 / 从 JPEG 里找内嵌的视频（安卓「动态照片」= 一张 JPG 里拼了一段 MP4） */
function readAsArrayBuffer(blob){
  return new Promise(res=>{
    try{
      const fr = new FileReader();
      fr.onload = ()=>res(fr.result);
      fr.onerror = ()=>res(null);
      fr.readAsArrayBuffer(blob);
    }catch(e){ res(null); }
  });
}
function findEmbeddedMp4(buf){
  if(!buf || buf.length < 512) return -1;
  for(let i = buf.length - 4; i >= 4; i--){
    if(buf[i] === 0x66 && buf[i+1] === 0x74 && buf[i+2] === 0x79 && buf[i+3] === 0x70){   // 'ftyp'
      const start = i - 4;
      const sz = (((buf[start]||0)<<24) | ((buf[start+1]||0)<<16) | ((buf[start+2]||0)<<8) | (buf[start+3]||0)) >>> 0;
      const remain = buf.length - start;
      if(remain >= 512 && (sz === 0 || sz === 1 || (sz >= 8 && sz <= remain + 8))) return start;
    }
  }
  return -1;
}
async function sniffMotionPhoto(file){
  try{
    if(!file || !(/jpe?g/i.test(file.type || '') || /\.jpe?g$/i.test(file.name || ''))) return null;
    const ab = await readAsArrayBuffer(file);
    if(!ab) return null;
    const buf = new Uint8Array(ab);
    const at = findEmbeddedMp4(buf);
    if(at < 0) return null;
    const part = buf.slice(at);
    const nm = (file.name || 'motion').replace(/\.[^.]+$/, '') + '.mp4';
    try{ return new File([part], nm, { type: 'video/mp4' }); }
    catch(e){ const b = new Blob([part], { type: 'video/mp4' }); try{ b.name = nm; }catch(e2){} return b; }
  }catch(e){ return null; }
}

/* 选文件：静图 → 图片；GIF → 动图；一段视频 → 视频；图 + 视频 → 实况图（可多张，一次能选好几个）
   —— 图 / 视频也可以分两次选（后选的补上另一个槽位），方便 iPhone 实况图（静图 + MOV 两个文件） */
const PIC_MAX_COUNT = 9;   // 一个动作最多放几张
async function onPickPicFiles(fileList){
  const files = Array.prototype.slice.call(fileList || []);
  if(!files.length) return;
  const isImg = f => /^image\//.test(f.type || '') || /\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(f.name || '');
  const isVid = f => /^video\//.test(f.type || '') || /\.(mp4|mov|m4v|webm|ogv)$/i.test(f.name || '');
  const isGif = f => /^image\/gif$/i.test(f.type || '') || /\.gif$/i.test(f.name || '');
  const isHeic = f => /\.(heic|heif)$/i.test(f.name || '') || /image\/hei[fc]/i.test(f.type || '');
  const usable = files.filter(f => !isHeic(f));
  const bad = files.find(isHeic);
  if(bad && !usable.length){
    toast('HEIC 浏览器显示不了：实况图的 MOV 一起选上，或换成 JPG');
    return;
  }
  if(bad && usable.length) toast('HEIC 那张跳过了（浏览器显示不了），其余照常加');
  const big = usable.find(f => f.size > PIC_MAX);
  if(big){ toast('文件太大（限 ' + Math.round(PIC_MAX/1024/1024) + 'MB 以内）'); return; }
  const imgs = usable.filter(isImg);
  const vids = usable.filter(isVid);
  if(!imgs.length && !vids.length){ toast('只能选图片 / GIF / 视频（如 MP4、MOV）'); return; }

  /* 一张图和一段视频配成一组（同名优先；只选了一图一视频也配上） */
  const baseName = f => String(f.name || '').replace(/\.[^.]+$/, '').toLowerCase();
  const spare = vids.slice();
  const groups = [];
  let sniffed = 0;
  for(let i=0;i<imgs.length;i++){
    const im = imgs[i];
    let vid = null;
    if(!isGif(im)){
      const k = spare.findIndex(v => baseName(v) && baseName(v) === baseName(im));
      if(k >= 0) vid = spare.splice(k,1)[0];
      else {
        const got = await sniffMotionPhoto(im);       // 安卓「动态照片」：一张 JPG 里内嵌 MP4
        if(got){ vid = got; sniffed++; }
      }
    }
    groups.push({ img: im, vid: vid });
  }
  if(imgs.length === 1 && !groups[0].vid && !isGif(imgs[0]) && spare.length === 1){
    groups[0].vid = spare.shift();
  }
  spare.forEach(v => groups.push({ img: null, vid: v }));

  const toSlot = async (f)=> f ? { file:f, url: await urlForBlob(f), type:f.type||'', name:f.name||'' } : null;
  const entries = [];
  for(let i=0;i<groups.length;i++){
    const img = await toSlot(groups[i].img);
    const video = await toSlot(groups[i].vid);
    if(!img && !video) continue;
    const d = { img: img, video: video, changed: true, orig: null };
    d.kind = draftKind(d);
    entries.push(d);
  }
  if(!entries.length){ toast('没选到能用的文件'); return; }

  /* 只选了 1 个、列表里本来也只有 1 张、且能配上 → 合成实况（原来那张图 / 视频保留）
     已经有多张时，新选的一律当成新增一张 */
  const list = cmDrafts().slice();
  const last = list[list.length - 1];
  let note = '';
  if(entries.length === 1 && list.length === 1 && last){
    const e = entries[0];
    if(!e.img && e.video && last.img && !last.video && !isGifSlot(last.img)){
      last.video = e.video; last.kind = draftKind(last); last.changed = true;
      note = '视频补上了，原来那张图当封面';
      entries.length = 0;
    }else if(e.img && !e.video && !last.img && last.video){
      last.img = e.img; last.kind = draftKind(last); last.changed = true;
      note = '图 + 视频 → 实况图';
      entries.length = 0;
    }
  }

  const room = PIC_MAX_COUNT - list.length;
  let add = entries, capped = false;
  if(add.length > room){
    if(room <= 0){ toast('最多放 ' + PIC_MAX_COUNT + ' 张，先移除几张再加'); return; }
    toast('最多放 ' + PIC_MAX_COUNT + ' 张，多的忽略了');
    capped = true;
    add = add.slice(0, room);
  }
  setCmDrafts(list.concat(add));
  renderCmPicPreview();
  const inp = $('cm-pic-file');
  if(inp) try{ inp.value = ''; }catch(e){}

  if(note) toast(note);
  else if(capped) {}                       // 上面已经提示过上限
  else if(!add.length) toast('已更新');
  else if(add.length > 1) toast('加了 ' + add.length + ' 张，共 ' + (list.length + add.length) + ' 张');
  else if(sniffed) toast('这张图里带的动图找到了 → 按实况图播');
  else if(add[0].kind === 'live') toast('图 + 视频 → 实况图');
  else if(add[0].kind === 'gif') toast('动图加上了，自动循环播');
  else if(add[0].kind === 'video') toast('视频加上了，自动循环播');
  else toast('图片加上了');
}

/* 草稿 → 存进 IndexedDB，返回要写进动作里的 pic 记录（多张就逐张来） */
async function commitPicOne(d){
  if(!d) return null;
  if(!d.changed) return d.orig || null;
  const out = { kind: d.kind || draftKind(d) };
  const store = async (slot, key)=>{
    if(!slot) return;
    if(slot.ref){
      out[key+'Ref'] = slot.ref; out[key+'Type'] = slot.type || ''; out[key+'Name'] = slot.name || '';
      const u = fileUrls[slot.ref] || '';
      if(/^data:/.test(u) && u.length < 1500000) out[key+'Data'] = u;    // 没有 IndexedDB 时的兜底
      return;
    }
    if(!slot.file) return;
    const ref = newFileRef(key);
    const url = await saveFileBlob(ref, slot.file);
    out[key+'Ref'] = ref; out[key+'Type'] = slot.file.type || ''; out[key+'Name'] = slot.file.name || '';
    // 没有 IndexedDB 只能内嵌一段 data:（大了会撑爆 localStorage，所以限制 1.5MB）
    if(!hasIdb() && url && url.length < 1500000) out[key+'Data'] = url;
  };
  await store(d.img, 'img');
  await store(d.video, 'video');
  if(!out.imgRef && !out.videoRef) return null;
  return out;
}
async function commitPicDrafts(list){
  const drafts = (list || cmDrafts()).slice();
  const out = [];
  for(let i=0;i<drafts.length;i++){
    const pic = await commitPicOne(drafts[i]);
    if(pic) out.push(pic);
  }
  return out;
}

function customListByKind(kind){
  if(kind==='warm'){ if(!Array.isArray(gym.customWarm)) gym.customWarm = []; return gym.customWarm; }
  if(kind==='stretch'){ if(!Array.isArray(gym.customStretch)) gym.customStretch = []; return gym.customStretch; }
  if(kind==='cardio'){ if(!Array.isArray(gym.customCardio)) gym.customCardio = []; return gym.customCardio; }
  if(!Array.isArray(gym.custom)) gym.custom = [];
  return gym.custom;
}
/* 四个自建库：力量 / 有氧 / 热身 / 拉伸 */
function allCustomLists(){
  return [customListByKind('strength'), customListByKind('cardio'), customListByKind('warm'), customListByKind('stretch')];
}
function findCustomAnywhere(id){
  const lists = allCustomLists();
  for(let i=0;i<lists.length;i++){ const x = lists[i].find(a=>a.id === id); if(x) return x; }
  return null;
}
/* 我的库卡片副标题：有氧只显示时间（如 30min） */
function customSubText(x, kind){
  if(!x) return '—';
  if(kind === 'cardio') return x.minutes ? (x.minutes + 'min') : '—';
  return [x.weight, x.sets ? x.sets+'组' : '', x.reps ? '× '+x.reps : ''].filter(Boolean).join(' · ') || '—';
}
function pickByParts(list, max){
  return list.filter(x=>matchParts(x.part||[], selectedParts)).slice(0, max);
}

function genPlans(){
  if(!selectedParts.length){ toast('先点选今天想练的部位'); return; }
  const hasCardio = selectedParts.indexOf('有氧') >= 0;
  plans = {
    A: {   // 来自「我的库」
      warm: pickByParts(customListByKind('warm'), 3),
      strength: pickByParts(customListByKind('strength'), 6),
      cardio: pickByParts(customListByKind('cardio'), 4),
      stretch: pickByParts(customListByKind('stretch'), 3)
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
      const kind = g[0], list = pkg[kind];
      return '<div class="pl-group"><div class="pl-gname">'+g[1]+'</div>'+
        list.map((x, i) =>
          '<div class="pl-item" data-which="'+which+'" data-kind="'+kind+'" data-i="'+i+'">'+
            '<span class="pl-name pl-link">'+esc(x.name)+'</span>'+
            '<span class="pl-meta">'+esc(itemMeta(x))+'</span>'+
            '<span class="pl-ops">'+
              '<button type="button" class="op-btn" data-op="rand" title="随机换一个">换</button>'+
              '<button type="button" class="op-btn" data-op="swap" title="按名称搜索替换">搜</button>'+
              '<button type="button" class="op-btn del" data-op="del" title="删除">✕</button>'+
            '</span>'+
          '</div>').join('')+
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
  box.querySelectorAll('.pl-item').forEach(el=>{
    const which = el.dataset.which, kind = el.dataset.kind, i = Number(el.dataset.i);
    const nm = el.querySelector('.pl-name');
    if(nm) nm.onclick = ()=>openPlanDetail(which, kind, i);
    const rand = el.querySelector('[data-op="rand"]');
    if(rand) rand.onclick = (e)=>{ e.stopPropagation(); planRand(which, kind, i); };
    const sw = el.querySelector('[data-op="swap"]');
    if(sw) sw.onclick = (e)=>{ e.stopPropagation(); openSwap({scope:'plan', which, kind, i}); };
    const dl = el.querySelector('[data-op="del"]');
    if(dl) dl.onclick = (e)=>{ e.stopPropagation(); planDel(which, kind, i); };
  });
}

function applyPlan(which){
  const src = plans ? (which==='A'?plans.A:plans.B) : null;
  if(!src){ toast('这套还没有内容'); return; }
  const any = ['warm','strength','cardio','stretch'].some(k => src[k] && src[k].length);
  if(!any){ toast('这套还没有内容'); return; }
  const mk = (kind, x) => makeTodayItem(kind, x, x.__src || which);
  const warm = (src.warm||[]).map(x=>mk('warm', x));
  const strength = (src.strength||[]).map(x=>mk('strength', x));
  const cardio = (src.cardio||[]).map(x=>mk('cardio', x));
  const stretch = (src.stretch||[]).map(x=>mk('stretch', x));
  const d = viewDate || todayStr();
  const old = gym.plans && gym.plans[d];
  const keepCourse = old ? (old.course || []) : [];
  if(!gym.plans) gym.plans = {};
  gym.plans[d] = { date: d, warm, strength, cardio, course: keepCourse, stretch };
  gym.plan = gym.plans[d];
  saveGym();
  renderToday();
  toast(d === todayStr() ? '已生成今日训练' : '已生成 ' + d + ' 的训练');
  const el = $('today-plan');
  if(el && el.scrollIntoView) try{ el.scrollIntoView({behavior:'smooth', block:'start'}); }catch(e){}
}

/* ============ 动作池 · 换 / 搜 / 删 / 看详情 ============ */
function itemMeta(x){
  if(x && x.minutes && !x.weight && !x.sets && !x.reps) return x.minutes + 'min';
  return [x && x.weight, x && x.sets ? x.sets+'组' : '', x && x.reps ? '× '+x.reps : ''].filter(Boolean).join(' · ');
}

/* 某一类（warm/strength/cardio/stretch）可以换到的全部动作：基础库 + 我的库 */
function poolFor(kind){
  const B = (arr)=>arr.map(x=>({item:x, src:'B'}));
  const A = (arr)=>arr.map(x=>({item:x, src:'A'}));
  if(kind==='warm') return B(WARM_BASE).concat(A(customListByKind('warm')));
  if(kind==='stretch') return B(STRETCH_BASE).concat(A(customListByKind('stretch')));
  if(kind==='cardio') return B(BASE.filter(x=>x.type==='cardio')).concat(A(customListByKind('cardio')));
  return B(BASE.filter(x=>x.type==='strength')).concat(A(customListByKind('strength')));
}

/* 今日训练里的单个条目 */
function makeTodayItem(kind, item, src){
  const it = { key:(src==='A'?'c:':'b:')+item.id, refId:item.id, name:item.name,
               src:src, kind:kind, done:false };
  if(kind==='strength'){ it.weight = item.weight || ''; it.sets = item.sets || ''; it.reps = item.reps || ''; }
  if(kind==='cardio') it.minutes = item.minutes || 20;
  return it;
}

/* 随机挑一个：避开列表里已有的动作，优先贴合当天选的部位 */
function randReplace(kind, excludeIds){
  let pool = poolFor(kind).filter(p => excludeIds.indexOf(p.item.id) < 0);
  if(!pool.length) return null;
  if(selectedParts.length){
    const m = pool.filter(p => matchParts(p.item.part||[], selectedParts));
    if(m.length) pool = m;
  }
  return pool[Math.floor(Math.random()*pool.length)];
}

/* ============ 动作历史记录：每个动作一份，可多条、可编辑 ============ */
function recKeyOf(id, src){ return (src === 'A' ? 'a:' : 'b:') + id; }
function recordsOf(id, src){
  if(!gym.records || typeof gym.records !== 'object' || Array.isArray(gym.records)) gym.records = {};
  const k = recKeyOf(id, src);
  if(!Array.isArray(gym.records[k])) gym.records[k] = [];
  return gym.records[k];
}
function fmtRecDate(d){
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || '');
  return m ? (m[1] + '.' + Number(m[2]) + '.' + Number(m[3])) : (d || '');
}
/* 一条记录的文字：重量20kg-4组-8个-2026.12.25 */
function recText(r){
  r = r || {};
  const out = [];
  if(r.minutes !== undefined && r.minutes !== null && r.minutes !== '') out.push(r.minutes + 'min');
  if(r.weight) out.push('重量' + r.weight);
  if(r.sets) out.push(r.sets + '组');
  if(r.reps) out.push(r.reps + '个');
  out.push(fmtRecDate(r.date));
  return out.join('-');
}
function sortedRecords(list){
  return (list || []).slice().sort((a,b)=>{
    const da = a.date || '', db = b.date || '';
    if(da !== db) return da < db ? 1 : -1;
    return (b.at || 0) - (a.at || 0);
  });
}
function recListHtml(list){
  return sortedRecords(list).map(r =>
    '<div class="rec-item" data-rid="'+esc(r.id)+'">'+
      '<span class="rec-text">'+esc(recText(r))+'</span>'+
      '<button type="button" class="mini-btn rec-edit">编辑</button>'+
    '</div>').join('');
}
/* 详情里的记录区：上面一行录入，下面是历史（新日期在上）；有氧只填时间（分钟） */
function recBoxHtml(id, src, def, mode){
  def = def || {};
  const cardio = mode === 'cardio';
  const form = cardio
    ? '<div class="rec-form cardio">'+
        '<input class="rec-minutes" type="number" min="1" placeholder="时间(分钟)" value="'+esc(def.minutes||'')+'">'+
        '<input class="rec-date" type="date" value="'+esc(def.date||todayStr())+'">'+
        '<button type="button" class="rec-add">记录</button>'+
      '</div>'
    : '<div class="rec-form">'+
        '<input class="rec-weight" type="text" placeholder="重量" value="'+esc(def.weight||'')+'">'+
        '<input class="rec-sets" type="number" min="1" placeholder="组数" value="'+esc(def.sets||'')+'">'+
        '<input class="rec-reps" type="text" placeholder="个数" value="'+esc(def.reps||'')+'">'+
        '<input class="rec-date" type="date" value="'+esc(def.date||todayStr())+'">'+
        '<button type="button" class="rec-add">记录</button>'+
      '</div>';
  return '<div class="rec-box" data-rec-id="'+esc(id)+'" data-rec-src="'+esc(src)+'" data-rec-mode="'+(cardio?'cardio':'strength')+'">'+
    '<div class="rec-title">历史记录</div>'+ form +
    '<div class="rec-list">'+recListHtml(recordsOf(id, src))+'</div>'+
  '</div>';
}
function syncRecList(box, id, src){
  const listEl = box.querySelector('.rec-list');
  if(!listEl) return;
  listEl.innerHTML = recListHtml(recordsOf(id, src));
  listEl.querySelectorAll('.rec-item').forEach(it=>{
    it.onclick = ()=>openRecEdit(id, src, it.dataset.rid);
  });
}
function bindRecBox(box){
  if(!box) return;
  const id = box.dataset.recId, src = box.dataset.recSrc;
  const cardio = box.dataset.recMode === 'cardio';
  const addBtn = box.querySelector('.rec-add');
  if(addBtn) addBtn.onclick = ()=>{
    let date = box.querySelector('.rec-date').value || '';
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)) date = todayStr();
    const list = recordsOf(id, src);
    if(cardio){
      const mins = Number(box.querySelector('.rec-minutes').value)||'';
      if(!mins){ toast('先填时间（分钟）'); return; }
      if(list.some(x=>x.minutes===mins && x.date===date)){ toast('这条已经记过了'); return; }
      list.push({ id:'r'+Date.now()+Math.floor(Math.random()*1000), minutes:mins, date:date, at:Date.now() });
      saveGym();
      syncRecList(box, id, src);
      toast('已记录');
      return;
    }
    const w = (box.querySelector('.rec-weight').value||'').trim();
    const s = Number(box.querySelector('.rec-sets').value)||'';
    const rp = (box.querySelector('.rec-reps').value||'').trim();
    if(!w && !s && !rp){ toast('先填重量 / 组数 / 个数'); return; }
    if(list.some(x=>x.weight===w && x.sets===s && x.reps===rp && x.date===date)){
      toast('这条已经记过了'); return;
    }
    list.push({ id:'r'+Date.now()+Math.floor(Math.random()*1000), weight:w, sets:s, reps:rp, date:date, at:Date.now() });
    saveGym();
    syncRecList(box, id, src);
    toast('已记录');
  };
  box.querySelectorAll('.rec-item').forEach(it=>{
    it.onclick = ()=>openRecEdit(id, src, it.dataset.rid);
  });
}
function syncRecLists(){
  document.querySelectorAll('#act-body .rec-box').forEach(box=>{
    syncRecList(box, box.dataset.recId, box.dataset.recSrc);
  });
}
/* 编辑一条记录 */
let recEditCtx = null;
function openRecEdit(id, src, rid){
  const rec = recordsOf(id, src).find(r=>r.id === rid);
  if(!rec) return;
  const cardio = Object.prototype.hasOwnProperty.call(rec, 'minutes');
  recEditCtx = { id:id, src:src, rid:rid, cardio:cardio };
  ['rec-e-weight','rec-e-sets','rec-e-reps'].forEach(k=>{ const el=$(k); if(el) el.style.display = cardio ? 'none' : ''; });
  const mi = $('rec-e-minutes');
  if(mi){ mi.style.display = cardio ? '' : 'none'; mi.value = cardio ? (rec.minutes || '') : ''; }
  $('rec-e-weight').value = rec.weight || '';
  $('rec-e-sets').value = rec.sets || '';
  $('rec-e-reps').value = rec.reps || '';
  $('rec-e-date').value = rec.date || todayStr();
  $('rec-modal').classList.remove('hidden');
}
function closeRecEdit(){ recEditCtx = null; $('rec-modal').classList.add('hidden'); }
function saveRecEdit(){
  if(!recEditCtx) return;
  const rec = recordsOf(recEditCtx.id, recEditCtx.src).find(r=>r.id === recEditCtx.rid);
  if(!rec){ closeRecEdit(); return; }
  let date = $('rec-e-date').value || '';
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)) date = rec.date || todayStr();
  if(recEditCtx.cardio){
    const mins = Number($('rec-e-minutes').value)||'';
    if(!mins){ toast('先填时间（分钟）'); return; }
    rec.minutes = mins; rec.date = date;
    delete rec.weight; delete rec.sets; delete rec.reps;
  }else{
    const w = ($('rec-e-weight').value||'').trim();
    const s = Number($('rec-e-sets').value)||'';
    const rp = ($('rec-e-reps').value||'').trim();
    if(!w && !s && !rp){ toast('重量 / 组数 / 个数至少填一项'); return; }
    rec.weight = w; rec.sets = s; rec.reps = rp; rec.date = date;
    delete rec.minutes;
  }
  saveGym(); closeRecEdit(); syncRecLists();
  toast('已保存');
}
function delRecEdit(){
  if(!recEditCtx) return;
  if(!confirm('删除这条记录？')) return;
  const list = recordsOf(recEditCtx.id, recEditCtx.src);
  const i = list.findIndex(r=>r.id === recEditCtx.rid);
  if(i>=0) list.splice(i,1);
  saveGym(); closeRecEdit(); syncRecLists();
  toast('已删除');
}

/* 找详情用的原动作 */
function openDetailById(kind, id, src){
  if(src === 'A'){
    const x = customListByKind(kind).find(a=>a.id===id);
    if(x) openCustomDetail(x, kind); else toast('「我的库」里没有这个动作了');
  }else{
    if(actById(id)) openActDetail(id); else toast('「基础库」里没有这个动作了');
  }
}

function openCustomDetail(x, kind, focusRec){
  const cardio = kind === 'cardio';
  const label = cardio ? '有氧' : (kind==='warm' ? '热身' : (kind==='stretch' ? '拉伸' : '力量'));
  const meta = itemMeta(x);
  const doList = (x.notesDo||[]).filter(Boolean);
  const avoidList = (x.notesAvoid||[]).filter(Boolean);
  $('act-body').innerHTML =
    '<div class="ad-name">'+esc(x.name||'未命名')+'<span class="act-type">自建 · '+label+'</span></div>'+
    tagsHtml(x.part, x.muscles)+
    picsDetailHtml(itemPics(x))+
    (meta ? '<div class="ad-desc">'+esc(meta)+'</div>' : '')+
    (doList.length ? '<div class="ad-cues"><b>注意</b><ul>'+doList.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></div>' : '')+
    (avoidList.length ? '<div class="ad-cues"><b>避免</b><ul>'+avoidList.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></div>' : '')+
    (x.guide && x.guide.steps && x.guide.steps.length
      ? '<div class="ad-note">含跟练指引 '+x.guide.steps.length+' 步</div>' : '')+
    recBoxHtml(x.id, 'A', cardio
      ? { minutes:x.minutes||'', date:todayStr() }
      : { weight:x.weight||'', sets:x.sets||'', reps:x.reps||'', date:todayStr() }, cardio ? 'cardio' : 'strength')+
    '<div class="ad-note">自建动作可以在「我的库」里编辑</div>';
  $('act-modal').classList.remove('hidden');
  bindRecBox($('act-body').querySelector('.rec-box'));
  kickMedia($('act-body'));
  if(focusRec){
    const rb = $('act-body').querySelector('.rec-box');
    if(rb && rb.scrollIntoView) try{ rb.scrollIntoView({block:'center'}); }catch(e){}
  }
}

/* --- 方案（两套方案）里的条目 --- */
function openPlanDetail(which, kind, i){
  const arr = plans && plans[which] && plans[which][kind];
  const it = arr && arr[i];
  if(!it) return;
  openDetailById(kind, it.id, it.__src || which);
}
function planRand(which, kind, i){
  const arr = plans && plans[which] && plans[which][kind];
  const cur = arr && arr[i];
  if(!cur) return;
  const pick = randReplace(kind, arr.map(x=>x.id));
  if(!pick){ toast('没有可以换的动作了'); return; }
  arr[i] = Object.assign({}, pick.item, {__src: pick.src});
  renderPlans();
  toast('已换成「'+pick.item.name+'」');
}
function planDel(which, kind, i){
  const arr = plans && plans[which] && plans[which][kind];
  const cur = arr && arr[i];
  if(!cur) return;
  if(!confirm('从方案里删掉「'+cur.name+'」？')) return;
  arr.splice(i,1);
  renderPlans();
  toast('已删掉「'+cur.name+'」');
}

/* --- 今日训练里的条目 --- */
function openTodayDetail(kind, i){
  const arr = gym.plan[kind], it = arr && arr[i];
  if(!it) return;
  const id = it.refId || String(it.key||'').replace(/^[cb]:/,'');
  openDetailById(kind, id, it.src || 'B');
}
function todayRand(kind, i){
  const arr = gym.plan[kind], cur = arr && arr[i];
  if(!cur) return;
  const exclude = arr.map(x => x.refId || String(x.key||'').replace(/^[cb]:/,''));
  const pick = randReplace(kind, exclude);
  if(!pick){ toast('没有可以换的动作了'); return; }
  arr[i] = makeTodayItem(kind, pick.item, pick.src);
  saveGym(); renderToday();
  toast('已换成「'+pick.item.name+'」');
}
function todayDel(kind, i){
  const arr = gym.plan[kind], cur = arr && arr[i];
  if(!cur) return;
  if(!confirm('删掉「'+cur.name+'」？')) return;
  arr.splice(i,1);
  saveGym(); renderToday();
  toast('已删掉「'+cur.name+'」');
}

/* --- 搜索替换弹窗 --- */
const SWAP_KINDS = ['warm','strength','cardio','stretch'];
function kindLabel(k){ return TYPE_LABEL[k] || '力量'; }
function openSwap(ctx){
  swapCtx = ctx;
  const inp = $('swap-search');
  if(inp) inp.value = '';
  const t = $('swap-title');
  if(t) t.textContent = (ctx && ctx.scope === 'add') ? ('添加到 · ' + kindLabel(ctx.kind)) : '换一个动作';
  renderSwapKinds();
  renderSwapList('');
  $('swap-modal').classList.remove('hidden');
  if(inp && inp.focus) try{ inp.focus(); }catch(e){}
}
/* 添加模式：弹窗里可以随时切到另一类（热身 / 力量 / 有氧 / 拉伸） */
function renderSwapKinds(){
  const bar = $('swap-kinds');
  if(!bar) return;
  if(!swapCtx || swapCtx.scope !== 'add'){ bar.classList.add('hidden'); bar.innerHTML = ''; return; }
  bar.classList.remove('hidden');
  bar.innerHTML = SWAP_KINDS.map(k=>'<button type="button" class="chip'+(k===swapCtx.kind?' on':'')+
    '" data-k="'+k+'">'+kindLabel(k)+'</button>').join('');
  bar.querySelectorAll('.chip').forEach(b=>{
    b.onclick = ()=>{
      if(!swapCtx || swapCtx.scope !== 'add') return;
      swapCtx.kind = b.dataset.k;
      const t = $('swap-title'); if(t) t.textContent = '添加到 · ' + kindLabel(swapCtx.kind);
      renderSwapKinds();
      renderSwapList($('swap-search') ? $('swap-search').value : '');
    };
  });
}
function closeSwap(){
  swapCtx = null;
  $('swap-modal').classList.add('hidden');
}
function renderSwapList(q){
  const box = $('swap-list');
  if(!box) return;
  if(!swapCtx){ box.innerHTML = ''; return; }
  const all = poolFor(swapCtx.kind);
  const kw = String(q||'').trim().toLowerCase();
  const list = kw ? all.filter(p => {
    const hay = ((p.item.name||'')+' '+(p.item.part||[]).join(' ')+' '+(p.item.muscles||'')).toLowerCase();
    return hay.indexOf(kw) >= 0;
  }) : all;
  if(!list.length){ box.innerHTML = '<div class="empty small">没搜到，换个词试试</div>'; return; }
  const adding = swapCtx.scope === 'add';
  const inPlan = (p)=>{
    if(!adding) return false;
    const arr = (gym.plan && gym.plan[swapCtx.kind]) || [];
    return arr.some(x => (x.refId || String(x.key||'').replace(/^[cb]:/,'')) === p.item.id && (x.src||'B') === p.src);
  };
  box.innerHTML = list.map((p, idx) =>
    '<button type="button" class="swap-row'+(inPlan(p)?' already':'')+'" data-k="'+idx+'">'+
      '<span class="swap-name">'+esc(p.item.name)+'</span>'+
      (inPlan(p) ? '<span class="swap-tag">已在单里</span>' : '')+
      '<span class="swap-src'+(p.src==='A'?' mine':'')+'">'+(p.src==='A'?'自建':'基础')+'</span>'+
    '</button>').join('');
  box.querySelectorAll('.swap-row').forEach(b=>{
    b.onclick = ()=>{ const p = list[Number(b.dataset.k)]; if(p) applySwap(p); };
  });
}
function applySwap(pick){
  const ctx = swapCtx; if(!ctx || !pick) return;
  if(ctx.scope === 'add'){                    // 给训练单新增一条（不加就关，可以连着加）
    if(!gym.plan) gym.plan = ensurePlan(viewDate || todayStr());
    const k = ctx.kind;
    if(!Array.isArray(gym.plan[k])) gym.plan[k] = [];
    const id = pick.item.id;
    const dup = gym.plan[k].some(x => (x.refId || String(x.key||'').replace(/^[cb]:/,'')) === id && (x.src||'B') === pick.src);
    if(dup){ toast('「'+pick.item.name+'」已经在单里了'); return; }
    gym.plan[k].push(makeTodayItem(k, pick.item, pick.src));
    if(gym.plans && viewDate) gym.plans[viewDate] = gym.plan;
    saveGym(); renderToday();
    toast('已加到「'+kindLabel(k)+'」：'+pick.item.name);
    renderSwapList($('swap-search') ? $('swap-search').value : '');
    return;
  }
  if(ctx.scope === 'plan'){
    const arr = plans && plans[ctx.which] && plans[ctx.which][ctx.kind];
    if(arr && arr[ctx.i]) arr[ctx.i] = Object.assign({}, pick.item, {__src: pick.src});
    renderPlans();
  }else{
    const arr = gym.plan[ctx.kind];
    if(arr && arr[ctx.i]){
      arr[ctx.i] = makeTodayItem(ctx.kind, pick.item, pick.src);
      saveGym(); renderToday();
    }
  }
  closeSwap();
  toast('已换成「'+pick.item.name+'」');
}

/* ============ 今日训练渲染 ============ */
function findGuide(item){
  if(!item) return null;
  if(item.src !== 'A' && !(item.key && item.key.indexOf('c:')===0)) return null;
  let a = customListByKind(item.kind || 'strength').find(x=>x.id===item.refId);
  if(!a) a = findCustomAnywhere(item.refId);
  if(a && a.guide && a.guide.steps && a.guide.steps.length) return a.guide.steps;
  return null;
}

function renderToday(){
  if(!gym.plans || typeof gym.plans !== 'object' || Array.isArray(gym.plans)) gym.plans = {};
  if(!viewDate) viewDate = todayStr();
  if(!gym.plan || gym.plan.date !== viewDate) gym.plan = ensurePlan(viewDate);
  const p = gym.plan || ensurePlan(viewDate);
  const t0 = todayStr();
  const isToday = (viewDate === t0);
  const titleEl = $('today-title');
  if(titleEl) titleEl.textContent = isToday ? '今日训练'
    : (viewDate === addDays(t0,1) ? '明天训练' : (viewDate + ' 训练'));
  $('plan-date').textContent = isToday ? '' : (viewDate === addDays(t0,1) ? '· 明天' : '· 提前排');
  const box = $('today-plan');
  const has = (p.warm&&p.warm.length) || (p.strength&&p.strength.length) ||
              (p.cardio&&p.cardio.length) || (p.course&&p.course.length) ||
              (p.stretch&&p.stretch.length);
  if(!has){
    const up = upcomingDates().filter(k=>k !== viewDate);
    box.innerHTML = '<div class="empty">'+
      (isToday ? '还没有今日计划 —— 上面选部位，点「给我两套方案」'
               : '这一天还没有安排 —— 上面选部位，点「给我两套方案」')+
      (up.length ? '<div class="day-upcoming">已提前排好：'+up.map(k=>k.slice(5)).join('、')+'（点上面日期切过去看）</div>' : '')+
      '<div class="empty-add"><button type="button" class="mini-btn" id="plan-empty-add">＋ 手动加一条</button></div>'+
      '</div>';
    const ea = $('plan-empty-add');
    if(ea) ea.onclick = ()=>openSwap({scope:'add', kind:'strength'});
    return;
  }
  const html = [];
  const dayWord = isToday ? '今天' : '这一天';

  // 热身
  html.push('<div class="plan-sec"><div class="ps-title">🔥 热身'+
    '<button class="ps-add" type="button" data-kind="warm" title="加一条">＋</button></div>');
  if(!p.warm || !p.warm.length) html.push('<div class="empty small">'+dayWord+'还没有安排</div>');
  else p.warm.forEach((it,i)=>html.push(todayRow('warm', it, i)));
  html.push('</div>');

  // 力量
  html.push('<div class="plan-sec"><div class="ps-title">🏋️ 力量'+
    '<button class="ps-add" type="button" data-kind="strength" title="加一条">＋</button></div>');
  if(!p.strength || !p.strength.length) html.push('<div class="empty small">'+dayWord+'还没有安排</div>');
  else p.strength.forEach((it,i)=>html.push(todayRow('strength', it, i)));
  html.push('</div>');

  // 有氧
  html.push('<div class="plan-sec"><div class="ps-title">🏃 有氧'+
    '<button class="ps-add" type="button" data-kind="cardio" title="加一条">＋</button></div>');
  if(!p.cardio || !p.cardio.length) html.push('<div class="empty small">'+dayWord+'还没有安排</div>');
  else p.cardio.forEach((it,i)=>html.push(todayRow('cardio', it, i)));
  html.push('</div>');

  // 课程
  html.push('<div class="plan-sec"><div class="ps-title">🎟️ 课程（可选）</div>');
  if(!p.course || !p.course.length) html.push('<div class="empty small">'+dayWord+'不上课</div>');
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
  html.push('<div class="plan-sec"><div class="ps-title">🧘 拉伸'+
    '<button class="ps-add" type="button" data-kind="stretch" title="加一条">＋</button></div>');
  if(!p.stretch || !p.stretch.length) html.push('<div class="empty small">'+dayWord+'还没有安排</div>');
  else p.stretch.forEach((it,i)=>html.push(todayRow('stretch', it, i)));
  html.push('</div>');

  // 打卡栏：点「今日已完成」才写进打卡记录（只有今天能打卡）
  const kindsAll = ['warm','strength','cardio','course','stretch'];
  const totalN = kindsAll.reduce((n,k)=>n+((p[k]||[]).length),0);
  const doneN = kindsAll.reduce((n,k)=>n+((p[k]||[]).filter(x=>x.done).length),0);
  const todayK = todayStr();
  const logged = !!(gym.logs && gym.logs[todayK]);
  if(isToday){
    html.push('<div class="checkin-bar">'+
      '<button type="button" class="primary-btn" id="finish-plan">'+(logged ? '🔄 更新今日打卡' : '✅ 今日已完成 · 打卡')+'</button>'+
      (logged ? '<button type="button" class="mini-btn danger" id="undo-checkin">撤销今日打卡</button>' : '')+
      '<div class="checkin-note">'+ (logged ? '今日已打卡 · ' : '') +'已勾 '+doneN+' / '+totalN+' 项（未勾的记为没做）</div>'+
      '</div>');
  }else{
    html.push('<div class="checkin-bar">'+
      '<div class="checkin-note">这是 '+esc(viewDate)+' 的安排，到那天再打卡（已勾 '+doneN+' / '+totalN+' 项）</div>'+
      '</div>');
  }

  box.innerHTML = html.join('');
  kickMedia(box);

  // 事件
  box.querySelectorAll('.ps-add').forEach(b=>{
    b.onclick = (e)=>{ e.stopPropagation(); openSwap({scope:'add', kind:b.dataset.kind}); };
  });
  box.querySelectorAll('.plan-item').forEach(el=>{
    const kind = el.dataset.kind, i = Number(el.dataset.i);
    const chk = el.querySelector('.pi-chk');
    if(chk) chk.onclick = ()=>{
      const arr = gym.plan[kind]; if(!arr || !arr[i]) return;
      arr[i].done = !arr[i].done; saveGym(); renderToday();
    };
    const nm = el.querySelector('.pi-name');
    if(nm && kind !== 'course') nm.onclick = ()=>openTodayDetail(kind, i);
    const rnd = el.querySelector('[data-op="rand"]');
    if(rnd) rnd.onclick = (e)=>{ e.stopPropagation(); todayRand(kind, i); };
    const swp = el.querySelector('[data-op="swap"]');
    if(swp) swp.onclick = (e)=>{ e.stopPropagation(); openSwap({scope:'today', kind, i}); };
    const dl = el.querySelector('[data-op="del"]');
    if(dl) dl.onclick = (e)=>{ e.stopPropagation(); todayDel(kind, i); };
    const gd = el.querySelector('.pi-guide');
    if(gd) gd.onclick = ()=>{
      const arr = gym.plan[kind] || [];
      const steps = findGuide(arr[i]);
      if(steps) playGuide(steps, guideMediaOf(arr[i], kind));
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
  const finBtn = $('finish-plan');
  if(finBtn) finBtn.onclick = doCheckin;
  const undoBtn = $('undo-checkin');
  if(undoBtn) undoBtn.onclick = undoCheckin;
}

/* ============ 打卡（今日已完成 → 写入打卡记录） ============ */
function doCheckin(){
  if(viewDate !== todayStr()){ toast('只能给今天打卡'); return; }
  const p = gym.plan || {};
  const kinds = ['warm','strength','cardio','course','stretch'];
  const total = kinds.reduce((n,k)=>n+((p[k]||[]).length), 0);
  if(!total){ toast('今天还没有训练安排'); return; }
  const undone = kinds.reduce((n,k)=>n+((p[k]||[]).filter(x=>!x.done).length), 0);
  const d = todayStr();
  if(undone > 0 && !confirm('还有 ' + undone + ' 项没勾选（记为没做），确认打卡？')) return;
  if(!gym.logs) gym.logs = {};
  gym.logs[d] = {
    date: d,
    at: new Date().toISOString(),
    plan: JSON.parse(JSON.stringify({
      date: d,
      warm: p.warm || [], strength: p.strength || [], cardio: p.cardio || [],
      course: p.course || [], stretch: p.stretch || []
    }))
  };
  saveGym(); renderToday(); renderCal();
  toast('已打卡 ' + d);
}
function undoCheckin(){
  const d = todayStr();
  if(!gym.logs || !gym.logs[d]) return;
  if(!confirm('撤销今天的打卡记录？')) return;
  delete gym.logs[d];
  saveGym(); renderToday(); renderCal();
  toast('已撤销今日打卡');
}

/* ============ 打卡日历 ============ */
function renderCal(){
  const cal = $('gk-calendar'); if(!cal) return;
  if(!calView){ const n = new Date(); calView = { y: n.getFullYear(), m: n.getMonth() }; }
  const y = calView.y, m = calView.m;
  const title = $('gk-title'); if(title) title.textContent = y + '年' + (m+1) + '月';
  const first = new Date(y, m, 1).getDay();
  const days = new Date(y, m+1, 0).getDate();
  const wd = ['日','一','二','三','四','五','六'];
  let html = wd.map(d=>'<div class="wd">'+d+'</div>').join('');
  for(let i=0;i<first;i++) html += '<div></div>';
  const today = todayStr();
  for(let d=1; d<=days; d++){
    const key = y + '-' + ('0'+(m+1)).slice(-2) + '-' + ('0'+d).slice(-2);
    const cls = ['cal-day'];
    if(gym.logs && gym.logs[key]) cls.push('checked');
    if(key === today) cls.push('today');
    if(key === calSel) cls.push('selected');
    html += '<div class="'+cls.join(' ')+'" data-k="'+key+'">'+d+'</div>';
  }
  cal.innerHTML = html;
  cal.querySelectorAll('.cal-day').forEach(el=>{
    el.onclick = ()=>{ calSel = el.dataset.k; renderCal(); };
  });
  renderCalDetail();
}
function renderCalDetail(){
  const box = $('gk-detail'); if(!box) return;
  if(!calSel){ box.innerHTML = '<div class="empty small">点日历里的日期，看当天练了什么</div>'; return; }
  const log = gym.logs && gym.logs[calSel];
  if(!log){ box.innerHTML = '<div class="empty small">'+esc(calSel)+' 没有打卡记录</div>'; return; }
  box.innerHTML = logDetailHtml(calSel, log);
}
function logDetailHtml(date, log){
  const p = (log && log.plan) || {};
  const secs = [['warm','🔥 热身'],['strength','🏋️ 力量'],['cardio','🏃 有氧'],['course','🎟️ 课程'],['stretch','🧘 拉伸']];
  let total = 0, done = 0;
  secs.forEach(s => (p[s[0]]||[]).forEach(it=>{ total++; if(it.done) done++; }));
  let h = '<div class="gk-dhead"><b>'+esc(date)+'</b><span class="gk-dcount">完成 '+done+' / '+total+'</span></div>';
  if(!total){ h += '<div class="empty small">这天没有记录到内容</div>'; return h; }
  secs.forEach(s=>{
    const k = s[0], list = p[k] || [];
    if(!list.length) return;
    h += '<div class="gk-dsec"><div class="gk-dtitle">'+s[1]+'</div>';
    list.forEach(it=>{
      const meta = k==='strength' ? itemMeta(it)
        : ((k==='cardio' || k==='course') ? ((it.minutes || (k==='cardio'?20:60)) + ' 分钟') : '');
      h += '<div class="gk-ditem'+(it.done?' on':'')+'">'+
        '<span class="gk-dmark">'+(it.done?'✅':'⬜')+'</span>'+
        '<span class="gk-dname">'+esc(it.name)+'</span>'+
        (meta?'<span class="gk-dmeta">'+esc(meta)+'</span>':'')+
        '</div>';
    });
    h += '</div>';
  });
  return h;
}

/* 今日训练单行：点名称看详情，右侧 换 / 搜 / ✕ */
function todayRow(kind, it, i){
  const guide = findGuide(it);
  const src = it.src || 'B';
  const sub = src==='A' ? '自建' : '基础';
  const withSrc = (kind==='warm' || kind==='strength' || kind==='cardio' || kind==='stretch');
  const meta = kind==='strength' ? (itemMeta(it) || '—')
    : (kind==='cardio' ? ((it.minutes||20)+' 分钟') : sub);
  const mine = src==='A' ? customListByKind(kind).find(a=>a.id === (it.refId || String(it.key||'').replace(/^c:/,''))) : null;
  const thumb = mine ? itemThumbHtml(mine, 'pi-pic') : '';
  return '<div class="plan-item'+(it.done?' done':'')+'" data-kind="'+kind+'" data-i="'+i+'">'+
    '<button class="pi-chk" type="button">✓</button>'+
    thumb+
    '<div class="pi-main">'+
      '<div class="pi-name pi-link">'+esc(it.name)+
        (withSrc?'<span class="pi-src">'+sub+'</span>':'')+'</div>'+
      '<div class="pi-sub-row">'+
        '<span class="pi-sub">'+esc(meta)+'</span>'+
        '<span class="pi-ops">'+
          '<button type="button" class="op-btn" data-op="rand" title="随机换一个">换</button>'+
          '<button type="button" class="op-btn" data-op="swap" title="按名称搜索替换">搜</button>'+
          '<button type="button" class="op-btn del" data-op="del" title="删除">✕</button>'+
        '</span>'+
      '</div>'+
    '</div>'+
    (guide?'<button class="pi-guide" type="button">▶ 指引</button>':'')+
    '</div>';
}

/* ============ 基础动作库（力量 / 有氧 / 热身 / 拉伸）============ */
function actCard(x){
  return '<div class="act-card" data-act="'+esc(x.id)+'">'+
    '<div class="act-fig"><img src="ex/'+esc(x.id)+'_0.jpg" alt="'+esc(x.name)+' 起始姿势" loading="lazy">'+
      '<span class="fig-hint">看大图</span></div>'+
    '<div class="act-info">'+
      '<div class="act-name">'+esc(x.name)+'<span class="act-type">'+(TYPE_LABEL[x.type]||'力量')+'</span></div>'+
      tagsHtml(x.part, x.muscles)+
      '<div class="act-desc">'+esc(x.desc||'')+'</div>'+
      (x.cues&&x.cues.length?'<ul class="act-cues">'+x.cues.map(c=>'<li>'+esc(c)+'</li>').join('')+'</ul>':'')+
    '</div></div>';
}

/* 动作详情（大图：起始 → 结束） */
function actById(id){
  return BASE.concat(WARM_BASE, STRETCH_BASE).find(x=>x.id===id) || null;
}
function openActDetail(id){
  const x=actById(id); if(!x) return;
  const hasGif = GIF_IDS.indexOf(id) >= 0;
  $('act-body').innerHTML =
    '<div class="ad-name">'+esc(x.name)+'<span class="act-type">'+(TYPE_LABEL[x.type]||'力量')+'</span></div>'+
    tagsHtml(x.part, x.muscles)+
    (hasGif ?
      '<div class="ad-gif"><img src="ex/gif/'+esc(id)+'.gif" alt="'+esc(x.name)+' 动作动图"><span class="ad-gif-tag">动图</span></div>'+
      '<div class="ad-note">动图看节奏，下面两张图是起始 / 结束姿势。</div>'
      :
      '<div class="ad-note">照这两张图的姿势顺序做，中间是动作轨迹。</div>')+
    '<div class="ad-pics">'+
      '<figure><img src="ex/'+esc(id)+'_0.jpg" alt=""><figcaption>起始</figcaption></figure>'+
      '<figure><img src="ex/'+esc(id)+'_1.jpg" alt=""><figcaption>结束</figcaption></figure>'+
    '</div>'+
    (x.desc?'<div class="ad-desc">'+esc(x.desc)+'</div>':'')+
    (x.cues&&x.cues.length?'<div class="ad-cues"><b>动作要点</b><ul>'+x.cues.map(c=>'<li>'+esc(c)+'</li>').join('')+'</ul></div>':'')+
    recBoxHtml(id, 'B', { date:todayStr() }, x.type==='cardio' ? 'cardio' : 'strength');
  $('act-modal').classList.remove('hidden');
  bindRecBox($('act-body').querySelector('.rec-box'));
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
  box.querySelectorAll('.act-card').forEach(c=>{
    c.onclick = ()=>openActDetail(c.dataset.act);
  });
}

/* ============ 我的动作库（力量 / 热身 / 拉伸）============ */
function renderCustom(){
  // 类型分段
  const typeBox = $('mine-type');
  const typeOpts = [['strength','力量'],['cardio','有氧'],['warm','热身'],['stretch','拉伸']];
  typeBox.innerHTML = typeOpts.map(o =>
    '<button type="button" class="chip'+(mineType===o[0]?' on':'')+'" data-k="'+o[0]+'">'+o[1]+'</button>').join('');
  typeBox.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{ mineType = b.dataset.k; renderCustom(); });

  // 部位标签筛选（与基础库一致）
  const filterBox = $('mine-filter');
  if(filterBox){
    filterBox.innerHTML = ['全部'].concat(PARTS).map(p =>
      '<button type="button" class="chip'+(minePart===p?' on':'')+'" data-p="'+esc(p)+'">'+esc(p)+'</button>').join('');
    filterBox.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{ minePart = b.dataset.p; renderCustom(); });
  }

  const all = customListByKind(mineType);
  const box = $('custom-list');
  const emptyText = mineType==='cardio' ? '还没有自建有氧 —— 点右上角「＋ 新建」'
    : mineType==='warm' ? '还没有自建热身 —— 点右上角「＋ 新建」'
    : mineType==='stretch' ? '还没有自建拉伸 —— 点右上角「＋ 新建」'
    : '还没有自建动作 —— 点右上角「＋ 新建」';
  if(!all.length){ box.innerHTML='<div class="empty">'+emptyText+'</div>'; return; }

  // 关键字 + 部位标签筛选
  const q = mineQuery.trim().toLowerCase();
  const arr = all.filter(x=>{
    if(minePart !== '全部' && (x.part||[]).indexOf(minePart) < 0) return false;
    if(q){
      const hay = ((x.name||'')+' '+(x.part||[]).join(' ')+' '+(x.muscles||'')).toLowerCase();
      if(hay.indexOf(q) < 0) return false;
    }
    return true;
  });
  if(!arr.length){ box.innerHTML='<div class="empty">没有匹配的内容</div>'; return; }

  box.innerHTML = arr.map(x =>
    '<div class="cus-card" data-id="'+esc(x.id)+'">'+
      itemThumbHtml(x)+
      '<div class="cus-main">'+
        '<div class="cus-name">'+esc(x.name||'未命名')+'</div>'+
        tagsHtml(x.part, x.muscles)+
        '<div class="cus-sub">'+esc(customSubText(x, mineType))+'</div>'+
      '</div>'+
      '<div class="cus-ops">'+
        '<button class="mini-btn" type="button" data-op="rec">记录</button>'+
        '<button class="mini-btn" type="button" data-op="edit">编辑</button>'+
      '</div></div>').join('');
  kickMedia(box);
  box.querySelectorAll('.cus-card').forEach(card=>{
    const id = card.dataset.id;
    // 点卡片主体也能看详情（记录区在详情里）
    card.onclick = (e)=>{
      if(e.target.closest('.cus-ops')) return;
      const x = customListByKind(mineType).find(a=>a.id===id);
      if(x) openCustomDetail(x, mineType);
    };
    card.querySelector('[data-op="rec"]').onclick = (e)=>{
      e.stopPropagation();
      const x = customListByKind(mineType).find(a=>a.id===id);
      if(x) openCustomDetail(x, mineType, true);
    };
    card.querySelector('[data-op="edit"]').onclick = ()=>openCustom(id, mineType);
  });
}

/* ===== 编辑弹窗：类型（力量 / 热身 / 拉伸）可直接改，保存时搬到对应库 ===== */
const CM_KINDS = [['strength','力量'],['cardio','有氧'],['warm','热身'],['stretch','拉伸']];
function kindLabelOf(k){ return k==='cardio' ? '有氧' : (k==='warm' ? '热身' : (k==='stretch' ? '拉伸' : '力量')); }
function syncCmKindUi(){
  const sf = $('cm-strength-fields');
  if(sf) sf.style.display = (cmKind==='strength') ? '' : 'none';
  const cf = $('cm-cardio-fields');
  if(cf) cf.style.display = (cmKind==='cardio') ? '' : 'none';
  const t = $('cm-title');
  if(t) t.textContent = (editingId ? '编辑' : '新建') + (cmKind==='strength' ? '动作' : kindLabelOf(cmKind)) +
    ((editingId && cmKind !== editingKind) ? '（保存后移到「'+kindLabelOf(cmKind)+'」）' : '');
}
function renderCmKind(){
  const box = $('cm-kind');
  if(!box) return;
  box.innerHTML = CM_KINDS.map(o =>
    '<button type="button" class="chip'+(cmKind===o[0]?' on':'')+'" data-k="'+o[0]+'">'+o[1]+'</button>').join('');
  box.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{
    if(cmKind === b.dataset.k) return;
    cmKind = b.dataset.k;
    renderCmKind();
    syncCmKindUi();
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
/* 一键默认的跟练指引（载入后仍可逐行改 / 删 / 加） */
const DEFAULT_GUIDE_STEPS = [
  { text:'第一组', cd:60 },
  { text:'第一次组间歇', cd:60 },
  { text:'第二组', cd:60 },
  { text:'第二次组间歇', cd:60 },
  { text:'第三组', cd:60 },
  { text:'第三次组间歇', cd:60 },
  { text:'第四组', cd:60 },
  { text:'结束', cd:120 }
];
function fillDefaultGuide(){
  $('cm-steps').innerHTML = DEFAULT_GUIDE_STEPS.map(stepRow).join('');
  bindStepRows();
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
  cmKind = editingKind;
  renderCmKind();
  syncCmKindUi();
  $('cm-name').value = x ? (x.name||'') : '';
  cmParts = x && x.part ? x.part.slice() : [];
  renderCmParts();
  $('cm-muscles').value = x ? (x.muscles||'') : '';
  $('cm-weight').value = x ? (x.weight||'') : '';
  $('cm-sets').value = (x && x.sets) ? x.sets : '';
  $('cm-reps').value = x ? (x.reps||'') : '';
  $('cm-minutes').value = x ? (x.minutes||'') : '';
  $('cm-do').value = x && x.notesDo ? x.notesDo.join('\n') : '';
  $('cm-avoid').value = x && x.notesAvoid ? x.notesAvoid.join('\n') : '';
  autoGrowTextarea($('cm-do'));
  autoGrowTextarea($('cm-avoid'));
  // 热身 / 拉伸不需要重量、组数、次数（syncCmKindUi 已按 cmKind 切好）
  const steps = (x && x.guide && x.guide.steps) ? x.guide.steps : [];
  $('cm-steps').innerHTML = steps.map(stepRow).join('');
  bindStepRows();
  setCmDrafts(itemPics(x).map(picDraftFromPic));
  const picInp = $('cm-pic-file');
  if(picInp) try{ picInp.value = ''; }catch(e){}
  renderCmPicPreview();
  const delBtn = $('cm-del');
  if(delBtn) delBtn.style.display = x ? '' : 'none';
  $('custom-modal').classList.remove('hidden');
}
/* 删除放在编辑弹窗里（不再占卡片位置） */
function deleteEditingCustom(){
  if(!editingId) return;
  if(!confirm('删除这个动作？')) return;
  const id = editingId;
  let oldPics = [];
  allCustomLists().forEach(l=>{
    const i = l.findIndex(a=>a.id === id);
    if(i >= 0){ oldPics = itemPics(l[i]); l.splice(i, 1); }
  });
  if(gym.records) delete gym.records['a:' + id];
  saveGym(); closeCustom(); renderCustom();
  if(oldPics.length) dropUnusedFiles(oldPics);
  toast('已删除');
}
function closeCustom(){ $('custom-modal').classList.add('hidden'); editingId = null; cmPics = []; cmPic = null; }
/* 注意什么 / 避免什么：随输入行数自动长高，回车后上面写过的仍看得见 */
function autoGrowTextarea(el){
  if(!el) return;
  el.style.height = 'auto';
  el.style.height = (Math.max(el.scrollHeight, 0) + 2) + 'px';
}
function saveCustom(){
  const name = ($('cm-name').value||'').trim();
  if(!name){ toast('先写名称'); return; }
  const steps = [...document.querySelectorAll('#cm-steps .cm-step')].map(r=>{
    const t = (r.querySelector('.cm-step-text').value||'').trim();
    const cd = Number(r.querySelector('.cm-step-cd').value)||0;
    return { text:t, cd:cd };
  }).filter(s=>s.text);
  const isStrength = cmKind === 'strength';
  const isCardio = cmKind === 'cardio';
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
  if(isCardio) obj.minutes = Number($('cm-minutes').value)||'';
  if(steps.length) obj.guide = { steps };
  const fromKind = editingKind, toKind = cmKind;
  const arr = customListByKind(toKind);
  const moving = !!editingId && fromKind !== toKind;
  const prevPics = editingId ? itemPics(customListByKind(fromKind).find(a=>a.id===editingId) || null) : [];
  const done = (pics)=>{
    pics = (pics || []).filter(Boolean);
    if(pics.length){ obj.pics = pics; obj.pic = pics[0]; }
    if(editingId){
      if(moving){
        // 换类型：从原来的库删掉，进新库（id / 图片 / 指引 / 备注都保留）
        allCustomLists().forEach(l=>{
          const j = l.findIndex(a=>a.id===editingId);
          if(j>=0) l.splice(j,1);
        });
        arr.push(obj);
      }else{
        const i = arr.findIndex(a=>a.id===editingId);
        if(i>=0) arr[i] = obj; else arr.push(obj);
      }
    }else arr.push(obj);
    mineType = toKind;                    // 保存后直接显示在对应分类里
    mineQuery = ''; minePart = '全部';    // 保存后清掉搜索 / 标签筛选，保证刚存的动作能看到
    const ms = $('mine-search'); if(ms) ms.value = '';
    saveGym(); closeCustom(); renderCustom();
    toast(moving ? '已保存，移到「'+kindLabelOf(toKind)+'」' : '已保存');
    if(prevPics.length && picsRefs(pics).join(',') !== picsRefs(prevPics).join(',')) dropUnusedFiles(prevPics);
  };
  const drafts = cmDrafts().slice();
  if(drafts.some(d=>d && d.changed)){
    commitPicDrafts(drafts).then(done).catch(()=>toast('图片没存上，再试一次'));
  }else{
    done(drafts.map(d=> d && d.orig ? d.orig : null));
  }
}

/* ============ 跟练指引 ============ */
/* 这个动作有没有能循环播的东西：只有「我的库」自建动作可能上传了图 / 动图 / 视频 */
function guideMediaOf(it, kind){
  if(!it || (it.src || 'B') !== 'A') return null;
  const id = it.refId || String(it.key||'').replace(/^[cb]:/,'');
  let x = customListByKind(kind || it.kind || 'strength').find(a=>a.id === id);
  if(!x) x = findCustomAnywhere(id);
  const pics = itemPics(x);
  return pics.length ? { pics: pics, pic: pics[0] } : null;
}
function renderGuideMedia(){
  const box = $('guide-media');
  if(!box) return;
  const list = guideMedia
    ? (Array.isArray(guideMedia.pics) ? guideMedia.pics : (guideMedia.pic ? [guideMedia.pic] : [])).filter(Boolean)
    : [];
  const parts = [];
  list.slice(0, 2).forEach(p=>{ const h = picElHtml(picUrlsOf(p), 'big'); if(h) parts.push(h); });
  if(!parts.length){
    box.innerHTML = ''; box.classList.remove('two'); box.classList.add('hidden');
    return;
  }
  box.innerHTML = parts.join('');
  box.classList.toggle('two', parts.length > 1);   // 两张并排
  box.classList.remove('hidden');
  kickMedia(box);
  // 视频格式浏览器解不了（如安卓遇到 iPhone 的 HEVC MOV）→ 说清楚，别让人以为只是没动
  Array.prototype.forEach.call(box.querySelectorAll('video'), v=>{
    v.addEventListener('error', ()=>{
      if(!box.contains(v) || box.querySelector('.guide-media-err')) return;
      const tip = document.createElement('div');
      tip.className = 'guide-media-err';
      tip.textContent = '这个视频播不了（格式不支持），转成 MP4 再传一次';
      box.appendChild(tip);
    });
  });
}
function playGuide(steps, media){
  if(!steps || !steps.length) return;
  guideSteps = steps.map(s=>({text:s.text||'', cd:Number(s.cd)||0}));
  guideIdx = 0;
  guideMedia = media || null;
  // 先把指引层显示出来再塞媒体：iOS 上在 display:none 里创建的图 / 视频常常不开始播
  $('guide-overlay').classList.remove('hidden');
  renderGuideMedia();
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
  guideSteps = []; guideIdx = 0; guideMedia = null;
  renderGuideMedia();
}

/* ============ 绑定 ============ */
function bindGym(){
  document.querySelectorAll('#gym-tabs button').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));
  $('gen-plans').onclick = genPlans;
  const dayInp = $('plan-day');
  if(dayInp) dayInp.onchange = ()=>{ setViewDate(dayInp.value); };
  const dayBtn = $('day-today-btn');
  if(dayBtn) dayBtn.onclick = ()=>{ setViewDate(todayStr()); toast('回到今天'); };
  document.addEventListener('visibilitychange', ()=>{ if(!document.hidden) rolloverIfNeeded(); });
  window.addEventListener('focus', ()=>{ rolloverIfNeeded(); });
  $('base-search').addEventListener('input', e=>{ baseQuery = e.target.value; renderBase(); });
  const mineSearch = $('mine-search');
  if(mineSearch) mineSearch.addEventListener('input', e=>{ mineQuery = e.target.value || ''; renderCustom(); });
  $('add-custom').onclick = ()=>openCustom(null);
  const picInp = $('cm-pic-file');
  if(picInp) picInp.onchange = (e)=>{ onPickPicFiles(e.target && e.target.files); };
  const picClr = $('cm-pic-clear');
  if(picClr) picClr.onclick = ()=>{ clearCmPic(); toast('已清除图片，保存后生效'); };
  ['cm-do','cm-avoid'].forEach(id=>{
    const el = $(id);
    if(el) el.addEventListener('input', ()=>{ autoGrowTextarea(el); });
  });
  $('cm-add-step').onclick = ()=>{ $('cm-steps').insertAdjacentHTML('beforeend', stepRow(null)); bindStepRows(); };
  $('cm-default-steps').onclick = ()=>{
    const has = [...document.querySelectorAll('#cm-steps .cm-step-text')].some(i=>i.value.trim());
    if(has && !confirm('用默认指引替换当前的？')) return;
    fillDefaultGuide();
    toast('已载入默认指引');
  };
  $('cm-cancel').onclick = closeCustom;
  $('cm-save').onclick = saveCustom;
  $('cm-del').onclick = deleteEditingCustom;
  $('act-close').onclick = ()=>$('act-modal').classList.add('hidden');
  $('rec-cancel').onclick = closeRecEdit;
  $('rec-save').onclick = saveRecEdit;
  $('rec-del').onclick = delRecEdit;
  $('rec-modal').addEventListener('click', e=>{ if(e.target.id==='rec-modal') closeRecEdit(); });
  $('act-modal').addEventListener('click', e=>{ if(e.target.id==='act-modal') $('act-modal').classList.add('hidden'); });
  $('swap-cancel').onclick = closeSwap;
  $('swap-modal').addEventListener('click', e=>{ if(e.target.id==='swap-modal') closeSwap(); });
  $('swap-search').addEventListener('input', e=>renderSwapList(e.target.value));
  $('guide-close').onclick = (e)=>{ e.stopPropagation(); closeGuide(); };
  $('guide-overlay').onclick = ()=>{ guideIdx++; showGuide(); kickMedia($('guide-media')); };
  $('gk-prev').onclick = ()=>{
    if(!calView){ const n = new Date(); calView = { y:n.getFullYear(), m:n.getMonth() }; }
    calView.m--; if(calView.m < 0){ calView.m = 11; calView.y--; }
    renderCal();
  };
  $('gk-next').onclick = ()=>{
    if(!calView){ const n = new Date(); calView = { y:n.getFullYear(), m:n.getMonth() }; }
    calView.m++; if(calView.m > 11){ calView.m = 0; calView.y++; }
    renderCal();
  };
}

/* ============ 启动 ============ */
loadGym();
primeInlinePicData();
purgeStalePlans();          // 前一日的安排过十二点自动清空
viewDate = todayStr();
lastDay = todayStr();
gym.plan = ensurePlan(viewDate);
bindGym();
syncDayInput();
renderPartChips();
renderToday();
renderBase();
renderCustom();
renderCal();
switchTab('today');
scheduleMidnight();
hydrateGymFiles();          // 把 IndexedDB 里的图片/动图读出来（异步）
