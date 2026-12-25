(()=>{'use strict';
const $=id=>document.getElementById(id),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const LOGO=window.CL_LOGO;

/* ---------- colour helpers ---------- */
const hx=s=>{s=s.replace('#','');if(s.length===3)s=[...s].map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(s.slice(i,i+2),16))};
const toHex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mix=(a,b,t)=>{const x=hx(a),y=hx(b);return toHex(x.map((v,i)=>v*(1-t)+y[i]*t))};
const lum=s=>{const[r,g,b]=hx(s).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
const cr=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const ensure=(fg,bg,min)=>{if(cr(fg,bg)>=min)return fg;const to=lum(bg)<.4?'#ffffff':'#000000';let t=0,c=fg;while(cr(c,bg)<min&&t<1){t+=.08;c=mix(fg,to,t)}return c};

/* ---------- cover data ---------- */
const PAL={
 navy:{n:'Navy',bg:'#ffffff',ink:'#0f1b2d',mut:'#475569',acc:'#1d4ed8'},
 cyan:{n:'Cyan',bg:'#f4fbfc',ink:'#0b2530',mut:'#44636d',acc:'#087489'},
 matrix:{n:'Matrix',bg:'#07110a',ink:'#d7ffe0',mut:'#86b896',acc:'#3ddc84'},
 midnight:{n:'Midnight',bg:'#0b1220',ink:'#e8eefc',mut:'#9aa9c7',acc:'#5eead4'},
 forest:{n:'Forest',bg:'#fbfdf9',ink:'#12261a',mut:'#4b6455',acc:'#1f7a43'},
 mint:{n:'Mint',bg:'#f3fcf8',ink:'#0f2a22',mut:'#46665c',acc:'#0d7a5f'},
 rose:{n:'Rose',bg:'#fff7f9',ink:'#3a1522',mut:'#7d4a5c',acc:'#c2185b'},
 coral:{n:'Coral',bg:'#fffaf5',ink:'#3d2113',mut:'#7a5440',acc:'#c2410c'},
 amber:{n:'Amber',bg:'#fffbf0',ink:'#2a1a08',mut:'#6b5436',acc:'#b45309'},
 mono:{n:'Mono',bg:'#ffffff',ink:'#111111',mut:'#555555',acc:'#111111'},
 sakura:{n:'Sakura',bg:'#fdf6f7',ink:'#3b1424',mut:'#7a4658',acc:'#8c1d45',a2:'#f2a9bb'},
 violet:{n:'Violet',bg:'#faf6fd',ink:'#2a1646',mut:'#6a5a85',acc:'#5b2c8f',a2:'#b79be3'},
 royal:{n:'Royal',bg:'#f6f8fd',ink:'#0b1d45',mut:'#4a5a7a',acc:'#1b3a82',a2:'#6f8fcf'},
 circuit:{n:'Circuit',bg:'#f5f9ff',ink:'#08183a',mut:'#4a5b80',acc:'#14378a',a2:'#2b86ff'},
 burgundy:{n:'Burgundy',bg:'#f8f3ee',ink:'#2b0d14',mut:'#6e4a50',acc:'#7a1230',a2:'#c27a35'},
 emerald:{n:'Emerald',bg:'#f8f6ee',ink:'#0e2a1c',mut:'#51655a',acc:'#0f5233',a2:'#c9a24a'},
 rosegold:{n:'Rose\u0301',bg:'#fbf1ef',ink:'#2d1a1e',mut:'#7a5a60',acc:'#a8445f',a2:'#e8b4bf'},
 sage:{n:'Sage',bg:'#f3f1e4',ink:'#243022',mut:'#5f6c55',acc:'#4f7340',a2:'#b5c79c'},
 celeste:{n:'Celeste',bg:'#1a1640',ink:'#f2edfc',mut:'#b8afd9',acc:'#f2b6dc',a2:'#a894f0'},
 pastel:{n:'Pastel',bg:'#fffaf4',ink:'#352d47',mut:'#716785',acc:'#7a58c4',a2:'#ffb5a3'},
 obsidian:{n:'Obsidian',bg:'#0d0e11',ink:'#eef0f3',mut:'#9aa2ad',acc:'#ff7b1c',a2:'#5d6877'},
 sovereign:{n:'Sovereign',bg:'#0a1a36',ink:'#f1eee4',mut:'#aeb7c9',acc:'#d1a94c',a2:'#e9d598'},
 algo:{n:'Algo',bg:'#f6f8fc',ink:'#13203b',mut:'#56647f',acc:'#5535c9',a2:'#1aa0b8'},
 stream:{n:'Stream',bg:'#06142a',ink:'#e4f3ff',mut:'#8aa9c6',acc:'#2fd6c5',a2:'#7b6bff'}
};
const SANS='"Segoe UI","Helvetica Neue",Arial,Roboto,"Noto Sans","Nirmala UI","Noto Sans Bengali",system-ui,sans-serif';
const SERIF='Georgia,"Times New Roman","Noto Serif","Nirmala UI","Noto Sans Bengali",serif';
const MONO='"JetBrains Mono","Cascadia Mono","SF Mono",Consolas,Menlo,"Courier New","Nirmala UI",monospace';
const SOFT='"Trebuchet MS","Segoe UI",Verdana,"Nirmala UI","Noto Sans Bengali",sans-serif';
const FONTS={
 clean:{n:'Clean sans',d:'Easy to read',h:SANS,b:SANS,w:700,s:'normal'},
 formal:{n:'Formal serif',d:'Classic academic',h:SERIF,b:SERIF,w:700,s:'normal'},
 code:{n:'Code mono',d:'Terminal look',h:MONO,b:MONO,w:700,s:'normal'},
 elegant:{n:'Elegant',d:'Serif titles, sans text',h:SERIF,b:SANS,w:600,s:'italic'},
 soft:{n:'Soft rounded',d:'Friendly and playful',h:SOFT,b:SOFT,w:700,s:'normal'},
 inter:{n:'Inter',d:'Modern clean sans',h:'"CL Inter",'+SANS,b:'"CL Inter",'+SANS,w:700,s:'normal',sample:'Aa',fams:['CL Inter']},
 sourceserif:{n:'Source Serif 4',d:'Refined academic serif',h:'"CL Source Serif 4",'+SERIF,b:'"CL Source Serif 4",'+SERIF,w:700,s:'normal',sample:'Aa',fams:['CL Source Serif 4']},
 merriweather:{n:'Merriweather',d:'Classic book serif',h:'"CL Merriweather",'+SERIF,b:'"CL Merriweather",'+SERIF,w:700,s:'normal',sample:'Aa',fams:['CL Merriweather']},
 playfair:{n:'Playfair Display',d:'Editorial display serif',h:'"CL Playfair Display",'+SERIF,b:'"CL Inter",'+SANS,w:700,s:'normal',sample:'Aa',fams:['CL Playfair Display','CL Inter']},
 spacegrotesk:{n:'Space Grotesk',d:'Geometric display sans',h:'"CL Space Grotesk",'+SANS,b:'"CL Inter",'+SANS,w:700,s:'normal',sample:'Aa',fams:['CL Space Grotesk','CL Inter']},
 jetbrains:{n:'JetBrains Mono',d:'Crisp code monospace',h:'"CL JetBrains Mono",'+MONO,b:'"CL JetBrains Mono",'+MONO,w:700,s:'normal',sample:'Aa',fams:['CL JetBrains Mono']},
 hindsiliguri:{n:'Hind Siliguri',d:'Bangla sans · বাংলা',h:'"CL Hind Siliguri",'+SANS,b:'"CL Hind Siliguri",'+SANS,w:700,s:'normal',sample:'অআ',fams:['CL Hind Siliguri']},
 notoserifbn:{n:'Noto Serif Bengali',d:'Bangla serif · বাংলা',h:'"CL Noto Serif Bengali",'+SERIF,b:'"CL Noto Serif Bengali",'+SERIF,w:700,s:'normal',sample:'অআ',fams:['CL Noto Serif Bengali']}
};
const TPL={
 classic:{n:'Classic',tg:'Formal frame',pal:'forest',font:'formal'},
 term:{n:'Terminal',tg:'Code window',pal:'matrix',font:'code'},
 bp:{n:'Blueprint',tg:'Engineering sheet',pal:'cyan',font:'clean'},
 mod:{n:'Split',tg:'Bold side column',pal:'navy',font:'clean'},
 blo:{n:'Blossom',tg:'Floral and soft',pal:'rose',font:'elegant'},
 rib:{n:'Ribbon',tg:'Playful waves',pal:'coral',font:'soft'},
 sak:{n:'Sakura',tg:'Cherry blossom',pal:'sakura',font:'formal'},
 lil:{n:'Lilac',tg:'Violet bloom',pal:'violet',font:'formal'},
 nav:{n:'Laurel',tg:'Navy leaves',pal:'royal',font:'formal'},
 cir:{n:'Circuit',tg:'Tech lines',pal:'circuit',font:'formal'},
 bur:{n:'Scholar',tg:'Pen and ink',pal:'burgundy',font:'formal'},
 eme:{n:'Emerald',tg:'Green and gold',pal:'emerald',font:'formal'},
 ros:{n:'Ros\u00e9 Editorial',tg:'Magazine cover',pal:'rosegold',font:'elegant'},
 obs:{n:'Obsidian',tg:'Dark and angular',pal:'obsidian',font:'clean'},
 alg:{n:'Algorithmic',tg:'Code with line numbers',pal:'algo',font:'code'}
};
const REMOVED_TPLS={her:'Herbarium',cel:'Celestia',pas:'Pastelle',sov:'Sovereign',dat:'Datastream'};
let removedTplNotice=null;
const NEWT=['sak','lil','nav','cir','bur','eme'];
/* ---------- v3: modes, limits, sanitising helpers ---------- */
const NX=['ros','obs','alg'];
const MODES=['assignment','lab','custom','customlab'];
const isLab=m=>m==='lab'||m==='customlab',isCust=m=>m==='custom'||m==='customlab';
const MAXCD=8,LBL_MAX=40,VAL_MAX=200,FS_MIN=8;
const FS_GROUPS=[
 ['Work',[['workTitle','Title / topic','f',120],['workNo','Number','f',160]]],
 ['Course',[['courseName','Course name'],['courseCode','Course code'],['performDate','Date of performance','d',48,1]]],
 ['Submitted to',[['teacherName','Teacher name'],['teacherDesignation','Teacher designation'],['teacherDept','Teacher department']]],
 ['Submitted by',[['studentName','Student name'],['studentId','Student ID'],['studentBatch','Batch'],['studentSection','Section'],['semester','Semester'],['labGroup','Group',0,0,1],['studentDept','Student department']]],
 ['Other',[['submissionDate','Submission date','d'],['universityLine','University line'],['locationLine','Location line']]]
];
const FS_META={};FS_GROUPS.forEach(g=>g[1].forEach(([id,name,kind,max,lab])=>FS_META[id]={name,kind:kind||'f',max:max||48,lab:!!lab}));
const FS_IDS=Object.keys(FS_META);
const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const clean=(s,n)=>String(s==null?'':s).replace(/[\u0000-\u001f\u007f]+/g,' ').replace(/\s+/g,' ').slice(0,n);
const newId=()=>'d'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function cleanDetails(a){
 const seen=new Set(),out=[];
 (Array.isArray(a)?a:[]).forEach(x=>{
  if(!isObj(x)||out.length>=getMaxCd())return;
  let id=typeof x.id==='string'&&/^[a-z0-9]{3,24}$/i.test(x.id)?x.id:newId();while(seen.has(id))id=newId();seen.add(id);
  const it={id,label:clean(x.label,LBL_MAX),value:clean(x.value,VAL_MAX),on:x.on!==false};
  const ls=Math.round(+x.ls),vs=Math.round(+x.vs);
  if(ls>=FS_MIN&&ls<=48)it.ls=ls;if(vs>=FS_MIN&&vs<=48)it.vs=vs;
  out.push(it)});
 return out}
function cleanFs(o){const r={};if(isObj(o))FS_IDS.forEach(k=>{const v=Math.round(+o[k]);if(v>=FS_MIN&&v<=FS_META[k].max)r[k]=v});return r}

const THEMES={terminal:{mode:'dark',n:'Terminal',bg:'#0f1f10',acc:'#c6f19d'},dark:{mode:'dark',n:'Dark',bg:'#0f0f0f',acc:'#dafa9c'},light:{mode:'light',n:'Light',bg:'#ffffff',acc:'#1a4be0'},cyan:{mode:'dark',n:'Cyan',bg:'#071a21',acc:'#3fe0f5'},rose:{mode:'light',n:'Rose',bg:'#fff5f8',acc:'#c2185b'},peach:{mode:'light',n:'Peach',bg:'#fff8f1',acc:'#c2410c'}};
const UI_STYLES={glass:{n:'Default (Glass)',bg:'#0f1f10',acc:'#c6f19d',dark:'#0f1f10',bd:'',r:'50%'},neu:{n:'Neumorphism',bg:'#e0e5ec',acc:'#4f5fe8',dark:'#232833',bd:'1px solid #b8c0cc',r:'50%'},clay:{n:'Claymorphism',bg:'#ffe8f1',acc:'#ff6fa8',dark:'#2a1d28',bd:'1px solid rgba(196,118,152,.45)',r:'50%'},brutal:{n:'Neo-brutalism',bg:'#fff3c4',acc:'#ff5c8a',dark:'#16161a',bd:'2px solid #000',r:'0'},chunky:{n:'Chunky 3D keys',bg:'#131a33',acc:'#6f8bff',dark:'#131a33',light:'#eef2ff',bd:'2px solid #0a0f24',r:'4px'},sketch:{n:'Hand-drawn sketch',bg:'#1f2023',acc:'#ffd166',dark:'#1f2023',light:'#fbf8f0',bd:'2px solid #e8e6dc',r:'5px 2px 6px 2px'}};
const A={type:'Assignment No.',on:'Assignment on',cname:'Course name',ccode:'Course code',perf:'Date of performance',to:'Submitted to',by:'Submitted by',id:'ID',batch:'Batch',sec:'Section',sem:'Semester',group:'Group',sub:'Submission date',tname:"Lecturer's Name",desg:'Designation',tdept:'Department',sname:'Student Name',sdept:'Department',loc:''};
const LBL={assignment:A,lab:{...A,type:'Lab Report No.',on:'Experiment name'}};
LBL.custom=A;LBL.customlab=LBL.lab;
const FIELDS=['workNo','workTitle','courseName','courseCode','performDate','submissionDate','teacherName','teacherDesignation','teacherDept','studentName','studentId','studentBatch','studentSection','semester','labGroup','studentDept','universityLine','locationLine'];
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const DEF={workNo:'',workTitle:'',courseName:'',courseCode:'',performDate:'',submissionDate:today(),teacherName:'',teacherDesignation:'',teacherDept:'Department of Computer Science & Engineering',studentName:'',studentId:'',studentBatch:'',studentSection:'',semester:'',labGroup:'',studentDept:'Department of Computer Science & Engineering',universityLine:'Metropolitan University, Sylhet',locationLine:'Sylhet; Bangladesh'};
const SAMPLE={workNo:'03',workTitle:'Binary Search Tree Implementation',courseName:'Data Structures',courseCode:'CSE-221',performDate:'2026-11-18',submissionDate:'2026-12-07',teacherName:'Md. Teacher Name',teacherDesignation:'Assistant Professor',teacherDept:'Department of CSE',studentName:'Student Name',studentId:'2312510000',studentBatch:'65',studentSection:'B',semester:'3rd',labGroup:'Group 2',studentDept:'Department of Computer Science & Engineering',universityLine:DEF.universityLine,locationLine:DEF.locationLine};

/* ---------- state + storage ---------- */
const STUDIO_DEF=()=>({cat:'templates',changedOnly:false,adv:false,introDismissed:false,coachDone:false,panelWidth:320,panelCollapsed:false,sheetState:'half',filenameTpl:'{type}_{code}_{name}',guides:{margin:false,center:false,grid:false},snapshots:{a:null,b:null}});
function sanitizeStudio(raw){
 const d=STUDIO_DEF(),r=isObj(raw)?raw:{};
 const secs=window.CLDesignConfig&&Array.isArray(window.CLDesignConfig.SECTIONS)?window.CLDesignConfig.SECTIONS.map(s=>s.id):['templates','styles','colors','bg','typography','layout','frame','logo','marks','lines','fields','tokens','page','add','props','layers','output'];
 const cat=secs.includes(r.cat)?r.cat:'templates';
 const g=isObj(r.guides)?r.guides:{};
 const pw=Math.round(+r.panelWidth);
 const panelWidth=pw>=250&&pw<=520?pw:320;
 const sheetState=['min','half','full'].includes(r.sheetState)?r.sheetState:'half';
 const fn=typeof r.filenameTpl==='string'&&r.filenameTpl.trim()?r.filenameTpl.replace(/[\u0000-\u001f\u007f]+/g,'').slice(0,80):d.filenameTpl;
 const cleanSnap=sn=>{if(!isObj(sn)||!isObj(sn.x))return null;const m=isObj(sn.meta)?{tpl:typeof sn.meta.tpl==='string'?sn.meta.tpl:null,pal:typeof sn.meta.pal==='string'?sn.meta.pal:null,font:typeof sn.meta.font==='string'?sn.meta.font:null,acc:typeof sn.meta.acc==='string'&&/^#[0-9a-f]{6}$/i.test(sn.meta.acc)?sn.meta.acc:null}:null;return{at:typeof sn.at==='string'?sn.at.slice(0,24):'',meta:m,x:window.CLDesignConfig?window.CLDesignConfig.stripAssets(sn.x):{}}};
 const sn=isObj(r.snapshots)?r.snapshots:{};
 return{cat,changedOnly:!!r.changedOnly,adv:!!r.adv,introDismissed:!!r.introDismissed,coachDone:!!r.coachDone,panelWidth,panelCollapsed:!!r.panelCollapsed,sheetState,filenameTpl:fn,guides:{margin:!!g.margin,center:!!g.center,grid:!!g.grid},snapshots:{a:cleanSnap(sn.a),b:cleanSnap(sn.b)}};
}
function sanitizeState(s){
 if(s.tpl&&REMOVED_TPLS[s.tpl]){removedTplNotice=REMOVED_TPLS[s.tpl];s.tpl='classic'}
 if(!TPL[s.tpl])s.tpl='classic';
 if(!MODES.includes(s.mode))s.mode='assignment';
 if(s.pal!=='auto'&&!PAL[s.pal])s.pal='auto';
 if(s.font!=='auto'&&!FONTS[s.font])s.font='auto';
 if(!THEMES[s.theme])s.theme='terminal';
 if(!UI_STYLES[s.uiStyle])s.uiStyle='glass';
 s.tab=({details:'course',people:'faculty',style:'design'})[s.tab]||s.tab;
 if(!TABS.includes(s.tab))s.tab='course';
 if(!['long','dmy','mdy'].includes(s.dateFmt))s.dateFmt='long';
 if(s.zoom!=='fit'&&s.zoom!=='fit-w'&&!(typeof s.zoom==='number'&&s.zoom>=.2&&s.zoom<=2))s.zoom='fit';
 if(s.acc!=null&&!/^#[0-9a-f]{6}$/i.test(s.acc))s.acc=null;
 if(s.logo!=null&&!(typeof s.logo==='string'&&/^data:image\//.test(s.logo)))s.logo=null;
 if(typeof s.universityId!=='string'||!s.universityId)s.universityId='metropolitan-university';
 if(!['preset','custom','none'].includes(s.logoType))s.logoType=s.logo?'custom':(s.universityId==='none'?'none':'preset');
 if(s.logoType==='none'||s.universityId==='none'){s.logo=null;s.logoType='none';s.showLogo=false}
 else if(!s.logo&&s.universityId!=='metropolitan-university'&&s.logoType==='preset'){s.showLogo=false}
 s.showLogo=s.showLogo!==false;s.fx=s.fx!==false;
 s.formCollapsed=!!s.formCollapsed;
 s.peekHeight=['min','half','full'].includes(s.peekHeight)?s.peekHeight:'half';
 s.favorites=(Array.isArray(s.favorites)?s.favorites:[]).filter((id,i,a)=>typeof id==='string'&&!!TPL[id]&&a.indexOf(id)===i);
 const ds=isObj(s.designSections)?s.designSections:{};
 s.designSections={favs:ds.favs!==false,tpls:ds.tpls!==false,colors:ds.colors!==false,fonts:ds.fonts!==false};
 s.tplShowAll=!!s.tplShowAll;
 s.exportScale=s.exportScale===4?4:(s.exportScale===3?3:2);
 const validIds=new Set((window.CL_UNIVERSITIES||[]).map(u=>u.id));
 s.recentUnis=(Array.isArray(s.recentUnis)?s.recentUnis:[]).filter((id,i,a)=>typeof id==='string'&&validIds.has(id)&&a.indexOf(id)===i).slice(0,3);
 s.studio=sanitizeStudio(s.studio);
 s.startChooserDismissed=!!s.startChooserDismissed;
 s.backupRemindDismissed=!!s.backupRemindDismissed;
 s.lastBackupAt=typeof s.lastBackupAt==='string'?s.lastBackupAt.slice(0,40):null;
 s.profile=isObj(s.profile)?s.profile:null;
 return s;
}
let S={mode:'assignment',tpl:'classic',pal:'auto',font:'auto',acc:null,logo:null,showLogo:true,theme:'terminal',uiStyle:'glass',fx:true,zoom:'fit',tab:'course',dateFmt:'long',universityId:'metropolitan-university',logoType:'preset',recentUnis:[],exportScale:2,formCollapsed:false,peekHeight:'half',favorites:[],designSections:{favs:true,tpls:true,colors:true,fonts:true},tplShowAll:false,startChooserDismissed:false,lastBackupAt:null,backupRemindDismissed:false,profile:null,studio:STUDIO_DEF()};
let D={...DEF,customDetails:[],fs:{}},LB={},presets=[],mem={};
let X=window.CLDesignConfig?window.CLDesignConfig.defaults():null;
let designPresets=[];
let CV=null,pendingCV=null;
/* a Free-canvas cover from an earlier session: kept safe, reopened from Studio -> Free canvas */
let parkedCV=null;
let compareMode=false,studioHandle=null,lastImportUndo=null,studioInitDone=false;
const canvasCtx=()=>({D,LB,mode:S.mode,logoSrc:logoSrcForState(),hideEmptyLogo:!S.showLogo,fmtDate});
const renderX=()=>compareMode&&window.CLDesignConfig?window.CLDesignConfig.defaults():X;
const getMaxCd=()=>X&&X.meta&&X.meta.maxCd===12?12:MAXCD;
const KEY='coverlab2';
const TABS=['course','faculty','student','design','studio'];
const store={
 last:'',corrupt:false,
 get(){
  let raw=null;try{raw=localStorage.getItem(KEY)}catch{return{}}
  if(!raw)return{};
  try{const o=JSON.parse(raw);return isObj(o)?o:{}}
  catch{store.corrupt=true;try{localStorage.setItem(KEY+'.bak',raw)}catch{}return{}}
 },
 save(){if(compareMode)return;try{const payload={v:6,S,D,LB,presets,mem,X,designPresets};if(CV&&CV.enabled)payload.CV=CV;else if(pendingCV&&pendingCV.enabled)payload.CV=pendingCV;if(parkedCV&&!payload.CV)payload.parkedCV=parkedCV;const j=JSON.stringify(payload);if(j!==store.last){localStorage.setItem(KEY,j);store.last=j;if(window.CLAnalytics&&store.lastInit)window.CLAnalytics.track('draft_saved',{cover_mode:S.mode,template_id:S.tpl},'draft_saved',30000);store.lastInit=true}setSave('Saved in this browser',true)}catch{setSave('Storage full. Export your work',false)}}
};
const idle=window.requestIdleCallback?f=>requestIdleCallback(f,{timeout:1500}):f=>setTimeout(f,0);
let saveT;const save=()=>{if(compareMode)return;setSave('Saving…',false);clearTimeout(saveT);saveT=setTimeout(()=>idle(store.save),350);queuePeek();updateBadges()};
/* never lose the last edit: write straight away when the page is hidden or closed */
const flush=()=>{clearTimeout(saveT);store.save()};
addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
function setSave(t,ok){const e=$('saveState');if(e){e.textContent=t;e.className=ok?'ok':''}const sp=$('stSavePill');if(sp){sp.textContent=ok?'Saved':(t==='Saving…'?'Saving…':'Not saved');sp.classList.toggle('is-saving',!ok)}}
function load(){
 const o=store.get();
 if(isObj(o.S))S={...S,...o.S};
 if(window.CLDesignConfig){X=window.CLDesignConfig.sanitize(o.X)}
 if(window.CLDesignPresets){designPresets=window.CLDesignPresets.sanitizeUserPresets(o.designPresets)}
 parkedCV=o.CV&&o.CV.enabled?o.CV:(isObj(o.parkedCV)?o.parkedCV:null);
 CV=null;pendingCV=null;
 if(isObj(o.D))D={...DEF,...o.D};
 FIELDS.forEach(f=>{if(typeof D[f]!=='string')D[f]=DEF[f]});
 D.locationLine=clean(D.locationLine,60);
 D.customDetails=cleanDetails(D.customDetails);D.fs=cleanFs(D.fs);
 LB=isObj(o.LB)?o.LB:{};Object.keys(LB).forEach(k=>{if(typeof LB[k]!=='string')delete LB[k]});
 presets=Array.isArray(o.presets)?o.presets.filter(p=>isObj(p)&&typeof p.name==='string'):[];
 mem=isObj(o.mem)?o.mem:{};
 sanitizeState(S);
 /* every launch starts on the main template editor, Assignment tab (never Studio or Lab report) */
 S.tab='course';S.mode=modeFor(false,isCust(S.mode));
 if(o&&o.D&&window.CLAnalytics)window.CLAnalytics.track('draft_restored',{cover_mode:S.mode,template_id:S.tpl},'draft_restored',60000);
}

/* ---------- toast ---------- */
let toastT;
function toast(msg,act){const t=$('toast');t.textContent='';const s=document.createElement('span');s.textContent=msg;t.append(s);if(act){const b=document.createElement('button');b.textContent=act.label;b.onclick=()=>{act.fn();t.classList.remove('show')};t.append(b)}t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),act?6500:2800)}

/* ---------- dates ---------- */
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
function fmtDate(v){if(!v)return'';const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v);if(!m)return v;const[y,mo,d]=[+m[1],+m[2],+m[3]];if(mo<1||mo>12)return v;
 if(S.dateFmt==='dmy')return String(d).padStart(2,'0')+'/'+String(mo).padStart(2,'0')+'/'+y;
 if(S.dateFmt==='mdy')return MONTHS[mo-1]+' '+d+', '+y;
 return d+' '+MONTHS[mo-1]+' '+y}

/* ---------- cover templates ---------- */
const IC={
 heart:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21C5 16.5 2 12.5 2 8.8 2 6 4 4 6.6 4c1.8 0 3.5 1 5.4 3 1.9-2 3.6-3 5.4-3C20 4 22 6 22 8.8c0 3.7-3 7.7-10 12.2z"/></svg>',
 spark:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c.6 5.4 4.6 9.4 10 10-5.4.6-9.4 4.6-10 10-.6-5.4-4.6-9.4-10-10 5.4-.6 9.4-4.6 10-10z"/></svg>',
 cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
 flower:(o)=>`<svg viewBox="-50 -50 100 100"><g style="fill:var(--ca);fill-opacity:${o}">${[0,72,144,216,288].map(a=>`<ellipse rx="15" ry="26" cy="-24" transform="rotate(${a})"/>`).join('')}</g><circle r="11" style="fill:var(--ca)"/><circle r="5" style="fill:var(--cc)"/></svg>`
};
const SQ='M2 6'+' q8 -7 16 0 t16 0'.repeat(1)+' t16 0'.repeat(11);
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

/* ---------- decorative art for the six illustrated layouts ---------- */
const f1=v=>Math.round(v*10)/10;
const petalD=r=>`M0 0C${f1(-.6*r)} ${f1(-.2*r)} ${f1(-.74*r)} ${f1(-.88*r)} ${f1(-.15*r)} ${f1(-r)}L0 ${f1(-.87*r)}L${f1(.15*r)} ${f1(-r)}C${f1(.74*r)} ${f1(-.88*r)} ${f1(.6*r)} ${f1(-.2*r)} 0 0Z`;
function bloom(x,y,r,rot,o){
 const d=petalD(r),d2=petalD(r*.5);let g=`<g transform="translate(${x} ${y}) rotate(${rot||0})" opacity="${o==null?1:o}">`;
 for(let i=0;i<5;i++)g+=`<g transform="rotate(${i*72})"><path d="${d}" fill="var(--c2a)" stroke="var(--ca)" stroke-opacity=".32" stroke-width=".9"/><path d="${d2}" fill="var(--ca)" fill-opacity=".2"/></g>`;
 for(let i=0;i<8;i++){const a=i*45*Math.PI/180,l=r*.4,px=f1(Math.sin(a)*l),py=f1(-Math.cos(a)*l);g+=`<path d="M0 0L${px} ${py}" stroke="var(--ca)" stroke-width="1"/><circle cx="${px}" cy="${py}" r="${f1(r*.04+.7)}" fill="var(--ca)"/>`}
 return g+`<circle r="${f1(r*.07)}" fill="var(--ca)"/></g>`;
}
const leaf=(x,y,l,rot,c,o)=>`<g transform="translate(${x} ${y}) rotate(${rot})" opacity="${o==null?1:o}"><path d="M0 0C${f1(l*.3)} ${f1(-l*.3)} ${f1(l*.75)} ${f1(-l*.26)} ${l} 0C${f1(l*.75)} ${f1(l*.26)} ${f1(l*.3)} ${f1(l*.3)} 0 0Z" fill="${c||'var(--ca)'}"/><path d="M0 0L${f1(l*.88)} 0" stroke="var(--cb)" stroke-opacity=".5" stroke-width="1"/></g>`;
const bud=(x,y,r,rot)=>`<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse cy="${f1(-r)}" rx="${f1(r*.62)}" ry="${r}" fill="var(--c2a)" stroke="var(--ca)" stroke-opacity=".4" stroke-width=".9"/></g>`;
const fall=(x,y,r,rot)=>`<g transform="translate(${x} ${y}) rotate(${rot})" opacity=".85"><path d="${petalD(r)}" fill="var(--c2a)" stroke="var(--ca)" stroke-opacity=".3" stroke-width=".8"/></g>`;
const spark4=(x,y,s,c)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 -10C1 -3 3 -1 10 0C3 1 1 3 0 10C-1 3 -3 1 -10 0C-3 -1 -1 -3 0 -10Z" fill="${c||'var(--ca)'}"/>`;
const dotg=(x,y,cols,rows,gap,r,c,o)=>{let s='';for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)s+=`<circle cx="${x+i*gap}" cy="${y+j*gap}" r="${r}"/>`;return `<g fill="${c||'var(--ca)'}" opacity="${o==null?.75:o}">${s}</g>`};
const stem=(d,w,o,c)=>`<path d="${d}" fill="none" stroke="${c||'var(--cdk)'}" stroke-width="${w}" stroke-linecap="round" opacity="${o==null?1:o}"/>`;
function sprig(x0,y0,x1,y1,n,len,c,o){
 const dx=x1-x0,dy=y1-y0,ang=Math.atan2(dy,dx)*180/Math.PI;let s=stem(`M${x0} ${y0}L${x1} ${y1}`,2.4,o);
 for(let i=1;i<=n;i++){const t=i/(n+1),x=f1(x0+dx*t),y=f1(y0+dy*t),l=f1(len*(1-.3*t));s+=leaf(x,y,l,f1(ang-46),c,o)+leaf(x,y,l,f1(ang+46),c,o)}
 return s+leaf(x1,y1,f1(len*.7),f1(ang),c,o);
}
const tr=d=>`<path d="${d}" fill="none" stroke="var(--c2a)" stroke-width="1.6" stroke-linejoin="round" opacity=".9"/>`;
const nd=(x,y)=>`<circle cx="${x}" cy="${y}" r="4.2" fill="var(--cb)" stroke="var(--c2a)" stroke-width="1.7"/>`;
const bird=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 0q6-7 12 0q6-7 12 0" fill="none" stroke="var(--ca)" stroke-width="1.7" stroke-linecap="round" opacity=".7"/>`;
const SVGO='<svg class="art" viewBox="0 0 794 1123" aria-hidden="true">';
const ART={
 sak:()=>SVGO+
  `<path d="M56 0H420C340 50 270 40 200 110C130 180 96 250 74 340C58 410 70 470 56 540Z" fill="var(--c2a)" opacity=".2"/>
  <path d="M56 560C108 650 96 740 56 820V1123H330C220 1066 130 1010 96 900C70 820 56 700 56 560Z" fill="var(--c2a)" opacity=".2"/>
  <rect width="44" height="1123" fill="var(--ca)"/><rect x="44" width="6" height="1123" fill="var(--cb)" opacity=".75"/><rect x="50" width="4" height="1123" fill="var(--ca)" opacity=".5"/>
  <path d="M0 1022C96 1030 176 1070 244 1123H0Z" fill="var(--ca)" opacity=".85"/><path d="M0 984C120 1000 220 1054 316 1123H250C180 1070 96 1030 0 1016Z" fill="var(--c2a)" opacity=".5"/>
  <path d="M584 44H752V206M606 66H730V226" fill="none" stroke="var(--ca)" stroke-width="1.5" opacity=".7"/>
  ${stem('M-8 420C26 330 70 270 104 214C132 168 150 130 158 96',4.5,.85)}${stem('M158 96C196 76 232 54 266 18',3.5,.85)}${stem('M58 262C92 250 124 232 160 236',2.4,.7)}
  ${leaf(40,330,48,-62,'var(--ca)',.55)}${leaf(78,262,44,-30,'var(--ca)',.5)}${leaf(120,196,40,-100,'var(--ca)',.5)}${leaf(176,92,34,-8,'var(--ca)',.5)}
  ${bud(196,150,15,18)}${bud(170,238,13,-24)}${bud(262,22,11,50)}
  ${bloom(116,104,50,8)}${bloom(66,194,45,-18)}${bloom(226,76,22,28)}
  ${fall(64,318,12,-20)}${fall(132,316,10,40)}
  ${stem('M830 930C800 990 780 1010 740 1040C700 1066 650 1100 600 1135',4,.8)}
  ${leaf(790,990,38,200,'var(--ca)',.5)}${leaf(720,1056,36,-30,'var(--ca)',.5)}${leaf(646,1094,34,-10,'var(--ca)',.5)}
  ${bud(786,946,12,10)}
  ${bloom(756,1040,42,14)}${bloom(690,1098,34,-12)}
  ${fall(720,960,11,60)}${fall(640,1050,10,-30)}${fall(770,890,10,20)}</svg>`,
 lil:()=>SVGO+
  `<rect x="26" y="26" width="742" height="1071" fill="none" stroke="var(--ca)" stroke-opacity=".4" stroke-width="1.2"/>
  <path d="M0 0H372C300 30 232 74 178 134C124 194 70 262 0 312Z" fill="var(--c2a)" opacity=".34"/>
  <path d="M0 0H290C232 26 168 40 112 98C66 146 34 204 0 252Z" fill="var(--ca)" opacity=".92"/>
  <path d="M0 0H318C256 28 190 52 132 114" fill="none" stroke="var(--cb)" stroke-opacity=".55" stroke-width="1.4"/>
  ${stem('M-6 232C48 188 108 138 204 62',3.5,.9)}${stem('M92 148C112 190 112 236 92 280',2.6,.8)}
  ${leaf(40,206,44,-36,'var(--ca)',.8)}${leaf(80,176,42,40,'var(--ca)',.75)}${leaf(86,290,50,80,'var(--ca)',.75)}${leaf(112,262,44,-20,'var(--ca)',.7)}
  ${bud(230,120,13,40)}${bud(30,262,12,-10)}${bud(214,34,11,60)}
  ${bloom(50,92,42,14)}${bloom(124,160,38,-12)}${bloom(32,168,28,30)}${bloom(182,70,26,-30)}${fall(262,100,12,30)}${fall(176,244,12,110)}
  <path d="M560 46H736" stroke="var(--ca)" stroke-width="1.4" opacity=".7"/>${spark4(752,48,2,'var(--ca)')}
  ${bird(600,156,1.2)}${bird(664,122,1)}${bird(710,164,.9)}
  <path d="M794 872C718 944 636 1046 470 1123H794Z" fill="var(--c2a)" opacity=".32"/>
  <path d="M794 934C730 1006 650 1070 546 1123H794Z" fill="var(--ca)" opacity=".7"/>
  <path d="M794 1012C746 1064 704 1100 648 1123H794Z" fill="var(--cdk)"/>
  ${stem('M-6 960C40 976 70 1010 78 1060C84 1096 96 1112 120 1130',3,.85)}
  ${leaf(38,1016,46,30,'var(--ca)',.75)}${leaf(78,1080,48,-60,'var(--ca)',.7)}${leaf(100,1100,44,10,'var(--ca)',.7)}
  ${bloom(60,1042,42,6)}${bloom(142,1082,34,-18)}${bloom(40,968,28,24)}${bud(108,1022,12,60)}${fall(172,1010,11,20)}${fall(260,1090,10,-40)}</svg>`,
 nav:()=>SVGO+
  `<rect x="24" y="24" width="746" height="1075" fill="none" stroke="var(--cdk)" stroke-width="1.4" opacity=".75"/>
  <path d="M0 0H330C268 32 196 76 138 156C86 228 44 306 0 392Z" fill="var(--cdk)"/>
  <path d="M0 0H400C320 24 236 82 176 168C120 248 62 352 0 470Z" fill="var(--ca)" opacity=".28"/>
  <path d="M0 0H356C284 30 212 80 154 160C100 236 52 330 0 424" fill="none" stroke="var(--cb)" stroke-opacity=".7" stroke-width="1.6"/>
  ${sprig(10,520,128,258,5,60,'var(--ca)',.85)}
  ${dotg(676,56,5,4,17,2.3,'var(--ca)',.8)}${dotg(52,1020,4,4,17,2.3,'var(--ca)',.8)}
  <path d="M794 760C742 872 646 1004 472 1123H794Z" fill="var(--ca)" opacity=".22"/>
  <path d="M794 884C730 982 636 1070 514 1123H794Z" fill="var(--ca)" opacity=".6"/>
  <path d="M794 980C742 1050 676 1100 610 1123H794Z" fill="var(--cdk)"/>
  ${sprig(790,1060,704,880,5,56,'var(--ca)',.85)}</svg>`,
 cir:()=>SVGO+
  `<polygon points="0,0 250,0 190,54 98,54 0,152" fill="var(--cdk)"/><polygon points="250,0 312,0 252,54 190,54" fill="var(--ca)"/><polygon points="312,0 330,0 270,54 252,54" fill="var(--c2a)"/>
  <g fill="var(--c2a)"><rect x="34" y="40" width="11" height="11"/><rect x="54" y="40" width="11" height="11"/><rect x="34" y="60" width="11" height="11"/><rect x="54" y="60" width="11" height="11" opacity=".5"/></g>
  <g fill="var(--c2a)"><polygon points="560,0 574,0 562,13 548,13"/><polygon points="580,0 594,0 582,13 568,13"/><polygon points="600,0 614,0 602,13 588,13" opacity=".7"/><polygon points="620,0 634,0 622,13 608,13" opacity=".45"/></g>
  <polygon points="794,0 794,92 702,0" fill="var(--cdk)"/><polygon points="704,0 740,0 794,54 794,92" fill="var(--ca)" opacity=".5"/>
  ${tr('M118 112L74 156V332L44 362V470')}${nd(118,112)}${nd(44,470)}
  ${tr('M74 214L30 258V344')}${nd(30,344)}
  ${tr('M18 520V640L40 662V760')}${nd(40,760)}
  ${tr('M690 66L718 94H756L770 108V188')}${nd(690,66)}${nd(770,188)}
  ${tr('M770 280V420L752 438V560')}${nd(752,560)}${nd(770,280)}
  ${tr('M774 640V760L756 778V840')}${nd(756,840)}
  ${tr('M300 1086H390L410 1066H470')}${nd(470,1066)}
  <polygon points="0,1096 28,1123 0,1123" fill="var(--c2a)"/>
  <polygon points="794,1000 794,1123 664,1123 730,1060" fill="var(--cdk)"/><polygon points="664,1123 730,1060 760,1060 700,1123" fill="var(--ca)"/><polygon points="700,1123 760,1060 772,1060 712,1123" fill="var(--c2a)"/>
  <g transform="translate(22 1070) rotate(-6)"><polygon points="0,-52 66,-60 82,0 14,10" fill="var(--cdk)" stroke="var(--c2a)" stroke-width="2.2" stroke-linejoin="round"/><polygon points="14,10 82,0 108,16 34,30" fill="var(--ca)" stroke="var(--c2a)" stroke-width="1.5" stroke-linejoin="round"/><path d="M26 -40l-9 12 9 12M44 -44l-6 34M58 -46l9 12-9 12" fill="none" stroke="var(--c2a)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" transform="translate(2 8) scale(.9)"/></g>
  ${dotg(700,1036,3,2,14,3.2,'var(--c2a)',.9)}</svg>`,
 bur:()=>SVGO+
  `<circle cx="640" cy="590" r="170" fill="var(--cn2)" opacity=".55"/><circle cx="120" cy="860" r="130" fill="var(--cn2)" opacity=".4"/>
  <rect x="22" y="22" width="750" height="1079" fill="none" stroke="var(--cdk)" stroke-width="1.3" opacity=".7"/>
  <path d="M0 0H300C236 28 188 84 148 148C110 208 60 262 0 300Z" fill="var(--ca)" opacity=".85"/>
  <path d="M0 0H240C190 28 150 70 118 120C86 168 48 214 0 246Z" fill="var(--cdk)"/>
  <path d="M0 282C54 256 100 214 136 160C166 114 206 62 270 24" fill="none" stroke="var(--cb)" stroke-opacity=".5" stroke-width="1.4"/>
  <g transform="translate(86 322) rotate(-30)"><path d="M-27 -170Q0 -184 27 -170L27 -34L-27 -34Z" fill="#1b0a10"/><rect x="-18" y="-168" width="5" height="130" rx="2.5" fill="#fff" opacity=".28"/><rect x="-30" y="-40" width="60" height="9" rx="2" fill="var(--cb)" opacity=".9"/><rect x="-30" y="-120" width="60" height="5" rx="2" fill="var(--c2a)" opacity=".9"/><path d="M-25 -28H25L16 40H-16Z" fill="#2c1018"/><path d="M-15 40H15L0 128Z" fill="var(--cb)" stroke="var(--c2a)" stroke-width="1.6" stroke-linejoin="round"/><path d="M0 62V124" stroke="#1b0a10" stroke-width="1.4"/><circle cy="74" r="4" fill="#1b0a10"/></g>
  <path d="M0 640C40 700 74 760 76 836C78 906 40 960 0 990Z" fill="var(--ca)" opacity=".9"/><path d="M0 700C28 742 52 790 52 840C52 890 30 930 0 952Z" fill="var(--cdk)"/>
  <circle cx="790" cy="40" r="150" fill="none" stroke="var(--c2a)" stroke-opacity=".75" stroke-width="1.5"/><circle cx="790" cy="40" r="172" fill="none" stroke="var(--ci)" stroke-opacity=".14" stroke-width="1.2"/>
  ${dotg(706,50,5,4,17,2.3,'var(--cdk)',.85)}${spark4(704,212,1.9,'var(--ca)')}${dotg(46,1034,5,4,17,2.1,'var(--cdk)',.8)}
  <path d="M794 800C752 910 690 990 590 1052C520 1094 470 1110 410 1123H794Z" fill="var(--cdk)"/>
  <path d="M794 930C736 1010 656 1070 548 1123H794Z" fill="var(--ca)"/>
  <path d="M794 884C730 972 650 1042 540 1098" fill="none" stroke="var(--cb)" stroke-opacity=".75" stroke-width="1.4"/></svg>`,
 eme:()=>SVGO+
  `<rect x="24" y="24" width="746" height="1075" fill="none" stroke="var(--cdk)" stroke-width="1.3" opacity=".7"/>
  <path d="M0 0H250C204 34 160 88 122 152C84 216 44 280 0 330Z" fill="var(--cdk)"/>
  <path d="M0 0H296C236 40 188 100 148 170C106 244 56 306 0 350Z" fill="var(--ca)" opacity=".7"/>
  <path d="M0 366C44 336 88 288 118 234C146 184 176 112 226 44" fill="none" stroke="var(--c2a)" stroke-width="1.7"/><path d="M0 392C50 362 98 312 130 258C158 206 186 146 222 90" fill="none" stroke="var(--c2a)" stroke-width="1.1" opacity=".7"/>
  <path d="M794 262C730 328 696 424 710 566C760 486 790 400 794 262Z" fill="var(--c55)" opacity=".75"/><path d="M794 330C752 398 740 474 752 566C782 506 794 440 794 330Z" fill="var(--ca)" opacity=".55"/>
  ${spark4(48,462,1.5,'var(--cdk)')}${spark4(50,506,1.2,'var(--cdk)')}${spark4(738,212,1.5,'var(--cdk)')}${spark4(754,1052,1.8,'var(--c2a)')}
  ${dotg(690,52,6,4,16,2.1,'var(--cdk)',.85)}${dotg(46,1010,5,5,16,2.1,'var(--cdk)',.8)}
  <path d="M0 950C70 996 156 1054 244 1123H0Z" fill="var(--c55)" opacity=".4"/><path d="M0 1030C70 1066 140 1098 196 1123H0Z" fill="var(--ca)" opacity=".5"/>
  <path d="M794 770C762 890 700 1010 560 1123H794Z" fill="var(--cdk)"/><path d="M794 868C740 980 666 1060 586 1123H794Z" fill="var(--ca)" opacity=".6"/>
  <path d="M794 820C738 930 664 1030 540 1123" fill="none" stroke="var(--c2a)" stroke-width="1.7"/><path d="M794 846C742 950 672 1042 566 1123" fill="none" stroke="var(--c2a)" stroke-width="1.1" opacity=".7"/></svg>`
};
IC.user='<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="7.8" r="4.2"/><path d="M3.6 21c0-4.7 3.7-7.7 8.4-7.7s8.4 3 8.4 7.7z"/></svg>';
IC.cap='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3.2 1.2 8.6 12 14l8.2-4.1V15h1.8V8.6z"/><path d="M5.6 12.7V17c0 1.5 2.9 3.1 6.4 3.1s6.4-1.6 6.4-3.1v-4.3L12 16z"/></svg>';


/* ---------- v3: artwork for the three editorial/dark/code layouts ---------- */
const lcg=seed=>{let s=seed;return()=>(s=s*16807%2147483647)/2147483647};
ART.ros=()=>SVGO+
 `<rect x="26" y="26" width="742" height="1071" fill="none" stroke="var(--ca)" stroke-opacity=".35" stroke-width="1"/>
  <circle cx="690" cy="168" r="236" fill="var(--c2a)" opacity=".22"/>
  ${bloom(684,150,206,10,.34)}${bloom(742,330,48,-20,.5)}
  ${sprig(-8,1104,92,1010,4,30,'var(--ca)',.45)}${bloom(104,1000,22,-14,.6)}${fall(150,1084,9,30)}${fall(40,1060,8,-20)}
  ${spark4(748,1040,1.4,'var(--ca)')}${spark4(716,1076,.9,'var(--ca)')}</svg>`;
ART.obs=()=>SVGO+
 `${dotg(60,300,12,10,56,1.6,'var(--cm)',.18)}
  <polygon points="794,0 794,330 520,0" fill="var(--cn2)"/><polygon points="794,0 794,58 736,0" fill="var(--ca)"/>
  <path d="M794 380L420 0" stroke="var(--ca)" stroke-opacity=".5" stroke-width="1.5"/>
  <polygon points="0,1123 0,900 250,1123" fill="var(--cn2)"/><polygon points="0,1123 0,1034 108,1123" fill="var(--ca)"/>
  <path d="M0 860L300 1123" stroke="var(--ca)" stroke-opacity=".45" stroke-width="1.5"/>
  <rect x="0" y="0" width="8" height="1123" fill="var(--ca)" opacity=".85"/></svg>`;
ART.alg=()=>{const nodes=[[115,20],[60,72],[170,72],[28,128],[92,128],[140,128],[204,128]],edges=[[0,1],[0,2],[1,3],[1,4],[2,5],[2,6]];
 const tree=`<g transform="translate(528 920) scale(1.05)" opacity=".4">${edges.map(([a,b])=>`<line x1="${nodes[a][0]}" y1="${nodes[a][1]}" x2="${nodes[b][0]}" y2="${nodes[b][1]}" stroke="var(--ca)" stroke-width="2"/>`).join('')}${nodes.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="15" fill="${i===0||i===4?'var(--ca)':'var(--cb)'}" stroke="var(--ca)" stroke-width="2"/>`).join('')}</g>`;
 const r=lcg(5);let mm='';for(let i=0;i<30;i++)mm+=`<rect x="${770-f1(r()*16)}" y="${60+i*9}" width="${f1(8+r()*18)}" height="3" rx="1"/>`;
 return SVGO+`${tree}<g fill="var(--cm)" opacity=".22">${mm}</g></svg>`};
const FLOWMINI='<svg class="flowmini" viewBox="0 0 200 60" aria-hidden="true" style="width:190px;height:56px;flex:none"><g fill="none" stroke="var(--ca)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><rect x="2" y="18" width="46" height="24" rx="12"/><path d="M48 30H70"/><path d="M70 30L92 12L114 30L92 48Z"/><path d="M114 30H136"/><rect x="136" y="18" width="46" height="24" rx="4"/><path d="M92 48V56H12V42" stroke-dasharray="3 4" opacity=".7"/></g></svg>';

function kit(mode,ed){
 const lab=isLab(mode),custom=isCust(mode);
 const CD=()=>custom?'<div class="cdx" data-cdx></div>':'';
 const E=(f,ph)=>`<span class="ed" data-f="${f}"${ed?` data-ph="${esc(ph)}" contenteditable="true" spellcheck="false"`:''}></span>`;
 const L=k=>{const key=mode+'.'+k;const t=LB[key]!==undefined?LB[key]:LBL[mode][k];return `<span class="ed lbl" data-l="${key}"${ed?' contenteditable="true" spellcheck="false"':''}>${esc(t)}</span>`};
 const DT=(f,ph)=>`<span class="dv" data-d="${f}"><span class="dtxt"${ed?` data-ph="${esc(ph)}"`:''}></span>${ed?`<input class="date-hit no-export" type="date" data-dp="${f}" aria-label="Pick a date">`:''}</span>`;
 const lg=()=>`<span class="lg"><img class="logo" alt="University logo"></span>`;
 const OP=(f,ph)=>`<p class="opt">${E(f,ph)}</p>`;
 const kv=(k,f,ph,c='')=>`<span class="kv opt ${c}"><span class="k">${L(k)}</span><span class="v">${E(f,ph)}</span></span>`;
 const toBody=()=>`<p class="nm">${E('teacherName',"Teacher's name")}</p>${OP('teacherDesignation','Designation')}${OP('teacherDept','Department')}${OP('universityLine','University')}`;
 const byBody=()=>`<p class="nm">${E('studentName','Student name')}</p><p class="kv"><span class="k">${L('id')}</span><span class="v">${E('studentId','Student ID')}</span></p><p class="kv2">${kv('batch','studentBatch','Batch')}${kv('sec','studentSection','Section')}</p>${kv('sem','semester','Semester')}${lab?kv('group','labGroup','Group'):''}${OP('studentDept','Department')}`;
 const to=()=>`<h4>${L('to')}</h4>${toBody()}`,by=()=>`<h4>${L('by')}</h4>${byBody()}`;
 const rows=()=>`<div class="row"><span class="k">${L('cname')}</span><span class="v">${E('courseName','Course name')}</span></div><div class="row"><span class="k">${L('ccode')}</span><span class="v">${E('courseCode','Course code')}</span></div>${lab?`<div class="row"><span class="k">${L('perf')}</span><span class="v">${DT('performDate','Pick a date')}</span></div>`:''}`;
 const T={};
 T.classic=()=>`<i class="fr1"></i><i class="fr2"></i><div class="in" data-guard><div class="hd">${lg()}<div class="dept">${E('studentDept','Department')}</div></div>
 <div class="mid"><div class="kicker"><i></i><span>${L('type')} ${E('workNo','00')}</span><i></i></div><div class="on">${L('on')}</div><h1 class="ttl fit" data-fit="40:24:166">${E('workTitle','Title of your work')}</h1><div class="info">${rows()}</div>${CD()}</div>
 <div class="ppl"><div class="pb">${to()}</div><div class="pb">${by()}</div></div>
 <div class="dt"><span>${L('sub')}:</span>${DT('submissionDate','Pick a date')}</div></div>`;
 T.term=()=>`<div class="win" data-guard><div class="bar"><i></i><i></i><i></i><span>~/cse/${lab?'lab-report':'assignment'}.sh — bash</span></div><div class="bd">
 ${lg()}
 <p><span class="pr">$</span> cat <span class="fl">department.txt</span></p><p class="out">${E('studentDept','Department')}</p>
 <p><span class="pr">$</span> ./new <span class="fl">--type</span> ${lab?'lab-report':'assignment'} <span class="fl">--no</span> ${E('workNo','00')}</p>
 <h1 class="ttl fit" data-fit="34:22:150">${E('workTitle','Title of your work')}</h1>
 <p><span class="pr">$</span> cat <span class="fl">course.json</span></p>
 <div class="json"><p class="cm">{</p><p class="jl"><span class="key">"course"</span>: <span class="str">"${E('courseName','Course name')}"</span>,</p><p class="jl"><span class="key">"code"</span>: <span class="str">"${E('courseCode','Course code')}"</span>${lab?',':''}</p>${lab?`<p class="jl"><span class="key">"performed"</span>: <span class="str">"${DT('performDate','Pick a date')}"</span></p>`:''}<p class="cm">}</p></div>${CD()}
 <div class="two"><div class="pb">${to()}</div><div class="pb">${by()}</div></div>
 <div class="end"><p><span class="pr">$</span> date <span class="fl">--submission</span></p><p class="big">${DT('submissionDate','Pick a date')}</p></div></div></div>`;
 T.bp=()=>`<div class="frm" data-guard><div class="top">${lg()}<div class="meta"><div class="cell"><span class="cap">Department</span><span class="val">${E('studentDept','Department')}</span></div><div class="cell"><span class="cap">${L('ccode')}</span><span class="val">${E('courseCode','Course code')}</span></div></div></div>
 <div class="main"><i class="bk a"></i><i class="bk b"></i><i class="bk c"></i><i class="bk d"></i>
 <div class="tag"><span>${L('type')}</span>${E('workNo','00')}</div><div class="on">${L('on')}</div><h1 class="ttl fit" data-fit="42:26:190">${E('workTitle','Title of your work')}</h1>
 <div class="spec"><div class="row"><span class="k">${L('cname')}</span><span class="v">${E('courseName','Course name')}</span></div>${lab?`<div class="row"><span class="k">${L('perf')}</span><span class="v">${DT('performDate','Pick a date')}</span></div>`:''}</div>${CD()}
 <svg class="trace" viewBox="0 0 220 120" fill="none" style="stroke:var(--ca)" stroke-width="2" aria-hidden="true"><path d="M0 100H60L80 80H140L160 60H220"/><path d="M0 70H40L60 50H110"/><path d="M60 120V95"/><path d="M140 120V90H170"/><circle cx="110" cy="50" r="5"/><circle cx="218" cy="60" r="5"/><circle cx="170" cy="90" r="5"/></svg></div>
 <div class="tb"><div class="pb">${to()}</div><div class="pb">${by()}</div><div class="dt"><span class="cap">${L('sub')}</span>${DT('submissionDate','Pick a date')}</div></div></div>`;
 T.mod=()=>`<div class="side">${lg()}<div class="nw"><div class="typ">${L('type')}</div><div class="num fit" data-fit="112:44:128">${E('workNo','00')}</div></div><div class="dots"></div></div>
 <div class="mn" data-guard><div class="dept">${E('studentDept','Department')}</div><div class="on">${L('on')}</div><h1 class="ttl fit" data-fit="40:24:190">${E('workTitle','Title of your work')}</h1><div class="info">${rows()}</div>${CD()}
 <div class="ppl"><div class="pb">${to()}</div><div class="pb">${by()}</div></div>
 <div class="dt">${IC.cal}<span>${L('sub')}:</span>${DT('submissionDate','Pick a date')}</div></div>`;
 T.blo=()=>`<div class="card"></div><div class="fw a">${IC.flower(.4)}</div><div class="fw b">${IC.flower(.4)}</div><div class="fw c">${IC.flower(.75)}</div><div class="fw d">${IC.flower(.75)}</div>
 <div class="in" data-guard>${lg()}<div class="dept">${IC.spark}<span>${E('studentDept','Department')}</span>${IC.spark}</div>
 <div class="badge">${IC.heart}<span>${L('type')} ${E('workNo','00')}</span>${IC.heart}</div><div class="on">${L('on')}</div><h1 class="ttl fit" data-fit="44:26:160">${E('workTitle','Title of your work')}</h1>
 <svg class="sq" viewBox="0 0 210 12" aria-hidden="true"><path d="${SQ}"/></svg><div class="info">${rows()}</div>${CD()}
 <div class="ppl"><div class="pb"><h4>${IC.heart}${L('to')}</h4>${toBody()}</div><div class="pb"><h4>${IC.flower(.9)}${L('by')}</h4>${byBody()}</div></div>
 <div class="dt">${IC.spark}<span>${L('sub')}:</span>${DT('submissionDate','Pick a date')}${IC.spark}</div></div>`;
 const star=(x,y,s,i)=>`<span class="st" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px">${i}</span>`;
 T.rib=()=>`<svg class="wv" viewBox="0 0 794 300" preserveAspectRatio="none" aria-hidden="true"><path class="s" d="M0 0H794V250C700 300 600 230 500 265C400 300 300 310 200 275C120 250 60 262 0 290Z"/><path class="f" d="M0 0H794V205C720 260 640 200 560 225C470 255 400 290 300 255C210 225 120 200 0 250Z"/></svg>
 <div class="lgw">${lg()}</div><div class="wdept">${E('studentDept','Department')}</div>${star(40,330,22,IC.spark)}${star(724,340,18,IC.heart)}${star(742,610,16,IC.spark)}${star(26,640,18,IC.heart)}${star(738,860,20,IC.spark)}${star(30,880,16,IC.spark)}
 <div class="bd" data-guard><div class="rb">${IC.spark}<span>${L('type')} ${E('workNo','00')}</span>${IC.heart}</div>
 <div class="tc"><i class="tape a"></i><i class="tape b"></i><div class="on">${L('on')}</div><h1 class="ttl fit" data-fit="36:22:170">${E('workTitle','Title of your work')}</h1></div><div class="info">${rows()}</div>${CD()}
 <div class="ppl"><div class="pbw"><h4>${L('to')}</h4><div class="pb">${toBody()}</div></div><div class="pbw"><h4>${L('by')}</h4><div class="pb">${byBody()}</div></div></div></div>
 <div class="ft"><svg viewBox="0 0 794 150" aria-hidden="true"><path class="s" d="M0 150V45C100 -5 190 25 280 55C380 90 450 60 550 25C650 -10 730 5 794 40V150Z"/><path class="f" d="M0 150V70C90 20 170 45 260 75C360 110 440 90 540 50C640 10 720 30 794 70V150Z"/></svg>
 <div class="dt">${IC.spark}<span>${L('sub')}:</span>${DT('submissionDate','Pick a date')}${IC.spark}</div></div>`;
 /* six illustrated layouts: shared labelled-row builders */
 const kr=(k,f,ph,o,c)=>`<div class="kr${o?' opt':''}${c?' '+c:''}"><span class="k">${L(k)}</span><b class="cn">:</b><span class="v">${E(f,ph)}</span></div>`;
 const krd=(k,f,ph)=>`<div class="kr"><span class="k">${L(k)}</span><b class="cn">:</b><span class="v">${DT(f,ph)}</span></div>`;
 const cbox=()=>`<div class="cb"><div class="rows">${kr('cname','courseName','Course name')}${kr('ccode','courseCode','Course code')}${lab?krd('perf','performDate','Pick a date'):''}</div></div>${CD()}`;
 const toR=()=>`<div class="rows">${kr('tname','teacherName',"Teacher's name",0,'nmr')}${kr('desg','teacherDesignation','Designation')}${kr('tdept','teacherDept','Department',1)}</div><p class="uni opt">${E('universityLine','University')}</p>`;
 const byR=()=>`<div class="rows">${kr('sname','studentName','Student name',0,'nmr')}${kr('id','studentId','Student ID')}${kr('batch','studentBatch','Batch',1)}${kr('sec','studentSection','Section',1)}${kr('sem','semester','Semester',1)}${lab?kr('group','labGroup','Group',1):''}${kr('sdept','studentDept','Department',1)}</div>`;
 const locKey=mode+'.loc';
 const locEl=()=>LB[locKey]!==undefined?`<p class="loc">${L('loc')}</p>`:`<p class="loc opt">${E('locationLine','City; Bangladesh')}</p>`;
 const hdr=()=>`<div class="hd">${lg()}${locEl()}<div class="rule"><i class="ln"></i><i class="dm"></i><i class="ln"></i></div><div class="dept">${E('studentDept','Department')}</div></div>`;
 const tagH=()=>`<div class="tag"><span>${L('type')} ${E('workNo','00')}</span></div>`;
 const dateH=()=>`<div class="dr"><i class="ln"></i><div class="dt">${IC.cal}<span>${L('sub')}:</span>${DT('submissionDate','Pick a date')}</div><i class="ln"></i></div>`;
 const FLD='<div class="fl"><i class="ln"></i><i class="dm"></i><i class="ln"></i></div>';
 const FLS='<div class="fl"><i class="ln"></i>'+IC.spark+'<i class="ln"></i></div>';
 const SWASH='<svg class="swash" viewBox="0 0 400 26" aria-hidden="true"><path d="M0 16C100 -2 300 -2 400 6C300 8 100 10 0 16Z" fill="var(--ca)"/></svg>';
 const core=(art,fl,i1,i2,vd)=>`${art}<div class="in" data-guard>${hdr()}<div class="md">${tagH()}<div class="onr"><i class="ln"></i><span class="on">${L('on')}</span><i class="ln"></i></div><h1 class="ttl fit" data-fit="92:32:178">${E('workTitle','Title of your work')}</h1>${fl}${cbox()}</div>
 <div class="bt"><div class="ppl"><div class="card"><h4><span class="hl">${i1}<span>${L('to')}</span></span></h4>${toR()}</div>${vd?'<i class="vd"></i>':''}<div class="card"><h4><span class="hl">${i2}<span>${L('by')}</span></span></h4>${byR()}</div></div>${dateH()}</div></div>`;
 T.sak=()=>`${ART.sak()}<div class="in" data-guard>${hdr()}<div class="md"><div class="tagrow">${tagH()}<i class="ln"></i></div><div class="on">${L('on')}</div><h1 class="ttl fit" data-fit="100:36:210">${E('workTitle','Title of your work')}</h1><i class="ul"></i>${cbox()}</div>
 <div class="bt"><div class="ppl"><div class="pb"><h4><span class="hl">${L('to')}</span></h4>${toBody()}</div><div class="pb"><h4><span class="hl">${L('by')}</span></h4>${byBody()}</div></div>${dateH()}</div></div>`;
 T.lil=()=>core(ART.lil(),FLS,IC.user,IC.cap,0);
 T.nav=()=>core(ART.nav(),FLD,IC.user,IC.cap,1);
 T.cir=()=>core(ART.cir(),FLD,IC.user,IC.cap,0);
 T.bur=()=>core(ART.bur(),SWASH,IC.user,IC.cap,1);
 T.eme=()=>core(ART.eme(),SWASH,IC.user,IC.cap,1);
 /* ---------- v3: editorial, dark & code layouts (13–15) ---------- */
 T.ros=()=>`${ART.ros()}<div class="in" data-guard><div class="mt">${lg()}<div class="iss"><span class="tp">${L('type')}</span><div class="num fit" data-fit="104:40:118">${E('workNo','00')}</div></div></div>
 <div class="mr"></div><div class="dp">${E('studentDept','Department')}</div>
 <div class="mm"><div class="on">${L('on')}</div><h1 class="ttl fit" data-fit="84:30:280">${E('workTitle','Title of your work')}</h1><i class="ul"></i><div class="meta">${rows()}</div>${CD()}</div>
 <div class="cols"><div class="pb">${to()}</div><div class="pb">${by()}</div></div>
 <div class="ft"><span>${L('sub')}</span>${DT('submissionDate','Pick a date')}</div></div>`;
 T.obs=()=>`${ART.obs()}<div class="in" data-guard><div class="mt">${lg()}<div class="iss"><div class="tp">${L('type')}</div><div class="num fit" data-fit="100:40:116">${E('workNo','00')}</div></div></div>
 <div class="dp">${E('studentDept','Department')}</div>
 <div class="mm"><div class="on">${L('on')}</div><h1 class="ttl fit" data-fit="78:28:250">${E('workTitle','Title of your work')}</h1><div class="grid">${rows()}</div>${CD()}</div>
 <div class="cols"><div class="pb">${to()}</div><div class="pb">${by()}</div></div>
 <div class="dt"><span>${L('sub')}</span>${DT('submissionDate','Pick a date')}</div></div>`;
 const kl=(k,f,ph,o,ind)=>`<div class="cl ${ind||'i1'}${o?' opt':''}"><span class="key">${L(k)}</span>: <span class="str">"${E(f,ph)}"</span>,</div>`;
 T.alg=()=>`${ART.alg()}<div class="gut"></div><div class="in" data-guard><div class="lgrow">${lg()}${FLOWMINI}</div>
 <div class="code"><div class="cl cm">// ${L('type')} ${E('workNo','00')}</div><div class="cl cm">// ${E('studentDept','Department')}</div><div class="cl cm">// ${L('on')}</div>
 <div class="cl"><span class="kw">const</span> work = {</div>
 <div class="ttlrow"><h1 class="ttl fit" data-fit="50:24:150">${E('workTitle','Title of your work')}</h1></div>
 ${kl('cname','courseName','Course name')}${kl('ccode','courseCode','Course code')}${lab?`<div class="cl i1"><span class="key">${L('perf')}</span>: <span class="str">"${DT('performDate','Pick a date')}"</span>,</div>`:''}${CD()}
 <div class="cl i1"><span class="key">${L('to')}</span>: {</div>${kl('tname','teacherName',"Teacher's name",0,'i2')}${kl('desg','teacherDesignation','Designation',0,'i2')}${kl('tdept','teacherDept','Department',1,'i2')}<div class="cl i2 opt"><span class="key">university</span>: <span class="str">"${E('universityLine','University')}"</span>,</div><div class="cl i1">},</div>
 <div class="cl i1"><span class="key">${L('by')}</span>: {</div>${kl('sname','studentName','Student name',0,'i2')}${kl('id','studentId','Student ID',0,'i2')}${kl('batch','studentBatch','Batch',1,'i2')}${kl('sec','studentSection','Section',1,'i2')}${kl('sem','semester','Semester',1,'i2')}${lab?kl('group','labGroup','Group',1,'i2'):''}${kl('sdept','studentDept','Department',1,'i2')}<div class="cl i1">},</div>
 <div class="cl i1"><span class="key">${L('sub')}</span>: <span class="str">"${DT('submissionDate','Pick a date')}"</span></div><div class="cl">};</div></div></div>`;
 return T;
}

function palVars(tpl,pal,font,acc){
 const t=TPL[tpl],p=PAL[pal==='auto'?t.pal:pal],f=FONTS[font==='auto'?t.font:font];
 const a=acc||p.acc,bg=p.bg,dark=lum(bg)<.25;
 const cn2=mix(bg,a,.2),a2=p.a2||mix(a,'#ffffff',.5),cdk=mix(a,'#000000',.4),c2t=mix(bg,a2,.6);
 const on=cr(a,'#ffffff')>=cr(a,'#10141a')?'#ffffff':'#10141a';
 const out={'--cb':bg,'--ci':p.ink,'--cm':ensure(p.mut,cn2,4.5),'--ca':a,'--ct':ensure(a,cn2,4.5),'--cn':mix(bg,a,.1),'--cn2':cn2,'--cl':mix(bg,p.ink,.2),'--co':on,
  '--cc':dark?mix(bg,'#ffffff',.06):mix(bg,'#ffffff',.7),'--cw':dark?mix(bg,'#ffffff',.045):mix(bg,'#000000',.025),'--g1':mix(bg,a,.1),'--g2':mix(bg,a,.2),
  '--lgb':dark?'#ffffff':'transparent','--lgw':dark?'#ffffff':mix(bg,'#ffffff',.7),'--c2':dark?'#f0c674':'#8a4b00','--c3':dark?'#8ecbff':'#0b5cad','--cdk':cdk,'--cdo':cr(cdk,'#ffffff')>=cr(cdk,'#10141a')?'#ffffff':'#10141a','--c2a':a2,'--c2t':c2t,'--c2o':ensure(cdk,c2t,4.5),'--c55':mix(bg,a,.5),'--hf':f.h,'--bf':f.b,'--hw':f.w,'--hs':f.s,'--mf':MONO,'--p1':mix(bg,a2,.6),'--p2':mix(bg,a,.28),'--p3':mix('#ffe9a8',bg,dark?.8:.35),'--p4':mix('#bfe8d2',bg,dark?.8:.3)};
 return window.CLDesignEngine&&X?window.CLDesignEngine.overridePalVars(out,X):out;
}
function build(tpl,mode,ed,pal=S.pal,font=S.font,acc=S.acc){
 const el=document.createElement('div');el.className='page t-'+tpl+(NEWT.includes(tpl)?' cv':'')+(NX.includes(tpl)?' nx':'');el.dataset.tpl=tpl;el.dataset.cm=isCust(mode)?'1':'0';el.dataset.ed=ed?'1':'0';
 el.innerHTML=kit(mode,ed)[tpl]();
 const v=palVars(tpl,pal,font,acc);for(const k in v)el.style.setProperty(k,v[k]);
 return el;
}
function logoSrcForState(){
 if(S.logoType==='none'||S.universityId==='none')return null;
 if(S.logo&&/^data:image\//.test(S.logo))return S.logo;
 if(S.universityId==='metropolitan-university'&&S.logoType==='preset')return LOGO||null;
 return null;
}
function fill(root,d){
 if(root&&root.classList&&root.classList.contains('clc-page')&&window.CLCanvas&&window.CLCanvas.templates){window.CLCanvas.templates.updateBindings(root,CV,{...canvasCtx(),D:d});return}
 $$('[data-f]',root).forEach(el=>{if(el===document.activeElement)return;const v=d[el.dataset.f]||'';if(el.textContent!==v)el.textContent=v});
 $$('[data-d]',root).forEach(w=>{const f=w.dataset.d,t=w.querySelector('.dtxt'),i=w.querySelector('input');t.textContent=fmtDate(d[f]);if(i&&i.value!==(d[f]||''))i.value=d[f]||''});
 const src=logoSrcForState(),show=S.showLogo&&!!src;
 $$('img.logo',root).forEach(i=>{if(src){if(i.getAttribute('src')!==src)i.src=src}else i.removeAttribute('src')});
 $$('.lg',root).forEach(l=>l.hidden=!show);
 if(root.dataset.cm==='1'){root._fs=d.fs||{};syncDetails(root,d.customDetails||[]);applyTypo(root,d)}
}

/* ---------- v3: additional details, typography, overflow guard ---------- */
const cds=()=>D.customDetails;
const detailById=id=>cds().find(x=>x.id===id);
function syncDetails(root,list){
 const box=root.querySelector('[data-cdx]');if(!box)return;
 const ed=root.dataset.ed==='1',items=list.filter(x=>x.on),sig=items.map(x=>x.id).join('|');
 if(box.dataset.sig!==sig){
  box.textContent='';
  items.forEach(x=>{
   const row=document.createElement('div'),k=document.createElement('span'),v=document.createElement('span');
   row.className='cdi';row.dataset.cid=x.id;k.className='cdk';v.className='cdv';
   if(ed){k.className+=' ed';v.className+=' ed';k.dataset.cl=x.id;v.dataset.cv=x.id;k.dataset.ph='Label';v.dataset.ph='Value';
    k.contentEditable='true';v.contentEditable='true';k.spellcheck=false;v.spellcheck=false}
   row.append(k,v);box.append(row)});
  box.dataset.sig=sig}
 box.classList.toggle('two',items.length>=5);
 items.forEach((x,i)=>{const row=box.children[i],k=row.firstChild,v=row.lastChild;
  if(document.activeElement!==k&&k.textContent!==x.label)k.textContent=x.label;
  if(document.activeElement!==v&&v.textContent!==x.value)v.textContent=x.value;
  k.style.fontSize=x.ls?x.ls+'px':'';v.style.fontSize=x.vs?x.vs+'px':''});
}
function applyTypo(root,d){
 const fs=d.fs||{};
 $$('[data-f]',root).forEach(e=>{if(e.parentElement&&e.parentElement.classList.contains('fit'))return;const u=fs[e.dataset.f];if(u)e.style.fontSize=u+'px';else e.style.removeProperty('font-size')});
 $$('[data-d] .dtxt',root).forEach(t=>{const u=fs[t.parentElement.dataset.d];if(u)t.style.fontSize=u+'px';else t.style.removeProperty('font-size')});
}
/* auto-fit of titles; an explicit user size always wins over the automatic fit */
function fitCore(root){
 const cm=root.dataset.cm==='1',fs=cm&&root._fs,lv=cm?(+root.dataset.cdl||0):0;
 const rx=renderX(),tSc=window.CLDesignEngine&&rx?window.CLDesignEngine.getTitleScale(rx):1;
 $$('.fit',root).forEach(el=>{
  const[mx0,mn,mh]=el.dataset.fit.split(':').map(Number),fe=el.querySelector('[data-f]'),u=fs&&fe?fs[fe.dataset.f]:0;
  if(u){el.style.fontSize=u+'px';return}
  const mxBase=Math.round(mx0*tSc),mhBase=Math.round(mh*Math.max(1,tSc));
  const mx=Math.max(Math.min(mn,mxBase),Math.round(mxBase*(1-.07*lv)));let s=mx,g=45;el.style.fontSize=s+'px';
  while(s>Math.min(mn,mxBase)&&el.offsetHeight>mhBase&&g-->0){s-=2;el.style.fontSize=s+'px'}});
}
function fitAll(root){
 if(root&&root.classList&&root.classList.contains('clc-page')){if(window.CLCanvas&&window.CLCanvas.templates)window.CLCanvas.templates.fitAutoFields(root);return}
 const cm=root.dataset.cm==='1';
 if(cm)root.dataset.cdl='0';
 fitCore(root);
 const c=root.querySelector('[data-guard]');if(!c)return;
 const over=()=>c.scrollHeight>c.clientHeight+1;
 if(cm){let lv=0;while(over()&&lv<4){lv++;root.dataset.cdl=String(lv);fitCore(root)}}
 root._over=over();if(root===page)showOver(root._over);
}
function showOver(b){const w=$('ofWarn');if(w)w.hidden=!b}
function syncGuidesOverlay(){
 if(!page||page.classList.contains('clc-page'))return;
 const old=page.querySelector('.clx-guides');if(old)old.remove();
 const g=S.studio&&S.studio.guides;if(!g||(!g.margin&&!g.center&&!g.grid))return;
 const ov=document.createElement('div');ov.className='clx-guides no-export';ov.setAttribute('aria-hidden','true');
 if(g.grid){const gr=document.createElement('div');gr.className='clx-guide-grid';ov.append(gr)}
 if(g.margin){const m=document.createElement('div');m.className='clx-guide-margin';const rx=renderX(),ly=(rx&&rx.layout)||{};m.style.top=(ly.padTop||48)+'px';m.style.right=(ly.padRight||48)+'px';m.style.bottom=(ly.padBottom||48)+'px';m.style.left=(ly.padLeft||48)+'px';ov.append(m)}
 if(g.center){const cx=document.createElement('div');cx.className='clx-guide-cx';const cy=document.createElement('div');cy.className='clx-guide-cy';ov.append(cx,cy)}
 page.append(ov);
}
function refresh(){fill(page,D);if(!(page&&page.classList.contains('clc-page'))){const rx=renderX();if(window.CLDesignEngine&&rx)window.CLDesignEngine.applyToPage(page,rx);syncGuidesOverlay()}fitAll(page)}

/* ---------- main sheet ---------- */
let page=null,scale=1;
const sheet=$('sheet'),stage=$('stage');
function syncCoverSummary(){
 const cs=$('coverSummary');if(!cs)return;
 const modeTxt=isLab(S.mode)?'Lab report':'Assignment';
 const tplTxt=CV&&CV.enabled?'Free canvas':(TPL[S.tpl]?TPL[S.tpl].n:S.tpl);
 cs.textContent=[modeTxt+' cover using '+tplTxt,D.workTitle?('Title: '+D.workTitle):'',D.courseCode?('Course: '+D.courseCode):'',D.studentName?('Student: '+D.studentName):''].filter(Boolean).join('. ');
}
function mount(){
 if(CV&&CV.enabled&&window.CLCanvas&&window.CLCanvas.templates){
  sheet.textContent='';page=window.CLCanvas.templates.renderPage(CV,canvasCtx());sheet.append(page);showOver(false);fitAll(page);layout();syncCoverSummary();
  $('tName').textContent=(CV.sourceTpl==='blank'?'Blank A4':(TPL[CV.sourceTpl||S.tpl]?.n||'Canvas'))+' (Canvas)';
  if(studioHandle&&studioHandle.syncCanvasOverlay)studioHandle.syncCanvasOverlay();
  return;
 }
 sheet.textContent='';page=build(S.tpl,S.mode,true);sheet.append(page);showOver(false);fill(page,D);const rx=renderX();if(window.CLDesignEngine&&rx)window.CLDesignEngine.applyToPage(page,rx);syncGuidesOverlay();fitAll(page);layout();syncCoverSummary();
 $('tName').textContent=TPL[S.tpl].n;
}
function restyle(){if(CV&&CV.enabled){fill(page,D);fitAll(page);syncCoverSummary();return}const v=palVars(S.tpl,S.pal,S.font,S.acc);for(const k in v)page.style.setProperty(k,v[k]);const rx=renderX();if(window.CLDesignEngine&&rx)window.CLDesignEngine.applyToPage(page,rx);syncGuidesOverlay();fitAll(page);syncCoverSummary()}
function syncZoomBtns(){
 const zf=$('zFit'),zw=$('zFitW'),z1=$('z100');
 if(zf)zf.setAttribute('aria-pressed',String(S.zoom==='fit'));
 if(zw)zw.setAttribute('aria-pressed',String(S.zoom==='fit-w'));
 if(z1)z1.setAttribute('aria-pressed',String(S.zoom===1));
}
function applyFormCollapsed(){
 const appEl=$('app'),ft=$('formToggle');
 if(appEl)appEl.classList.toggle('is-form-collapsed',!!S.formCollapsed);
 if(ft){ft.setAttribute('aria-pressed',String(!!S.formCollapsed));ft.setAttribute('aria-label',S.formCollapsed?'Show form panel':'Hide form panel');ft.title=S.formCollapsed?'Show form panel':'Hide form panel'}
 requestAnimationFrame(layout);
}
function layout(){
 if(!page)return;const cs=getComputedStyle(stage),pad=parseFloat(cs.paddingLeft)||10;
 const aw=stage.clientWidth-pad*2,ah=stage.clientHeight-pad*2;if(aw<=0||ah<=0)return;
 let s=S.zoom==='fit'?Math.min(aw/794,ah/1123):S.zoom==='fit-w'?aw/794:S.zoom;
 s=Math.max(.2,Math.min(2,s));scale=s;
 sheet.style.width=794*s+'px';sheet.style.height=1123*s+'px';page.style.transform='scale('+s+')';
 $('zPct').textContent=Math.round(s*100)+'%';
 syncZoomBtns();
 requestAnimationFrame(()=>{const pan=stage.scrollWidth>stage.clientWidth+2||stage.scrollHeight>stage.clientHeight+2;stage.classList.toggle('is-pannable',pan)});
}
let lyRaf=0;new ResizeObserver(()=>{if(lyRaf)return;lyRaf=requestAnimationFrame(()=>{lyRaf=0;layout()})}).observe(stage);
function zoomBy(d){S.zoom=Math.round(Math.max(.25,Math.min(2,scale+d))*100)/100;layout();save()}
$('zIn').onclick=()=>zoomBy(.1);$('zOut').onclick=()=>zoomBy(-.1);$('zFit').onclick=()=>{S.zoom='fit';layout();save()};
if($('zFitW'))$('zFitW').onclick=()=>{S.zoom='fit-w';layout();save()};
if($('z100'))$('z100').onclick=()=>{S.zoom=1;layout();save()};
if($('formToggle'))$('formToggle').onclick=()=>{S.formCollapsed=!S.formCollapsed;applyFormCollapsed();save()};
/* Ctrl/Cmd + wheel zoom on preview stage */
stage.addEventListener('wheel',e=>{
 if(!e.ctrlKey&&!e.metaKey)return;
 e.preventDefault();
 const step=e.deltaY<0?.1:-.1;
 const r=stage.getBoundingClientRect(),ox=(stage.scrollLeft+e.clientX-r.left)/(scale||1),oy=(stage.scrollTop+e.clientY-r.top)/(scale||1);
 S.zoom=Math.round(Math.max(.25,Math.min(2,scale+step))*100)/100;
 layout();
 stage.scrollLeft=ox*scale-(e.clientX-r.left);
 stage.scrollTop=oy*scale-(e.clientY-r.top);
 save();
},{passive:false});
/* Drag to pan when zoomed in (outside editable text/controls) */
{let panning=false,sx=0,sy=0,sl=0,st=0;
 stage.addEventListener('pointerdown',e=>{
  if(e.button!==0||!stage.classList.contains('is-pannable'))return;
  if(e.target.closest('.ed,.date-hit,input,button,select,textarea,[contenteditable="true"]'))return;
  panning=true;sx=e.clientX;sy=e.clientY;sl=stage.scrollLeft;st=stage.scrollTop;
  stage.classList.add('is-panning');try{stage.setPointerCapture(e.pointerId)}catch{}
 });
 stage.addEventListener('pointermove',e=>{
  if(!panning)return;
  stage.scrollLeft=sl-(e.clientX-sx);stage.scrollTop=st-(e.clientY-sy);
 });
 const endPan=()=>{if(!panning)return;panning=false;stage.classList.remove('is-panning')};
 stage.addEventListener('pointerup',endPan);stage.addEventListener('pointercancel',endPan);stage.addEventListener('pointerleave',endPan);
}

/* ---------- direct editing on the cover ---------- */
function caretXY(el){const sel=getSelection();if(sel&&sel.rangeCount&&el.contains(sel.anchorNode)){const r=sel.getRangeAt(0).cloneRange();r.collapse(false);const b=r.getClientRects()[0];if(b&&(b.width||b.height))return[b.right,b.top+b.height/2]}const b=el.getBoundingClientRect();return[b.right,b.top+b.height/2]}
function endXY(el){const r=document.createRange();r.selectNodeContents(el);const rs=r.getClientRects();const b=rs.length?rs[rs.length-1]:el.getBoundingClientRect();return[b.right,b.top+b.height/2]}
let spT=0;
function sparkle(x,y,n=8){
 if(!S.fx||RM)return;const now=performance.now();if(now-spT<60)return;spT=now;
 const cs=getComputedStyle(document.documentElement),acc=cs.getPropertyValue('--acc').trim()||'#c6f19d',ink=cs.getPropertyValue('--ink').trim()||'#fff';
 const cols=[acc,acc,ink,'#f5b301'],fx=$('fx');
 for(let i=0;i<n;i++){const s=document.createElement('i');s.className='sp';const a=Math.random()*Math.PI*2,d=18+Math.random()*34;
  s.style.cssText=`left:${x}px;top:${y}px;--dx:${Math.cos(a)*d}px;--dy:${Math.sin(a)*d-10}px;--r:${(Math.random()*360-180)|0}deg;--c:${cols[i%cols.length]};width:${7+Math.random()*9}px;height:${7+Math.random()*9}px`;
  fx.append(s);setTimeout(()=>s.remove(),900)}
}
function pulse(f){const el=page&&page.querySelector(`[data-f="${f}"]`);if(!el)return;el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash');const[x,y]=endXY(el);if(x||y)sparkle(x,y,6)}
const bindInput=f=>document.querySelector(`[data-bind="${f}"]`);
sheet.addEventListener('input',e=>{
 if(page&&page.classList.contains('clc-page'))return;
 const t=e.target;
 if(t.matches('[data-f]')){if(!t.textContent.length)t.innerHTML='';const f=t.dataset.f;D[f]=t.textContent.replace(/\s+/g,' ');const b=bindInput(f);if(b)b.value=D[f];fill(page,D);fitAll(page);const[x,y]=caretXY(t);sparkle(x,y,7);if(window.CLAnalytics){window.CLAnalytics.markEditorStarted('preview');window.CLAnalytics.track('preview_element_edited',{template_id:S.tpl,cover_mode:S.mode},'preview_edit',8000)}save()}
 else if(t.matches('[data-l]')){LB[t.dataset.l]=t.textContent;const[x,y]=caretXY(t);sparkle(x,y,5);save()}
 else if(t.matches('.date-hit')){const f=t.dataset.dp;D[f]=t.value;const b=bindInput(f);if(b)b.value=t.value;fill(page,D);const w=t.closest('.dv'),[x,y]=endXY(w.querySelector('.dtxt'));sparkle(x,y,9);save()}
});
sheet.addEventListener('keydown',e=>{if(page&&page.classList.contains('clc-page'))return;if(e.target.matches('.ed')&&e.key==='Enter'){e.preventDefault();e.target.blur()}});
sheet.addEventListener('paste',e=>{if(page&&page.classList.contains('clc-page'))return;if(e.target.matches('.ed')){e.preventDefault();let t=(e.clipboardData||window.clipboardData).getData('text/plain').replace(/\s+/g,' ');const cap=e.target.matches('[data-cl],[data-cv]')?(e.target.dataset.cl?LBL_MAX:VAL_MAX):0;if(cap){const g=getSelection(),sl=g&&!g.isCollapsed?g.toString().length:0;t=t.slice(0,Math.max(0,cap-(e.target.textContent.length-sl)))}document.execCommand('insertText',false,t)}});
sheet.addEventListener('focusout',e=>{if(page&&page.classList.contains('clc-page'))return;const t=e.target;if(t.matches&&t.matches('[data-f]')){const v=t.textContent.trim();if(v!==t.textContent){t.textContent=v;D[t.dataset.f]=v;const b=bindInput(t.dataset.f);if(b)b.value=v;save()}}});
sheet.addEventListener('click',e=>{if(page&&page.classList.contains('clc-page'))return;const h=e.target.closest('.date-hit');if(h){try{h.showPicker&&h.showPicker()}catch{}}});

/* ---------- form wiring ---------- */
$$('[data-bind]').forEach(inp=>{
 inp.addEventListener('input',()=>{const f=inp.dataset.bind;D[f]=inp.value;fill(page,D);fitAll(page);if(inp.type!=='date')pulse(f);else{const w=page.querySelector(`[data-d="${f}"] .dtxt`);if(w){const[x,y]=endXY(w);sparkle(x,y,8)}}if(window.CLAnalytics){window.CLAnalytics.markEditorStarted(S.tab);window.CLAnalytics.track('field_edited',{editor_step:S.tab,cover_mode:S.mode},'field_edited',8000)}save()});
});
$('todayBtn').onclick=()=>{D.submissionDate=today();bindInput('submissionDate').value=D.submissionDate;fill(page,D);save();toast('Submission date set to today')};
const cc=bindInput('courseCode'),cn=bindInput('courseName');
cc.addEventListener('blur',()=>{const c=cc.value.trim().toUpperCase();if(c!==cc.value){cc.value=c;D.courseCode=c;fill(page,D)}if(c&&!cn.value.trim()&&mem[c]){cn.value=mem[c];D.courseName=mem[c];fill(page,D);fitAll(page);toast('Course name filled from your last use of '+c);save()}});
cn.addEventListener('blur',()=>{const c=cc.value.trim().toUpperCase(),n=cn.value.trim();if(c&&n){mem[c]=n;save()}});
function syncForm(){FIELDS.forEach(f=>{const b=bindInput(f);if(b)b.value=D[f]||''})}
function setMode(m,keep){
 S.mode=m;const lab=isLab(m),cu=isCust(m);
 $$('#typeSeg [data-type]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.type===(lab?'lab':'assignment')));
 $('customToggle').checked=cu;
 $$('.lab-only').forEach(e=>e.hidden=!lab);$$('.cust-only').forEach(e=>e.hidden=!cu);
 $('h_work').textContent=lab?'About your lab report':'About your assignment';
 $('l_workNo').textContent=lab?'Lab report number':'Assignment number';
 $('l_workTitle').innerHTML=(lab?'Experiment name':'Assignment topic')+' <span class="req">*</span>';
 bindInput('workTitle').placeholder=lab?'e.g. Verification of Ohm\'s law':'e.g. Binary search tree';
 if(CV&&CV.enabled)CV.mode=m;
 if(!keep){mount();dirtyThumbs();syncSteppers();save()}
}
const modeFor=(lab,cu)=>lab?(cu?'customlab':'lab'):(cu?'custom':'assignment');
$$('#typeSeg [data-type]').forEach(b=>b.onclick=()=>{const m=modeFor(b.dataset.type==='lab',isCust(S.mode));if(S.mode!==m)setMode(m)});
$('customToggle').onchange=e=>{const m=modeFor(isLab(S.mode),e.target.checked);if(S.mode!==m)setMode(m)};

/* tabs */
let lastFormTab='design';
function setTab(t,focus){
 const prev=S.tab;
 if(prev==='studio'&&t!=='studio'&&studioHandle&&studioHandle.onTabLeave)studioHandle.onTabLeave();
 if(t!=='studio')lastFormTab=t;
 S.tab=t;
 $$('.tab').forEach(b=>{const on=b.dataset.tab===t;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;if(on&&focus)b.focus()});
 const sb=$('studioBtn');if(sb){const on=t==='studio';sb.setAttribute('aria-pressed',String(on));sb.classList.toggle('is-active',on)}
 $$('.tp').forEach(p=>p.hidden=p.id!=='p-'+t&&!(t==='studio'&&p.id==='p-'+lastFormTab));
 if(t==='design'){renderThumbs();syncDesignSections()}
 if(t==='studio'){
  if(!studioHandle&&window.CLStudioLoader){
   ensureStudio().then(()=>{if(S.tab==='studio'&&studioHandle&&studioHandle.onTabEnter)studioHandle.onTabEnter()});
  }else if(studioHandle&&studioHandle.onTabEnter){
   studioHandle.onTabEnter();
  }
 }
 if(window.CLAnalytics){if(prev&&prev!==t&&TABS.indexOf(t)>TABS.indexOf(prev))window.CLAnalytics.markStepCompleted(prev,S.mode);window.CLAnalytics.markStepViewed(t);if(t==='studio'&&prev!=='studio')window.CLAnalytics.track('studio_opened',{editor_step:'studio',cover_mode:S.mode},'studio_opened',15000)}
 save();
}
const studioNavBtn=$('studioBtn');
if(studioNavBtn)studioNavBtn.onclick=()=>{
 if(S.tab==='studio'){setTab(lastFormTab||'design')}
 else{if(document.body.dataset.view==='preview'&&typeof setView==='function')setView('edit');if(typeof setPeek==='function'&&peekOpen())setPeek(false);setTab('studio')}
};
$$('.tab').forEach((b,i,all)=>{b.onclick=()=>setTab(b.dataset.tab);b.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const n=all[(i+(e.key==='ArrowRight'?1:all.length-1))%all.length];setTab(n.dataset.tab,true)}else if(e.key==='Home'){e.preventDefault();setTab(all[0].dataset.tab,true)}else if(e.key==='End'){e.preventDefault();setTab(all[all.length-1].dataset.tab,true)}}});

/* step buttons: Next / Back at the bottom of every step */
$$('[data-goto]').forEach(b=>b.onclick=()=>{setTab(b.dataset.goto);const f=document.querySelector('.form');if(f&&innerWidth<900)f.scrollIntoView({block:'start',behavior:RM?'auto':'smooth'})});
/* a small dot on a step whose required field is still empty */
const REQ_TAB={workTitle:'course',studentName:'student',studentId:'student'};
function updateBadges(){
 const todo=new Set();Object.keys(REQ_TAB).forEach(f=>{if(!String(D[f]||'').trim())todo.add(REQ_TAB[f])});
 $$('.tab').forEach(b=>{const t=todo.has(b.dataset.tab);b.classList.toggle('todo',t);if(t)b.title='A required field on this step is empty';else b.removeAttribute('title')});
}

/* ---------- design step: favourites, templates, hover zoom, colours, fonts, collapsibles ---------- */
const STAR_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
const CHECK_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
const tplsEl=$('tpls'),favTplsEl=$('favTpls'),favSecEl=$('dSecFavs'),favHintEl=$('favHint'),favCountEl=$('favCount'),tplMoreBtn=$('tplShowAll');
const TPL_INITIAL=6;
const studioTplContainers=new Set();
const isFav=id=>Array.isArray(S.favorites)&&S.favorites.includes(id);

/* Task 7: desktop-only hover/focus enlarged live preview (360px wide, user's own D data & colours) */
const CAN_HOVER=matchMedia('(hover: hover) and (pointer: fine)');
let zoomPop=null,zoomFrame=null,zoomTitle=null,zoomTag=null,zoomTimer=0,zoomAnchor=null;
const zoomCache=new Map();
const zoomSig=id=>[id,S.mode,S.pal,S.font,S.acc||'',S.showLogo?1:0,S.dateFmt,S.universityId||'',S.logoType||'',S.logo?S.logo.length+':'+S.logo.slice(-16):'n',JSON.stringify(D),window.CLDesignConfig&&X?window.CLDesignConfig.signature(X):''].join('|');
function ensureZoomPop(){
 if(zoomPop)return zoomPop;
 zoomPop=document.createElement('div');zoomPop.className='tpl-zoom-pop';zoomPop.hidden=true;zoomPop.setAttribute('aria-hidden','true');
 const hd=document.createElement('div');hd.className='tpl-zoom-head';zoomTitle=document.createElement('b');zoomTag=document.createElement('span');hd.append(zoomTitle,zoomTag);
 zoomFrame=document.createElement('div');zoomFrame.className='tpl-zoom-frame';
 zoomPop.append(hd,zoomFrame);document.body.append(zoomPop);return zoomPop;
}
function hideZoomPop(){clearTimeout(zoomTimer);zoomTimer=0;zoomAnchor=null;if(zoomPop){zoomPop.classList.remove('is-open');zoomPop.hidden=true}}
function positionZoomPop(anchor){
 if(!zoomPop||!anchor)return;
 const r=anchor.getBoundingClientRect(),pw=360,ph=Math.round((pw-16)*(1123/794))+44,gap=12;
 let left=r.right+gap;
 if(left+pw>innerWidth-10)left=r.left-pw-gap;
 if(left<10)left=Math.max(10,Math.min(innerWidth-pw-10,r.left+(r.width-pw)/2));
 let top=r.top+Math.min(0,r.height-ph)/2;
 top=Math.max(10,Math.min(innerHeight-ph-10,top));
 zoomPop.style.left=Math.round(left)+'px';
 zoomPop.style.top=Math.round(top)+'px';
 zoomFrame.style.setProperty('--zs',String((pw-16)/794));
}
function showZoomPop(id,anchor){
 if(!CAN_HOVER.matches||!TPL[id]||!anchor)return;
 ensureZoomPop();zoomAnchor=anchor;
 const key=zoomSig(id);
 let p=zoomCache.get(key);
 if(!p){
  if(zoomCache.size>24)zoomCache.clear();
  p=build(id,S.mode,false);fill(p,D);if(window.CLDesignEngine&&X)window.CLDesignEngine.applyToPage(p,X,{isThumb:true});fitAll(p);
  zoomCache.set(key,p);
 }
 zoomTitle.textContent=TPL[id].n;zoomTag.textContent=TPL[id].tg;
 zoomFrame.textContent='';zoomFrame.append(p);
 zoomPop.hidden=false;positionZoomPop(anchor);
 requestAnimationFrame(()=>{if(zoomAnchor===anchor&&zoomPop){zoomPop.classList.add('is-open');fitAll(p)}});
}
function scheduleZoomPop(id,anchor){
 if(!CAN_HOVER.matches)return;
 clearTimeout(zoomTimer);
 zoomTimer=setTimeout(()=>showZoomPop(id,anchor),300);
}
addEventListener('scroll',hideZoomPop,{passive:true,capture:true});
addEventListener('keydown',e=>{if(e.key==='Escape')hideZoomPop()});
addEventListener('resize',hideZoomPop);

function makeTplCard(id,inFav){
 const t=TPL[id];
 const wrap=document.createElement('div');wrap.className='tpl-card';wrap.dataset.tpl=id;
 const b=document.createElement('button');b.type='button';b.className='tpl';b.dataset.tpl=id;b.setAttribute('role','radio');
 b.setAttribute('aria-checked',String(S.tpl===id));
 b.innerHTML=`<span class="thumb"></span><span><b>${t.n}</b><span class="tg">${t.tg}</span></span><span class="ck">${CHECK_SVG}</span>`;
 b.onclick=()=>{hideZoomPop();pickTpl(id)};
 const star=document.createElement('button');star.type='button';star.className='tpl-star';star.dataset.fav=id;
 const on=isFav(id);
 star.setAttribute('aria-pressed',String(on));
 star.setAttribute('aria-label',(on?'Remove ':'Add ')+t.n+(on?' from':' to')+' favourites');
 star.title=on?'Remove from favourites':'Add to favourites';
 star.innerHTML=STAR_SVG;
 star.onclick=e=>{e.stopPropagation();hideZoomPop();toggleFavorite(id)};
 wrap.append(b,star);
 if(!inFav)b.setAttribute('data-tpl-main','1');
 wrap.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'||e.pointerType==='pen')scheduleZoomPop(id,wrap)});
 wrap.addEventListener('pointerleave',hideZoomPop);
 b.addEventListener('focus',()=>{if(CAN_HOVER.matches)scheduleZoomPop(id,wrap)});
 b.addEventListener('blur',hideZoomPop);
 return wrap;
}
function syncTplStarsAndChecks(){
 $$('.tpl[data-tpl]').forEach(b=>b.setAttribute('aria-checked',String(b.dataset.tpl===S.tpl)));
 $$('.tpl-star[data-fav]').forEach(st=>{
  const id=st.dataset.fav,on=isFav(id),n=TPL[id]?TPL[id].n:id;
  st.setAttribute('aria-pressed',String(on));
  st.setAttribute('aria-label',(on?'Remove ':'Add ')+n+(on?' from':' to')+' favourites');
  st.title=on?'Remove from favourites':'Add to favourites';
 });
}
function paintThumbNow(cardEl,sig){
 const th=cardEl.querySelector('.thumb');if(!th)return;
 const id=cardEl.dataset.tpl;let p=th.firstChild;
 if(p&&cardEl.dataset.ms===S.mode){
  const v=palVars(id,S.pal,S.font,S.acc);for(const k in v)p.style.setProperty(k,v[k]);
 }else{
  th.textContent='';p=build(id,S.mode,false);th.append(p);cardEl.dataset.ms=S.mode;
 }
 fill(p,SAMPLE_D);if(window.CLDesignEngine&&X)window.CLDesignEngine.applyToPage(p,X,{isThumb:true});fitAll(p);
 th.classList.remove('pend');cardEl.dataset.sig=sig;
 const w=th.clientWidth;if(w)th.style.setProperty('--ts',String(w/794));
}
function renderFavSection(){
 if(!favTplsEl||!favSecEl)return;
 const favs=(S.favorites||[]).filter(id=>!!TPL[id]);
 favTplsEl.textContent='';
 if(!favs.length){favSecEl.hidden=true;if(favHintEl)favHintEl.hidden=false;return}
 favSecEl.hidden=false;if(favHintEl)favHintEl.hidden=true;
 if(favCountEl)favCountEl.textContent=String(favs.length);
 const sig=thumbSig();
 favs.forEach(id=>{const card=makeTplCard(id,true);favTplsEl.append(card);requestAnimationFrame(()=>paintThumbNow(card,sig))});
}
function renderStudioTemplates(container){
 if(!container)return;
 studioTplContainers.add(container);
 container.textContent='';
 const withEditBtn=(card,id)=>{const eb=document.createElement('button');eb.type='button';eb.className='btn btn--sm tpl-edit-cv';eb.textContent='Edit on canvas';eb.setAttribute('aria-label','Edit '+(TPL[id]?TPL[id].n:id)+' on canvas');eb.onclick=e=>{e.stopPropagation();ensureStudio().then(()=>{if(studioHandle&&studioHandle.convertTemplate)studioHandle.convertTemplate(id)})};card.append(eb);return card};
 const favs=(S.favorites||[]).filter(id=>!!TPL[id]);
 const sig=thumbSig();
 const favWrap=document.createElement('div');favWrap.className='st-fav-sec';
 const favH=document.createElement('div');favH.className='clx-subhead';favH.textContent='Favourites';
 favWrap.append(favH);
 if(favs.length){
  const fg=document.createElement('div');fg.className='tpls';fg.setAttribute('role','radiogroup');fg.setAttribute('aria-label','Favourite templates');
  favs.forEach(id=>{const c=withEditBtn(makeTplCard(id,true),id);fg.append(c);requestAnimationFrame(()=>paintThumbNow(c,sig))});
  favWrap.append(fg);
 }else{
  const h=document.createElement('p');h.className='fav-hint';h.textContent='Click the star on any template to pin it here.';
  favWrap.append(h);
 }
 container.append(favWrap);
 const allH=document.createElement('div');allH.className='clx-subhead';allH.textContent='All templates ('+Object.keys(TPL).length+')';
 const ag=document.createElement('div');ag.className='tpls';ag.setAttribute('role','radiogroup');ag.setAttribute('aria-label','All templates');
 Object.keys(TPL).forEach(id=>{const c=withEditBtn(makeTplCard(id,false),id);ag.append(c);requestAnimationFrame(()=>paintThumbNow(c,sig))});
 container.append(allH,ag);
}
function refreshStudioTplContainers(){
 studioTplContainers.forEach(c=>{if(c.isConnected)renderStudioTemplates(c);else studioTplContainers.delete(c)});
}
function toggleFavorite(id){
 if(!TPL[id])return;
 const arr=Array.isArray(S.favorites)?S.favorites.slice():[];
 const idx=arr.indexOf(id);
 if(idx>=0){arr.splice(idx,1);toast(TPL[id].n+' removed from favourites')}
 else{arr.push(id);toast(TPL[id].n+' added to favourites')}
 S.favorites=arr;
 renderFavSection();refreshStudioTplContainers();syncTplStarsAndChecks();save();
}
function applyTplLimit(){
 const cards=$$('.tpl-card',tplsEl);
 const total=cards.length,showAll=!!S.tplShowAll;
 cards.forEach((c,i)=>{c.hidden=!showAll&&i>=TPL_INITIAL});
 if(tplMoreBtn){
  tplMoreBtn.hidden=total<=TPL_INITIAL;
  tplMoreBtn.setAttribute('aria-expanded',String(showAll));
  tplMoreBtn.textContent=showAll?'Show fewer templates':'Show all '+total+' layouts';
 }
 if($('tplCount'))$('tplCount').textContent=String(total);
 if(S.tab==='design')pumpThumbs();
}
if(tplMoreBtn)tplMoreBtn.onclick=()=>{S.tplShowAll=!S.tplShowAll;applyTplLimit();save()};

Object.keys(TPL).forEach(id=>tplsEl.append(makeTplCard(id,false)));
applyTplLimit();

/* Task 9: collapsible Design step sections with remembered open/closed state */
function syncDesignSections(){
 const ds=S.designSections||{favs:true,tpls:true,colors:true,fonts:true};
 $$('#p-design .d-sec[data-dsec]').forEach(sec=>{
  const k=sec.dataset.dsec,open=ds[k]!==false;
  sec.classList.toggle('is-closed',!open);
  const hd=sec.querySelector('.d-sec-hd');if(hd)hd.setAttribute('aria-expanded',String(open));
 });
}
$$('#p-design .d-sec-hd').forEach(hd=>{
 hd.onclick=()=>{
  const sec=hd.closest('.d-sec'),k=sec&&sec.dataset.dsec;if(!k)return;
  if(!S.designSections)S.designSections={favs:true,tpls:true,colors:true,fonts:true};
  S.designSections[k]=sec.classList.contains('is-closed');
  syncDesignSections();if(S.designSections[k]&&(k==='tpls'||k==='favs'))setTimeout(()=>sizeThumbs(),220);
  save();
 };
});

function pickTpl(id){if(!TPL[id])return;S.tpl=id;mount();markStyle();syncTplStarsAndChecks();save();if(window.CLAnalytics){window.CLAnalytics.markCustomized();window.CLAnalytics.track('template_selected',{template_id:id,cover_mode:S.mode})}const m=[];if(S.pal==='auto')m.push(PAL[TPL[id].pal].n+' colours');if(S.font==='auto')m.push(FONTS[TPL[id].font].n.toLowerCase());toast(TPL[id].n+' layout'+(m.length?' · '+m.join(', '):''))}
$('tPrev').onclick=()=>stepTpl(-1);$('tNext').onclick=()=>stepTpl(1);
function stepTpl(d){const ids=Object.keys(TPL);pickTpl(ids[(ids.indexOf(S.tpl)+d+ids.length)%ids.length])}
/* thumbnails (perf): only tiles that are on screen are drawn, a few milliseconds per frame, so opening the Design step
   and scrolling it never blocks the page. Changing colour/font/logo restyles the drawn covers in place instead of rebuilding them. */
const SAMPLE_D={...SAMPLE,customDetails:[{id:'s1',label:'Faculty',value:'Science and Engineering',on:true},{id:'s2',label:'Academic year',value:'2026-27',on:true},{id:'s3',label:'Supervisor',value:'Dr. A. Rahman',on:true}],fs:{}};
const thumbSig=()=>[S.mode,S.pal,S.font,S.acc||'',S.showLogo?1:0,S.dateFmt,S.universityId||'',S.logoType||'',S.logo?S.logo.length+':'+S.logo.slice(-24):'n',window.CLDesignConfig&&X?window.CLDesignConfig.signature(X):''].join('|');
const seen=new Set();let pumpRaf=0,pumpDeb=0;
function paintThumb(card,sig){paintThumbNow(card,sig)}
function pumpThumbs(){
 if(pumpRaf||S.tab!=='design')return;
 pumpRaf=requestAnimationFrame(()=>{pumpRaf=0;
  if(S.tab!=='design')return;
  const sig=thumbSig(),list=[...seen].filter(b=>!b.hidden&&b.dataset.sig!==sig).sort((a,b)=>(b.dataset.tpl===S.tpl)-(a.dataset.tpl===S.tpl));
  if(!list.length)return;
  sizeThumbs();const t0=performance.now();
  for(const b of list){paintThumb(b,sig);if(performance.now()-t0>6)break}   /* 6 ms budget per frame */
  pumpThumbs()});
}
function renderThumbs(){renderFavSection();pumpThumbs()}
/* colour pickers fire many events a second: wait for a short pause */
function dirtyThumbs(slow){zoomCache.clear();if(S.tab==='studio'){refreshStudioTplContainers();return}if(S.tab!=='design')return;if(!slow){renderFavSection();pumpThumbs();return}clearTimeout(pumpDeb);pumpDeb=setTimeout(()=>{renderFavSection();pumpThumbs()},140)}
function sizeThumbs(){$$('.thumb',tplsEl).forEach(th=>{const w=th.clientWidth;if(w)th.style.setProperty('--ts',w/794)});if(favTplsEl)$$('.thumb',favTplsEl).forEach(th=>{const w=th.clientWidth;if(w)th.style.setProperty('--ts',w/794)})}
if('IntersectionObserver' in window){
 const io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target));pumpThumbs()},{rootMargin:'240px 0px'});
 $$('.tpl-card',tplsEl).forEach(b=>{b.querySelector('.thumb').classList.add('pend');io.observe(b)});
}else $$('.tpl-card',tplsEl).forEach(b=>{b.querySelector('.thumb').classList.add('pend');seen.add(b)});
let thRaf=0;new ResizeObserver(()=>{if(thRaf)return;thRaf=requestAnimationFrame(()=>{thRaf=0;if(S.tab==='design')sizeThumbs()})}).observe(tplsEl);

const palsEl=$('pals');
[['auto','Auto',null],...Object.entries(PAL).map(([id,p])=>[id,p.n,p])].forEach(([id,n,p])=>{
 const b=document.createElement('button');b.type='button';b.className='pal';b.dataset.pal=id;b.setAttribute('role','radio');
 const dot=document.createElement('span');dot.className='dot';
 if(p){dot.style.background=p.bg;dot.style.setProperty('--da',p.acc)}else{dot.style.background='conic-gradient(#43d9e8,#c6f19d,#f4a3b8,#43d9e8)'}
 const lb=document.createElement('span');lb.textContent=p?p.n:'Auto';
 b.append(dot,lb);b.title=id==='auto'?'Best colours for the layout':PAL[id].n;
 b.onclick=()=>{S.pal=id;restyle();markStyle();dirtyThumbs();if(window.CLAnalytics){window.CLAnalytics.markCustomized();window.CLAnalytics.track('theme_selected',{palette_id:id,template_id:S.tpl})}save()};palsEl.append(b);
});
$('accPick').oninput=e=>{S.acc=e.target.value;restyle();dirtyThumbs(true);if(window.CLAnalytics){window.CLAnalytics.markCustomized();window.CLAnalytics.track('color_changed',{template_id:S.tpl},'color_changed',4000)}save()};
$('accReset').onclick=()=>{S.acc=null;restyle();markStyle();dirtyThumbs();save()};
const fontsEl=$('fonts');
[['auto',{n:'Auto',d:'Best for the layout',h:SANS,sample:'Aa'}],...Object.entries(FONTS)].forEach(([id,f])=>{
 const b=document.createElement('button');b.type='button';b.className='fnt';b.dataset.font=id;b.setAttribute('role','radio');
 const ff=id==='auto'?'inherit':f.h.replace(/"/g,"'");
 b.innerHTML=`<span class="aa" style="font-family:${ff}">${f.sample||'Aa'}</span><span><b class="fnt-name" style="font-family:${ff}">${f.n}</b><small>${f.d}</small></span>`;
 b.onclick=()=>{S.font=id;restyle();markStyle();dirtyThumbs();if(window.CLAnalytics){window.CLAnalytics.markCustomized();window.CLAnalytics.track('font_changed',{font_id:id,template_id:S.tpl})}save()};fontsEl.append(b);
});
function markStyle(){
 syncTplStarsAndChecks();
 $$('.pal',palsEl).forEach(b=>b.setAttribute('aria-checked',b.dataset.pal===S.pal));
 $$('.fnt',fontsEl).forEach(b=>b.setAttribute('aria-checked',b.dataset.font===S.font));
 const p=PAL[S.pal==='auto'?TPL[S.tpl].pal:S.pal];$('accPick').value=S.acc||p.acc;
 {const ls=logoSrcForState(),lp=$('logoPrev');if(ls){if(lp.getAttribute('src')!==ls)lp.src=ls;lp.hidden=false;lp.parentElement&&lp.parentElement.classList.remove('is-empty')}else{lp.removeAttribute('src');lp.hidden=true;lp.parentElement&&lp.parentElement.classList.add('is-empty')}}
 $('showLogo').checked=S.showLogo&&!!logoSrcForState();$('dateFmt').value=S.dateFmt;
 const eq=$('exportQual');if(eq)eq.value=String(S.exportScale===4?4:(S.exportScale===3?3:2));
}
$('logoUpload').onchange=e=>{
 const f=e.target.files&&e.target.files[0];if(!f)return;if(f.size>3*1024*1024){toast('Choose a logo under 3 MB');e.target.value='';return}
 const r=new FileReader();r.onerror=()=>toast('Could not read that image');
 r.onload=()=>{const url=String(r.result);
  if(f.type==='image/svg+xml'){setLogo(url);return}
  const im=new Image();im.onload=()=>{const k=Math.min(1,700/im.width,300/im.height),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);setLogo(c.toDataURL('image/png'))};im.onerror=()=>toast('That file is not a usable image');im.src=url};
 r.readAsDataURL(f);e.target.value='';
};
let logoFetchSeq=0;
function recordRecentUni(id){if(!id||id==='none'||id==='custom')return;S.recentUnis=[id,...(Array.isArray(S.recentUnis)?S.recentUnis:[]).filter(x=>x!==id)].slice(0,3);if(window.CLUniversity&&window.CLUniversity.syncRecent)window.CLUniversity.syncRecent(S.recentUnis)}
function setLogo(u,meta){logoFetchSeq++;S.logo=u;S.showLogo=true;if(meta&&meta.universityId){S.universityId=meta.universityId;S.logoType=meta.logoType||'preset'}else{S.universityId='custom';S.logoType='custom'}fill(page,D);markStyle();dirtyThumbs();if(window.CLUniversity)window.CLUniversity.syncSelected(S.universityId,S.logoType);save();toast(meta&&meta.toast?meta.toast:'Logo updated');if(S.logoType==='custom'&&window.CLAnalytics)window.CLAnalytics.track('custom_logo_uploaded',{logo_type:'custom'})}
$('logoDefault').onclick=()=>{logoFetchSeq++;const wasCustom=S.logoType==='custom';S.logo=null;S.universityId='metropolitan-university';S.logoType='preset';S.showLogo=true;recordRecentUni('metropolitan-university');fill(page,D);markStyle();dirtyThumbs();if(window.CLUniversity)window.CLUniversity.syncSelected(S.universityId,S.logoType);save();toast('Default university logo restored');if(wasCustom&&window.CLAnalytics)window.CLAnalytics.track('custom_logo_removed',{university_id:'metropolitan-university',logo_type:'preset'})};
const logoNoneBtn=$('logoNone');if(logoNoneBtn)logoNoneBtn.onclick=()=>{logoFetchSeq++;const wasCustom=S.logoType==='custom';S.logo=null;S.universityId='none';S.logoType='none';S.showLogo=false;fill(page,D);markStyle();dirtyThumbs();if(window.CLUniversity)window.CLUniversity.syncSelected('none','none');save();toast('Logo removed from cover');if(wasCustom&&window.CLAnalytics)window.CLAnalytics.track('custom_logo_removed',{logo_type:'none'})};
$('showLogo').onchange=e=>{
 if(!e.target.checked){logoFetchSeq++;S.showLogo=false;fill(page,D);markStyle();dirtyThumbs();if(window.CLUniversity)window.CLUniversity.syncSelected(S.universityId,S.logoType);save();return}
 if(logoSrcForState()){S.showLogo=true;fill(page,D);markStyle();dirtyThumbs();if(window.CLUniversity)window.CLUniversity.syncSelected(S.universityId,S.logoType);save();return}
 const u=window.CLUniversity&&window.CLUniversity.findById?window.CLUniversity.findById(S.universityId):null;
 if(u&&u.verified&&u.logo&&window.CLUniversity.fetchAsDataUri){
  const tok=++logoFetchSeq;
  window.CLUniversity.fetchAsDataUri(u.logo).then(uri=>{
   if(tok!==logoFetchSeq)return;
   S.logo=uri;S.logoType='preset';S.showLogo=true;
   fill(page,D);markStyle();dirtyThumbs();window.CLUniversity.syncSelected(S.universityId,S.logoType);save();
  }).catch(()=>{
   if(tok!==logoFetchSeq)return;
   S.showLogo=false;e.target.checked=false;fill(page,D);markStyle();
   toast('Could not load '+u.shortName+' logo. Upload a custom logo.');
  });
  return;
 }
 S.showLogo=false;e.target.checked=false;fill(page,D);markStyle();
 toast('No logo for this university. Upload a custom logo.');
};
$('dateFmt').onchange=e=>{S.dateFmt=e.target.value;fill(page,D);dirtyThumbs();save()};
const eqSel=$('exportQual');if(eqSel)eqSel.onchange=e=>{S.exportScale=e.target.value==='4'?4:(e.target.value==='3'?3:2);save()};

/* ---------- presets, clear, reset ---------- */
const PRE=['courseName','courseCode','teacherName','teacherDesignation','teacherDept','studentBatch','studentSection','semester','studentDept','universityLine','locationLine'];
function renderPresets(){const s=$('presetSelect');s.textContent='';const o=document.createElement('option');o.value='';o.textContent='Choose a saved course';s.append(o);presets.forEach((p,i)=>{const x=document.createElement('option');x.value=i;x.textContent=p.name;s.append(x)})}
$('savePreset').onclick=()=>{if(!D.courseName.trim()){toast('Enter a course name first');bindInput('courseName').focus();return}const p={name:D.courseName+(D.courseCode?' · '+D.courseCode:'')};PRE.forEach(k=>p[k]=D[k]);if(S.logoType!=='custom'){p.universityId=S.universityId;p.logoType=S.logoType}const i=presets.findIndex(x=>x.name===p.name);if(i>=0)presets[i]=p;else presets.push(p);renderPresets();$('presetSelect').value=String(i>=0?i:presets.length-1);if(window.CLAnalytics)window.CLAnalytics.track('course_saved',{university_id:S.universityId},'course_saved',3000);save();toast('Course saved')};
$('loadPreset').onclick=()=>{
 const v=$('presetSelect').value;if(v===''){toast('Choose a saved course first');return}
 const p=presets[+v];PRE.forEach(k=>{if(k in p&&typeof p[k]==='string')D[k]=k==='locationLine'?clean(p[k],60):p[k]});
 syncForm();fill(page,D);fitAll(page);
 if(p.universityId&&p.logoType!=='custom'){
  if(p.logoType==='none'||p.universityId==='none'){
   logoFetchSeq++;S.universityId=p.universityId==='none'?'none':p.universityId;S.logoType='none';S.logo=null;S.showLogo=false;
   fill(page,D);markStyle();dirtyThumbs();if(window.CLUniversity)window.CLUniversity.syncSelected(S.universityId,'none');
  }else if(window.CLUniversity&&window.CLUniversity.pickById){
   window.CLUniversity.pickById(p.universityId,false);
  }
 }
 if(window.CLAnalytics)window.CLAnalytics.track('course_loaded',{university_id:S.universityId},'course_loaded',3000);save();toast('Course loaded')};
$('deletePreset').onclick=()=>{const v=$('presetSelect').value;if(v===''){toast('Choose a saved course first');return}presets.splice(+v,1);renderPresets();save();toast('Saved course deleted')};
$('clearForm').onclick=()=>{const old=D;D={...DEF,universityLine:old.universityLine,locationLine:old.locationLine,studentDept:old.studentDept,customDetails:isCust(S.mode)?[]:old.customDetails,fs:{...old.fs}};syncForm();renderCards();fill(page,D);fitAll(page);save();toast('Fields cleared',{label:'Undo',fn:()=>{D=old;syncForm();renderCards();syncSteppers();fill(page,D);fitAll(page);save()}})};
$('resetAll').onclick=()=>{if(!confirm('Reset every field, preset and setting saved in this browser?'))return;try{localStorage.removeItem(KEY);localStorage.removeItem(KEY+'.bak')}catch{}if(window.CLDesignConfig&&window.CLDesignConfig.clearAllAssets)window.CLDesignConfig.clearAllAssets().then(()=>location.reload());else location.reload()};

/* ---------- v3: additional-details manager (custom modes) ---------- */
const mk=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e};
const svgI=d=>{const NS='http://www.w3.org/2000/svg',s=document.createElementNS(NS,'svg'),p=document.createElementNS(NS,'path');
 [['viewBox','0 0 24 24'],['fill','none'],['stroke','currentColor'],['stroke-width','2'],['stroke-linecap','round'],['stroke-linejoin','round'],['aria-hidden','true']].forEach(([k,v])=>s.setAttribute(k,v));p.setAttribute('d',d);s.append(p);return s};
const ICO={up:'M6 15l6-6 6 6',down:'M6 9l6 6 6-6',trash:'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',plus:'M12 5v14M5 12h14'};
function ibtn(label,path,fn,act){const b=mk('button','btn btn--icon');b.type='button';b.setAttribute('aria-label',label);b.title=label;if(act)b.dataset.act=act;b.append(svgI(path));b.onclick=fn;return b}
function effStd(f,kind){
 let n=kind==='d'?page.querySelector(`[data-d="${f}"] .dtxt`):page.querySelector(`[data-f="${f}"]`);
 if(!n)return 0;if(n.parentElement&&n.parentElement.classList.contains('fit'))n=n.parentElement;
 return parseFloat(getComputedStyle(n).fontSize)||0}
function effCd(id,cls){const n=page.querySelector(`[data-cid="${id}"] .${cls}`);return n?parseFloat(getComputedStyle(n).fontSize)||0:0}
/* compact  - [value] +  stepper with reset; explicit sizes only when the user changes them */
function stepper(name,o){
 const w=mk('div','stp'),nm=mk('span','nm',name),inp=document.createElement('input');
 const dec=mk('button','btn','\u2212'),inc=mk('button','btn','+'),rs=mk('button','btn rs','Reset');
 dec.type=inc.type=rs.type='button';dec.setAttribute('aria-label','Decrease '+name+' size');inc.setAttribute('aria-label','Increase '+name+' size');rs.setAttribute('aria-label','Reset '+name+' size to default');
 inp.type='number';inp.inputMode='numeric';inp.min=o.min;inp.max=o.max;inp.step=1;inp.setAttribute('aria-label',name+' size in pixels');
 const clamp=v=>Math.max(o.min,Math.min(o.max,Math.round(v)));
 const show=()=>{const v=o.get();inp.value=v?v:'';inp.placeholder=v?'':'auto';w.classList.toggle('is-set',!!v);rs.disabled=!v};
 const base=()=>o.get()||Math.round(o.eff())||16;
 dec.onclick=()=>{o.set(clamp(base()-1));show()};inc.onclick=()=>{o.set(clamp(base()+1));show()};
 inp.onchange=()=>{const v=parseInt(inp.value,10);o.set(v>0?clamp(v):null);show()};
 rs.onclick=()=>{o.set(null);show()};
 w.sync=show;show();w.append(nm,dec,inp,inc,rs);return w}
const syncSteppers=()=>$$('.stp').forEach(s=>s.sync&&s.sync());
function buildSizePanel(){
 const body=$('tszBody');body.textContent='';
 FS_GROUPS.forEach(([g,list])=>{body.append(mk('div','tsz-grp',g));
  list.forEach(([id,name])=>{const m=FS_META[id];
   const s=stepper(name,{get:()=>D.fs[id]||0,set:v=>{if(v)D.fs[id]=v;else delete D.fs[id];refresh();save()},eff:()=>effStd(id,m.kind),min:FS_MIN,max:m.max});
   if(m.lab)s.classList.add('lab-only');body.append(s)})});
}
function field(label,id,value,max,ph,onInput,list){
 const f=mk('div','fld'),l=mk('label',null,label),i=document.createElement('input');
 l.htmlFor=id;i.id=id;i.type='text';i.value=value;i.maxLength=max;i.placeholder=ph;i.autocomplete='off';if(list)i.setAttribute('list',list);
 i.addEventListener('input',()=>onInput(i.value));f.append(l,i);return f}
function cardEl(it,i,n){
 const c=mk('div','cdcard'),name=it.label||('detail '+(i+1));c.dataset.id=it.id;c.dataset.on=String(it.on);
 const g=mk('div','grid2');
 g.append(field('Label','cl-'+it.id,it.label,LBL_MAX,'e.g. Faculty',v=>{it.label=clean(v,LBL_MAX);refresh();save()},'cdLabels'),
          field('Value','cv-'+it.id,it.value,VAL_MAX,'e.g. Science and Engineering',v=>{it.value=clean(v,VAL_MAX);refresh();save()}));
 const bar=mk('div','cd-bar');
 const up=ibtn('Move '+name+' up',ICO.up,()=>moveDetail(it.id,-1),'up'),dn=ibtn('Move '+name+' down',ICO.down,()=>moveDetail(it.id,1),'down');
 up.disabled=i===0;dn.disabled=i===n-1;
 const tg=mk('label','tgl-sm'),cb=document.createElement('input');cb.type='checkbox';cb.checked=it.on;cb.setAttribute('aria-label','Show '+name+' on the cover');
 cb.onchange=()=>{it.on=cb.checked;c.dataset.on=String(it.on);refresh();save()};tg.append(cb,document.createTextNode('Show'));
 const sz=mk('button','btn','Size');sz.type='button';sz.setAttribute('aria-expanded','false');sz.setAttribute('aria-label','Text size for '+name);
 const rm=ibtn('Remove '+name,ICO.trash,()=>removeDetail(it.id),'rm');
 bar.append(up,dn,tg,sz,mk('span','sp1'),rm);
 const szp=mk('div','cd-sz');szp.hidden=true;
 szp.append(stepper('Label size',{get:()=>it.ls||0,set:v=>{if(v)it.ls=v;else delete it.ls;refresh();save()},eff:()=>effCd(it.id,'cdk'),min:FS_MIN,max:48}),
            stepper('Value size',{get:()=>it.vs||0,set:v=>{if(v)it.vs=v;else delete it.vs;refresh();save()},eff:()=>effCd(it.id,'cdv'),min:FS_MIN,max:48}));
 sz.onclick=()=>{szp.hidden=!szp.hidden;sz.setAttribute('aria-expanded',String(!szp.hidden))};
 c.append(g,bar,szp);return c}
function renderCards(focus){
 const box=$('cdList'),L=cds(),lim=getMaxCd();box.textContent='';
 $('cdCount').textContent=L.length+' / '+lim;$('cdAdd').disabled=L.length>=lim;
 if(!L.length){box.append(mk('p','cd-empty','No extra details yet. Add one and it appears on the cover.'));return}
 L.forEach((it,i)=>box.append(cardEl(it,i,L.length)));
 if(focus){const b=box.querySelector(`.cdcard[data-id="${focus.id}"] [data-act="${focus.act}"]`)||box.querySelector(`.cdcard[data-id="${focus.id}"] input`);if(b&&!b.disabled)b.focus();else{const a=box.querySelector(`.cdcard[data-id="${focus.id}"] .btn:not([disabled])`);if(a)a.focus()}}
}
function addDetail(){
 const lim=getMaxCd();if(cds().length>=lim){toast('You can add up to '+lim+' details');return}
 const it={id:newId(),label:'',value:'',on:true};cds().push(it);renderCards();refresh();save();
 const i=$('cl-'+it.id);if(i)i.focus();
}
function removeDetail(id){
 const i=cds().findIndex(x=>x.id===id);if(i<0)return;const[it]=cds().splice(i,1);
 renderCards();refresh();save();
 toast('Detail removed',{label:'Undo',fn:()=>{if(cds().length>=getMaxCd()||detailById(it.id))return;cds().splice(Math.min(i,cds().length),0,it);renderCards();refresh();save()}});
}
function moveDetail(id,d){
 const L=cds(),i=L.findIndex(x=>x.id===id),j=i+d;if(i<0||j<0||j>=L.length)return;
 const[it]=L.splice(i,1);L.splice(j,0,it);renderCards({id,act:d<0?'up':'down'});refresh();save();
}
$('cdAdd').onclick=addDetail;
/* edits made directly on the cover */
sheet.addEventListener('input',e=>{
 const t=e.target;if(!t.matches||!t.matches('[data-cl],[data-cv]'))return;
 const isL=!!t.dataset.cl,id=isL?t.dataset.cl:t.dataset.cv,it=detailById(id);if(!it)return;
 if(!t.textContent.length)t.innerHTML='';
 const txt=clean(t.textContent,isL?LBL_MAX:VAL_MAX);if(isL)it.label=txt;else it.value=txt;
 const inp=document.getElementById((isL?'cl-':'cv-')+id);if(inp&&inp!==document.activeElement)inp.value=txt;
 fitAll(page);const[x,y]=caretXY(t);sparkle(x,y,5);save();
});
sheet.addEventListener('beforeinput',e=>{
 const t=e.target;if(!t.matches||!t.matches('[data-cl],[data-cv]')||!/^insert/.test(e.inputType||'')||e.inputType==='insertParagraph'||e.inputType==='insertLineBreak')return;
 const max=t.dataset.cl?LBL_MAX:VAL_MAX,s=getSelection(),sel=s&&!s.isCollapsed&&t.contains(s.anchorNode)?s.toString().length:0;
 if(t.textContent.length-sel+(e.data?e.data.length:0)>max)e.preventDefault();
});

/* ---------- v3/Task 4: phone live-preview sheet (3 heights, drag, pinch/double-tap zoom, keyboard aware) ---------- */
const peekEl=$('peek'),peekBox=$('peekBox'),peekStage=$('peekStage'),peekHandle=$('peekHandle');
let peekT=0,peekScale=1,peekTx=0,peekTy=0,peekBeforeKb=null;
function peekOpen(){return !peekEl.hidden}
function syncPeekPad(){
 if(!peekOpen()){document.body.classList.remove('has-peek');document.body.style.removeProperty('--peek-pad');return}
 document.body.classList.add('has-peek');
 requestAnimationFrame(()=>{
  const h=Math.round(peekEl.getBoundingClientRect().height);
  document.body.style.setProperty('--peek-pad',Math.max(46,h)+12+'px');
 });
}
function applyPeekTransform(){
 const p=peekBox.firstChild;if(!p)return;
 const base=parseFloat(peekBox.dataset.baseScale)||1;
 p.style.transform=`translate(${peekTx}px,${peekTy}px) scale(${base*peekScale})`;
}
function setPeekHeight(h,silent){
 if(!['min','half','full'].includes(h))h='half';
 S.peekHeight=h;peekEl.dataset.height=h;
 $$('.p-sz',peekEl).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ph===h)));
 if(h==='min'){peekScale=1;peekTx=0;peekTy=0}
 syncPeekPad();
 setTimeout(()=>{sizePeek();syncPeekPad()},220);
 if(!silent)save();
}
function sizePeek(){
 const w=peekBox.parentElement;if(!w)return;
 const aw=w.clientWidth-20,ah=w.clientHeight-20;if(aw<=0||ah<=0)return;
 const s=Math.min(aw/794,ah/1123);
 peekBox.dataset.baseScale=String(s);
 peekBox.style.width=794*s+'px';peekBox.style.height=1123*s+'px';
 applyPeekTransform();
}
function renderPeek(){
 if(!peekOpen())return;peekBox.textContent='';
 const p=build(S.tpl,S.mode,false);peekBox.append(p);fill(p,D);if(window.CLDesignEngine&&X)window.CLDesignEngine.applyToPage(p,X);fitAll(p);sizePeek();
}
function queuePeek(){if(!peekOpen())return;clearTimeout(peekT);peekT=setTimeout(renderPeek,80)}
function setPeek(on){
 peekEl.hidden=!on;$('peekBtn').setAttribute('aria-expanded',String(on));
 if(on){setPeekHeight(S.peekHeight||'half',true);requestAnimationFrame(()=>{renderPeek();syncPeekPad()})}
 else{peekBeforeKb=null;peekScale=1;peekTx=0;peekTy=0;syncPeekPad()}
}
let pkRaf=0;if(peekStage&&'ResizeObserver' in window){new ResizeObserver(()=>{if(!peekOpen()||pkRaf)return;pkRaf=requestAnimationFrame(()=>{pkRaf=0;sizePeek();syncPeekPad()})}).observe(peekStage)}
if(peekEl){peekEl.addEventListener('transitionend',e=>{if(e.propertyName==='height'&&peekOpen()){sizePeek();syncPeekPad()}})}
$('peekBtn').onclick=()=>setPeek(!peekOpen());
$('peekClose').onclick=()=>{setPeek(false);$('peekBtn').focus()};
$$('.p-sz',peekEl).forEach(b=>b.onclick=()=>setPeekHeight(b.dataset.ph));
/* Drag handle vertical swipe to resize between min / half / full */
if(peekHandle){
 let sy=0,dragging=false;
 peekHandle.addEventListener('pointerdown',e=>{
  if(e.target.closest('button'))return;
  dragging=true;sy=e.clientY;try{peekHandle.setPointerCapture(e.pointerId)}catch{}
 });
 peekHandle.addEventListener('pointerup',e=>{
  if(!dragging)return;dragging=false;
  const dy=e.clientY-sy,cur=peekEl.dataset.height||'half';
  if(dy<-40)setPeekHeight(cur==='min'?'half':'full');
  else if(dy>40)setPeekHeight(cur==='full'?'half':'min');
 });
 peekHandle.addEventListener('pointercancel',()=>{dragging=false});
}
/* Pinch-to-zoom, pan, and double-tap toggle (1x <-> 2x) inside #peekStage */
if(peekStage){
 let pts=new Map(),startDist=0,startScale=1,lastTap=0,panStart=null;
 const dist=()=>{const a=[...pts.values()];return a.length<2?0:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)};
 peekStage.addEventListener('pointerdown',e=>{
  pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size===2){startDist=dist();startScale=peekScale;panStart=null}
  else if(pts.size===1){
   const now=Date.now();
   if(now-lastTap<280){peekScale=peekScale>1.2?1:2;peekTx=0;peekTy=0;applyPeekTransform();lastTap=0;return}
   lastTap=now;
   if(peekScale>1.05)panStart={x:e.clientX,y:e.clientY,tx:peekTx,ty:peekTy};
  }
 });
 peekStage.addEventListener('pointermove',e=>{
  if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size===2&&startDist>0){
   peekScale=Math.max(1,Math.min(3,startScale*(dist()/startDist)));
   if(peekScale<=1.02){peekTx=0;peekTy=0}
   applyPeekTransform();
  }else if(pts.size===1&&panStart){
   peekTx=panStart.tx+(e.clientX-panStart.x);peekTy=panStart.ty+(e.clientY-panStart.y);
   applyPeekTransform();
  }
 });
 const up=e=>{pts.delete(e.pointerId);if(pts.size<2)startDist=0;if(pts.size===0)panStart=null};
 peekStage.addEventListener('pointerup',up);peekStage.addEventListener('pointercancel',up);
}
const vv=window.visualViewport;
function kbCheck(){
 const a=document.activeElement,typing=!!a&&(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||a.isContentEditable),shrunk=vv?(innerHeight-vv.height>140):false;
 const open=typing&&shrunk&&matchMedia('(max-width:899px)').matches;
 const wasOpen=document.body.classList.contains('kb');
 document.body.classList.toggle('kb',open);
 if(peekOpen()){
  if(open&&!wasOpen){peekBeforeKb=peekEl.dataset.height||'half';peekEl.dataset.height='min';syncPeekPad()}
  else if(!open&&wasOpen&&peekBeforeKb){peekEl.dataset.height=peekBeforeKb;peekBeforeKb=null;setTimeout(()=>{sizePeek();syncPeekPad()},200)}
 }
}
if(vv)vv.addEventListener('resize',kbCheck);
document.addEventListener('focusin',kbCheck);document.addEventListener('focusout',()=>setTimeout(kbCheck,200));
addEventListener('resize',()=>{if(innerWidth>=900&&peekOpen())setPeek(false);else if(peekOpen()){sizePeek();syncPeekPad()}});

/* ---------- theme menu, dedicated UI style menu, effects, view bar ---------- */
const tm=$('themeMenu'),tb=$('themeBtn'),um=$('uiMenu'),ub=$('uiBtn');
Object.entries(THEMES).forEach(([id,t])=>{const b=document.createElement('button');b.type='button';b.className='opt-b';b.setAttribute('role','radio');b.dataset.theme=id;b.innerHTML=`<span class="sw" style="background:${t.bg};--sa:${t.acc}"></span><span>${t.n}</span>`;b.onclick=()=>{setTheme(id);closeMenus()};tm.append(b)});
const uiLbl=document.createElement('div');uiLbl.className='pop-lbl';uiLbl.textContent='UI style';
um.append(uiLbl);
Object.entries(UI_STYLES).forEach(([id,st])=>{const b=document.createElement('button');b.type='button';b.className='opt-b';b.setAttribute('role','radio');b.dataset.uiStyle=id;b.innerHTML=`<span class="sw sw-style" style="background:${st.bg};${st.bd?'border:'+st.bd+';':''}--sa:${st.acc}"><span style="width:12px;height:12px;border-radius:${st.r||'50%'};background:${st.acc};display:block"></span></span><span>${st.n}</span>`;b.onclick=()=>{setUiStyle(id);closeMenus()};um.append(b)});
function syncThemeColor(){const m=document.querySelector('meta[name=theme-color]');if(!m)return;const st=UI_STYLES[S.uiStyle];if(S.uiStyle!=='glass'&&st){m.content=THEMES[S.theme].mode==='dark'?st.dark:(st.light||st.bg)}else m.content=THEMES[S.theme].bg}
function setTheme(id,silent){S.theme=id;document.documentElement.dataset.theme=id;document.documentElement.dataset.mode=THEMES[id].mode;$$('.opt-b[data-theme]',tm).forEach(b=>b.setAttribute('aria-checked',b.dataset.theme===id));syncThemeColor();if(!silent&&window.CLAnalytics)window.CLAnalytics.track('ui_theme_selected',{theme_id:id},'ui_theme:'+id,2000);if(!silent)save()}
function setUiStyle(id,silent){if(!UI_STYLES[id])id='glass';S.uiStyle=id;if(id==='glass')delete document.documentElement.dataset.style;else document.documentElement.dataset.style=id;$$('.opt-b[data-ui-style]',um).forEach(b=>b.setAttribute('aria-checked',b.dataset.uiStyle===id));syncThemeColor();if(!silent)toast('UI style: '+UI_STYLES[id].n);if(!silent)save()}
function closeMenu(){tm.hidden=true;tb.setAttribute('aria-expanded','false')}
function closeUiMenu(){um.hidden=true;ub.setAttribute('aria-expanded','false')}
function closeMenus(){closeMenu();closeUiMenu()}
function wirePop(btn,menu,otherClose){
 btn.onclick=e=>{e.stopPropagation();const o=menu.hidden;otherClose();menu.hidden=!o;btn.setAttribute('aria-expanded',String(o));if(o)(menu.querySelector('.opt-b[aria-checked=true]')||menu.querySelector('.opt-b')).focus()};
 menu.addEventListener('keydown',e=>{const items=$$('.opt-b',menu),i=items.indexOf(document.activeElement);if(!items.length)return;if(e.key==='ArrowDown'){e.preventDefault();items[(i+1)%items.length].focus()}else if(e.key==='ArrowUp'){e.preventDefault();items[(i-1+items.length)%items.length].focus()}else if(e.key==='Home'){e.preventDefault();items[0].focus()}else if(e.key==='End'){e.preventDefault();items[items.length-1].focus()}else if(e.key==='Tab'){otherClose();menu.hidden=true;btn.setAttribute('aria-expanded','false')}});
}
wirePop(tb,tm,closeUiMenu);
wirePop(ub,um,closeMenu);
document.addEventListener('click',e=>{if(!tm.hidden&&!tm.contains(e.target)&&e.target!==tb)closeMenu();if(!um.hidden&&!um.contains(e.target)&&e.target!==ub)closeUiMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!um.hidden){closeUiMenu();ub.focus()}if(!tm.hidden){closeMenu();tb.focus()}if(!$('boot').hidden)closeBoot();if(peekOpen()){setPeek(false);$('peekBtn').focus()}}});
/* Chunky 3D isometric hero stack pointer tilt (desktop fine pointer only, ~12 lines) */
const applyFx=()=>document.documentElement.classList.toggle('lite',!S.fx);
$('fxBtn').onclick=()=>{S.fx=!S.fx;applyFx();$('fxBtn').setAttribute('aria-pressed',S.fx);toast(S.fx?'Effects on':'Effects off');save()};
function setView(v){$('app').dataset.view=v;document.body.dataset.view=v;$$('.vbar [data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===v));if(v==='preview'){scrollTo({top:0});requestAnimationFrame(()=>{layout();fitAll(page)})}}
$$('.vbar [data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));
matchMedia('(min-width:900px)').addEventListener('change',()=>{requestAnimationFrame(layout)});

/* ---------- export ---------- */
function cleanClone(){
 const n=page.cloneNode(true);n.style.transform='none';n.style.position='relative';n.style.left='0';n.style.top='0';
 $$('.no-export',n).forEach(e=>e.remove());
 $$('[contenteditable]',n).forEach(e=>{e.removeAttribute('contenteditable');e.removeAttribute('spellcheck')});
 $$('[data-ph]',n).forEach(e=>e.removeAttribute('data-ph'));
 $$('.flash',n).forEach(e=>e.classList.remove('flash'));
 if(n.classList.contains('clc-page'))return n;
 const rx=renderX(),hiddenF=(rx&&rx.fields)||{};
 Object.keys(hiddenF).forEach(id=>{if(hiddenF[id]&&hiddenF[id].hidden){$$('[data-f="'+id+'"],[data-d="'+id+'"]',n).forEach(el=>{const p=el.closest('.opt');if(p)p.remove();else el.remove()})}});
 $$('.opt',n).forEach(o=>{const f=o.querySelector('[data-f],[data-d]');if(f&&!f.textContent.trim())o.remove()});
 $$('.kv2',n).forEach(o=>{if(!o.children.length)o.remove()});
 $$('.cdi',n).forEach(r=>{const v=r.querySelector('.cdv'),k=r.querySelector('.cdk');if(!v||!v.textContent.trim()){r.remove();return}if(k&&!k.textContent.trim())k.remove()});
 $$('.cdx',n).forEach(b=>{if(!b.children.length)b.remove()});
 return n;
}
const FONT_EMBED_CACHE=new Map();
async function fontDataUri(url){
 if(FONT_EMBED_CACHE.has(url))return FONT_EMBED_CACHE.get(url);
 try{
  const res=await fetch(url);if(!res.ok)return null;
  const buf=await res.arrayBuffer();
  let bin='';const bytes=new Uint8Array(buf);for(let i=0;i<bytes.length;i+=8192)bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+8192));
  const uri='data:font/woff2;base64,'+btoa(bin);FONT_EMBED_CACHE.set(url,uri);return uri;
 }catch{return null}
}
async function activeFontsCss(rx){
 const fams=new Set();
 const addKey=k=>{if(!k)return;const f=FONTS[k];if(f&&f.fams)f.fams.forEach(n=>fams.add(n));if(k==='inter')fams.add('CL Inter');else if(k==='sourceserif')fams.add('CL Source Serif 4');else if(k==='merriweather')fams.add('CL Merriweather');else if(k==='playfair'){fams.add('CL Playfair Display');fams.add('CL Inter')}else if(k==='spacegrotesk'){fams.add('CL Space Grotesk');fams.add('CL Inter')}else if(k==='jetbrains')fams.add('CL JetBrains Mono');else if(k==='hindsiliguri')fams.add('CL Hind Siliguri');else if(k==='notoserifbn')fams.add('CL Noto Serif Bengali')};
 addKey(S.font==='auto'?TPL[S.tpl].font:S.font);
 if(rx&&rx.type){addKey(rx.type.headFont);addKey(rx.type.bodyFont);addKey(rx.type.monoFont)}
 if(CV&&CV.enabled&&window.CLCanvas&&window.CLCanvas.model){
  const famMap={'inter':'CL Inter','sourceserif':'CL Source Serif 4','source serif':'CL Source Serif 4','merriweather':'CL Merriweather','playfair':'CL Playfair Display','space grotesk':'CL Space Grotesk','jetbrains':'CL JetBrains Mono','hind siliguri':'CL Hind Siliguri','noto serif bengali':'CL Noto Serif Bengali'};
  window.CLCanvas.model.collectFonts(CV).forEach(stack=>{const low=String(stack||'').toLowerCase();Object.keys(famMap).forEach(m=>{if(low.indexOf(m)>=0)fams.add(famMap[m])});const first=String(stack||'').split(',')[0].replace(/["']/g,'').trim();if(first)fams.add(first)});
 }
 if(!fams.size)return'';
 const rules=[];
 for(const sheet of document.styleSheets){
  let list;try{list=sheet.cssRules}catch{continue}
  for(const rule of list){
   if(rule.type!==CSSRule.FONT_FACE_RULE)continue;
   const fam=(rule.style.getPropertyValue('font-family')||'').replace(/["']/g,'').trim();
   if(!fams.has(fam))continue;
   const m=/url\(["']?([^"')]+)["']?\)/.exec(rule.cssText);
   if(!m)continue;
   const absUrl=new URL(m[1],sheet.href||location.href).href;
   const uri=await fontDataUri(absUrl);
   if(uri)rules.push(rule.cssText.replace(m[0],'url("'+uri+'")'));
  }
 }
 return rules.join('\n');
}
let CANVAS_CSS_CACHE=null;
async function canvasCssText(){
 if(CANVAS_CSS_CACHE)return CANVAS_CSS_CACHE;
 let txt='';
 try{const r=await fetch(new URL('css/canvas.css',document.baseURI).href);if(r.ok)txt=await r.text()}catch{}
 if(!txt){for(const sh of document.styleSheets){if(sh.href&&/canvas\.css/.test(sh.href)){try{txt=Array.from(sh.cssRules).map(r=>r.cssText).join('\n')}catch{}}}}
 if(txt)CANVAS_CSS_CACHE=txt;
 return txt;
}
async function rasterize(sc,opts){
 const W=794,H=1123,node=cleanClone();
 if(window.CLUniversity&&window.CLUniversity.inlineImagesInNode){try{await window.CLUniversity.inlineImagesInNode(node)}catch{}}
 const rx=renderX(),userCss=(!opts||!opts.safeMode)&&window.CLDesignEngine&&rx?window.CLDesignEngine.getExportCss(rx,page.style.getPropertyValue('--ca')):'';
 const embedFontCss=(!opts||!opts.safeMode)?await activeFontsCss(rx):'';
 /* canvas pages get their layout rules (.clc-el{position:absolute}, page size, layers) from css/canvas.css, which is an external sheet
    and therefore never reaches the SVG snapshot unless it is added here; without it canvas covers export as blank pages */
 const canvasCss=node.classList.contains('clc-page')?await canvasCssText():'';
 const css=(embedFontCss+'\n'+$('coverCss').textContent+'\n'+canvasCss+'\n'+userCss).replace(/&/g,'&amp;').replace(/</g,'&lt;');
 const html=new XMLSerializer().serializeToString(node);
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><foreignObject x="0" y="0" width="${W}" height="${H}"><style xmlns="http://www.w3.org/1999/xhtml">${css}</style>${html}</foreignObject></svg>`;
 const img=new Image();
 await new Promise((res,rej)=>{img.onload=res;img.onerror=()=>rej(new Error('render'));img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)});
 try{await img.decode()}catch{}
 const makeCanvas=s=>{if(W*s*H*s>16000000)throw new Error('limit');const c=document.createElement('canvas');c.width=W*s;c.height=H*s;const x=c.getContext('2d');if(!x)throw new Error('canvas');return[c,x]};
 const order=sc===4?[4,3,2]:(sc===3?[3,2]:[2]);
 let c,x,usedScale=2;
 for(const cand of order){try{[c,x]=makeCanvas(cand);usedScale=cand;break}catch{}}
 if(!c)throw new Error('canvas');
 const baseBg=(CV&&CV.enabled&&CV.page&&CV.page.bg&&CV.page.bg.color)||(rx&&rx.colors&&rx.colors.bg)||page.style.getPropertyValue('--cb')||'#fff';
 try{x.fillStyle=baseBg;x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height)}
 catch{if(usedScale>2){[c,x]=makeCanvas(2);usedScale=2;x.fillStyle=baseBg;x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height)}else throw new Error('draw')}
 c._usedScale=usedScale;return c;
}
function makePdf(jpg,pw,ph){
 const enc=s=>new TextEncoder().encode(s),W=595.28,H=841.89,parts=[],off=[];let len=0;
 const push=b=>{parts.push(b);len+=b.length};
 push(enc('%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n'));
 const obj=(n,body)=>{off[n]=len;push(enc(n+' 0 obj\n'));if(typeof body==='string')push(enc(body));else body.forEach(b=>push(typeof b==='string'?enc(b):b));push(enc('\nendobj\n'))};
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
 obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
 obj(3,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
 obj(4,[`<< /Type /XObject /Subtype /Image /Width ${pw} /Height ${ph} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`,jpg,'\nendstream']);
 const cs=`q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
 obj(5,`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`);
 obj(6,`<< /Title (${(D.workTitle||'Cover page').replace(/[^\x20-\x7e]/g,'').replace(/[()\\]/g,'')}) /Producer (CoverLab) >>`);
 const xr=len;let t='xref\n0 7\n0000000000 65535 f \n';for(let i=1;i<=6;i++)t+=String(off[i]).padStart(10,'0')+' 00000 n \n';
 t+=`trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xr}\n%%EOF`;push(enc(t));
 const out=new Uint8Array(len);let p=0;parts.forEach(b=>{out.set(b,p);p+=b.length});return out;
}
function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}
function fileBase(tplOverride){
 const tpl=typeof tplOverride==='string'&&tplOverride.trim()?tplOverride:(S.studio&&S.studio.filenameTpl)||'{type}_{code}_{name}';
 if(window.CLTrust&&window.CLTrust.formatFilename){
  return window.CLTrust.formatFilename(tpl,{type:isLab(S.mode)?'LabReport':'Assignment',code:D.courseCode||'Cover',name:D.studentName||'Student',id:D.studentId||'ID',no:D.workNo||'01'});
 }
 const pick=(s,fb)=>(s||'').trim().replace(/[^\w.-]+/g,'_').replace(/^_+|_+$/g,'').slice(0,28)||fb;
 const map={type:isLab(S.mode)?'LabReport':'Assignment',code:pick(D.courseCode,'Cover'),name:pick(D.studentName,'Student'),id:pick(D.studentId,'ID'),no:pick(D.workNo,'01')};
 const out=tpl.replace(/\{(type|code|name|id|no)\}/g,(_,k)=>map[k]).replace(/[^\w.-]+/g,'_').replace(/^_+|_+$/g,'').replace(/_+/g,'_').slice(0,72);
 return out||[map.type,map.code,map.name].join('_');
}
function nextWorkNo(){
 const raw=String(D.workNo||'').trim(),m=/^(\d+)$/.exec(raw);
 if(!m){toast('Set a numeric number first');return}
 const next=String(parseInt(m[1],10)+1).padStart(m[1].length,'0');
 D.workNo=next;D.workTitle='';syncForm();fill(page,D);fitAll(page);save();
 setView('edit');setTab('course');const ti=bindInput('workTitle');if(ti)ti.focus();
 toast('Ready for #' + next);
}
function nextAct(){return /^\d+$/.test(String(D.workNo||'').trim())?{label:'Next number',fn:nextWorkNo}:null}
function missing(){
 const lab=isLab(S.mode),need=[['workTitle','course',lab?'experiment name':'title'],['studentName','student','student name'],['studentId','student','student ID']];
 return need.filter(([f])=>!String(D[f]||'').trim()).map(([field,tab,label])=>({field,tab,label}));
}
let busy=false;
async function doExport(type,skipPreflight,scaleOverride){
 if(compareMode){toast('Release Compare before exporting');return}
 if(busy)return;const m=missing();
 if(m.length&&!skipPreflight){
  m.forEach(item=>{const b=bindInput(item.field);if(b){b.setAttribute('aria-invalid','true');b.addEventListener('input',()=>b.removeAttribute('aria-invalid'),{once:true})}});
  if(window.CLWorkflows&&window.CLWorkflows.openPreflight){window.CLWorkflows.openPreflight(()=>doExport(type,true,scaleOverride));return}
  const first=m[0];setView('edit');setTab(first.tab);const fb=bindInput(first.field);if(fb)fb.focus();
  toast('Missing: '+m.map(x=>x.label).join(', ')+'.');return}
 busy=true;const btns=['pdfBtn','pdfBtn2','pdfBtn3','studioPdfBtn','pngBtn'].map($).filter(Boolean);btns.forEach(b=>b.disabled=true);
 if(window.CLAnalytics)window.CLAnalytics.track('export_started',{export_format:type,template_id:S.tpl,university_id:S.universityId,logo_type:S.logoType,cover_mode:S.mode});
 try{
  const reqScale=scaleOverride||(S.exportScale===4?4:(S.exportScale===3?3:2));
  let canvas=await rasterize(reqScale);
  /* F1 blank-export self-check with safe-mode retry */
  if(window.CLTrust&&window.CLTrust.isBlankCanvas&&window.CLTrust.isBlankCanvas(canvas)){
   canvas=await rasterize(2,{safeMode:true});
   if(window.CLTrust.isBlankCanvas(canvas))throw new Error('blank_output');
   toast('Exported in safe compatibility mode');
  }
  const base=fileBase();let name;
  if(type==='png'){const blob=await new Promise((r,j)=>canvas.toBlob(b=>b?r(b):j(new Error('blob')),'image/png'));name=base+'.png';download(blob,name)}
  else{const url=canvas.toDataURL('image/jpeg',.95),bin=atob(url.split(',')[1]),jpg=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)jpg[i]=bin.charCodeAt(i);name=base+'.pdf';download(new Blob([makePdf(jpg,canvas.width,canvas.height)],{type:'application/pdf'}),name)}
  if(window.CLAnalytics){window.CLAnalytics.track(type==='png'?'png_downloaded':'pdf_downloaded',{export_format:type,template_id:S.tpl,university_id:S.universityId,logo_type:S.logoType,cover_mode:S.mode});window.CLAnalytics.markEditorCompleted(type,{export_format:type,template_id:S.tpl,palette_id:S.pal,font_id:S.font})}
  bootFX(name,type,canvas.width,canvas.height);
 }catch(err){console.error(err);if(window.CLAnalytics)window.CLAnalytics.track('export_failed',{export_format:type,error_code:err&&err.message==='blank_output'?'blank_output':'render_error'});toast(err&&err.message==='blank_output'?'Preview looked blank — opening Print: choose Save as PDF.':'This browser blocked image export. Opening print: choose Save as PDF.');setTimeout(printCover,900)}
 finally{busy=false;btns.forEach(b=>b.disabled=false)}
}
$('pdfBtn').onclick=$('pdfBtn2').onclick=$('pdfBtn3').onclick=()=>doExport('pdf');const stPdf=$('studioPdfBtn');if(stPdf)stPdf.onclick=()=>doExport('pdf');$('pngBtn').onclick=()=>doExport('png');
function buildPrint(){const r=$('printRoot');r.textContent='';r.append(cleanClone())}
function printCover(){buildPrint();window.print()}
addEventListener('beforeprint',buildPrint);addEventListener('afterprint',()=>{$('printRoot').textContent=''});
$('printBtn').onclick=()=>{if(!D.workTitle.trim()&&!D.studentName.trim()){toast('Your cover is still empty. Printing it anyway.')}printCover()};

/* ---------- export effect: terminal + matrix rain ---------- */
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let stopRain=null,bootRun=0,lastFocus=null;
function startRain(c){
 const x=c.getContext('2d'),fs=16;let w,h,cols,drops,raf;
 const size=()=>{w=c.width=innerWidth;h=c.height=innerHeight;cols=Math.ceil(w/fs);drops=Array.from({length:cols},()=>Math.random()*-30);x.fillStyle='#020804';x.fillRect(0,0,w,h)};
 size();const ch='01{}[]<>/\\;=+-*#$&%ABCDEFabcdefx0123456789';
 const frame=()=>{x.fillStyle='rgba(2,8,4,.13)';x.fillRect(0,0,w,h);x.font=fs+'px monospace';for(let i=0;i<cols;i++){x.fillStyle=Math.random()>.975?'#ffffff':'#3ddc84';x.fillText(ch[Math.random()*ch.length|0],i*fs,drops[i]*fs);if(drops[i]*fs>h&&Math.random()>.97)drops[i]=0;drops[i]++}raf=requestAnimationFrame(frame)};
 frame();addEventListener('resize',size);return()=>{cancelAnimationFrame(raf);removeEventListener('resize',size)};
}
async function bootFX(file,type,cw,ch){
 const na=nextAct();
 if(!S.fx||RM){toast('Saved '+file,na);return}
 const run=++bootRun,b=$('boot'),body=$('termBody');lastFocus=document.activeElement;
 body.textContent='';b.classList.remove('out');b.hidden=false;if(stopRain)stopRain();stopRain=startRain($('rain'));$('bootClose').focus();
 const live=()=>run===bootRun&&!b.hidden;
 const cmd=`$ coverlab export --format=${type}`;const l1=document.createElement('div'),cur=document.createElement('span');cur.className='cur';body.append(l1,cur);
 for(let i=1;i<=cmd.length&&live();i++){l1.innerHTML='<span class="g">$</span>'+esc(cmd.slice(1,i));await sleep(24)}
 const steps=['parsing layout','resolving fonts','rasterizing '+(cw||1588)+' × '+(ch||2246),type==='pdf'?'packing a4 pdf':'encoding png','writing '+file];
 for(const s of steps){if(!live())return;await sleep(230);const d=document.createElement('div');d.innerHTML=`<span class="m">›</span> ${esc(s)} <span class="m">${'.'.repeat(Math.max(2,34-s.length))}</span> <span class="g">ok</span>`;body.insertBefore(d,cur)}
 if(!live())return;await sleep(300);const d=document.createElement('div');d.innerHTML='<span class="g">✔ export complete</span> <span class="y">— check your downloads</span>';body.insertBefore(d,cur);
 await sleep(1800);if(live())closeBoot(file);
}
function closeBoot(savedFile){const b=$('boot');if(b.hidden)return;bootRun++;b.classList.add('out');const lf=lastFocus;lastFocus=null;setTimeout(()=>{b.hidden=true;b.classList.remove('out');if(stopRain){stopRain();stopRain=null}if(lf&&lf.isConnected&&lf.focus)lf.focus();const na=nextAct();if(typeof savedFile==='string'&&na)toast('Saved '+savedFile,na)},450)}
$('bootClose').onclick=()=>closeBoot();$('boot').addEventListener('click',e=>{if(e.target.id==='boot'||e.target.id==='rain')closeBoot()});
$('boot').addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();$('bootClose').focus()}});

/* ---------- init ---------- */
const pvEl=document.querySelector('.pv'),appEl=$('app');
function offPv(){const top=appEl.getBoundingClientRect().top-(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav'))+16);pvEl.style.setProperty('--off',Math.max(0,Math.round(top))+'px')}
let offRaf=0;addEventListener('scroll',()=>{if(!offRaf)offRaf=requestAnimationFrame(()=>{offRaf=0;offPv()})},{passive:true});addEventListener('resize',offPv);
load();
document.documentElement.dataset.theme=S.theme;setTheme(S.theme,true);setUiStyle(S.uiStyle,true);document.body.dataset.view='edit';
$('fxBtn').setAttribute('aria-pressed',S.fx);applyFx();
syncForm();renderPresets();markStyle();renderCards();buildSizePanel();setMode(S.mode,true);mount();applyFormCollapsed();setTab(S.tab||'course');
function ensureStudio(){
 if(studioHandle)return Promise.resolve(studioHandle);
 if(!window.CLStudioLoader)return Promise.resolve(mountStudioIfReady());
 const slow=setTimeout(()=>toast('Loading Studio…'),180);
 return window.CLStudioLoader.load()
  .then(()=>{
   clearTimeout(slow);
   if(pendingCV&&window.CLCanvas&&window.CLCanvas.model){
    CV=window.CLCanvas.model.sanitizeDoc(pendingCV);
    if(CV&&!CV.enabled)CV=null;
    pendingCV=null;
    mount();
   }
   return mountStudioIfReady();
  })
  .catch(err=>{
   clearTimeout(slow);
   console.error('Studio load failed',err);
   toast('Could not load Studio. Check your connection.');
   return null;
  });
}
function mountStudioIfReady(){
 if(studioInitDone&&studioHandle)return studioHandle;
 if((window.CLStudio||window.CLDesignPanel)&&window.CLDesignConfig&&$('designStudio')){
  studioInitDone=true;
  const studioApi={
   getX:()=>X,
   getCV:()=>CV,
   setCV:(next,opts)=>{CV=next&&window.CLCanvas&&window.CLCanvas.model?window.CLCanvas.model.sanitizeDoc(next):null;if(CV&&!CV.enabled)CV=null;if(CV)parkedCV=null;if(!opts||opts.render!==false)mount();save()},
   getParkedCV:()=>parkedCV,
  getD:()=>D,
  getLogoSrc:()=>logoSrcForState(),
  getFmtDate:()=>fmtDate,
  buildPage:(t,m,ed)=>build(t,m,ed),
  fillPage:(root,d)=>fill(root,d),
  applyDesign:(root,rx)=>{const cfg=rx||renderX();if(window.CLDesignEngine&&cfg)window.CLDesignEngine.applyToPage(root,cfg)},
  fitPage:root=>fitAll(root),
  getScale:()=>scale,
  setScale:s=>{S.zoom=Math.round(Math.max(.2,Math.min(2.5,s))*100)/100;layout();save()},
  getPageEl:()=>page,
  setFormField:(binding,val)=>{if(typeof binding!=='string')return;D[binding]=String(val==null?'':val);const inp=bindInput(binding);if(inp)inp.value=D[binding];if(CV&&CV.enabled&&page&&page.classList.contains('clc-page')&&window.CLCanvas&&window.CLCanvas.templates)window.CLCanvas.templates.fitAutoFields(page);save()},
  setX:(next,opts)=>{if(compareMode)return;X=window.CLDesignConfig.sanitize(next);restyle();dirtyThumbs(!!(opts&&opts.coalesce));queuePeek();save()},
  getMeta:()=>({tpl:S.tpl,pal:S.pal,font:S.font,acc:S.acc}),
  getS:()=>S,
  getLB:()=>LB,
  setLB:(key,val)=>{if(compareMode)return;if(typeof key!=='string')return;LB[key]=clean(val,LBL_MAX);mount();save()},
  resetLB:key=>{if(compareMode)return;delete LB[key];mount();save()},
  resetAllLabelsForMode:()=>{const pre=S.mode+'.';Object.keys(LB).forEach(k=>{if(k.indexOf(pre)===0)delete LB[k]});mount();save()},
  getLabelDefs:()=>LBL[S.mode]||A,
  getMode:()=>S.mode,
  isLabMode:()=>isLab(S.mode),
  isCustomMode:()=>isCust(S.mode),
  getFS:()=>D.fs||{},
  setFieldSize:(id,val)=>{if(!FS_META[id])return;if(val==null||val<=0)delete D.fs[id];else D.fs[id]=Math.max(FS_MIN,Math.min(FS_META[id].max,Math.round(val)));refresh();syncSteppers();save()},
  resetAllFieldSizes:()=>{D.fs={};refresh();syncSteppers();save()},
  getFieldMetaList:()=>FS_IDS.map(id=>({id,name:FS_META[id].name,max:FS_META[id].max,lab:FS_META[id].lab})),
  setStudioPref:(k,v)=>{if(!S.studio)S.studio=STUDIO_DEF();S.studio[k]=v;S.studio=sanitizeStudio(S.studio);save()},
  setGuide:(k,v)=>{if(!S.studio)S.studio=STUDIO_DEF();S.studio.guides[k]=!!v;syncGuidesOverlay();save()},
  setCompare:on=>{compareMode=!!on;restyle()},
  closeStudio:()=>setTab(lastFormTab||'design'),
  zoomBy:d=>zoomBy(d),
  setZoomMode:m=>{S.zoom=m;layout();save()},
  layoutPreview:()=>layout(),
  exportPdf:()=>doExport('pdf'),
  getTemplateName:id=>TPL[id||S.tpl]?TPL[id||S.tpl].n:'',
  renderStudioTemplates:c=>renderStudioTemplates(c),
  restoreUndoState:(nextX,nextLB)=>{X=window.CLDesignConfig.sanitize(nextX);LB=isObj(nextLB)?JSON.parse(JSON.stringify(nextLB)):{};mount();dirtyThumbs();save()},
  getEffectiveAccent:()=>{const p=PAL[S.pal==='auto'?TPL[S.tpl].pal:S.pal]||PAL.navy;if(X&&X.colors&&X.colors.accent)return{hex:X.colors.accent,source:'studio'};if(S.acc)return{hex:S.acc,source:'quick'};return{hex:p.acc,source:'palette'}},
  clearQuickAccent:()=>{S.acc=null;markStyle();restyle();dirtyThumbs();save()},
  applyStyleMeta:(m,nextX)=>{if(m){if(m.tpl&&TPL[m.tpl])S.tpl=m.tpl;if(m.pal&&(m.pal==='auto'||PAL[m.pal]))S.pal=m.pal;if(m.font&&(m.font==='auto'||FONTS[m.font]))S.font=m.font;if('acc'in m)S.acc=m.acc||null}if(nextX)X=window.CLDesignConfig.sanitize(nextX);mount();markStyle();dirtyThumbs();save()},
  syncSteppers:()=>syncSteppers(),
  renderCards:()=>renderCards(),
  track:(ev,params,dedup,ttl)=>{if(window.CLAnalytics)window.CLAnalytics.track(ev,params,dedup,ttl)},
  previewFileBase:tpl=>fileBase(tpl),
  exportProjectJson:async()=>{
   let assets={};if(window.CLDesignConfig.exportAssetsMap){try{assets=await window.CLDesignConfig.exportAssetsMap(X)}catch{}}
   const payload={v:6,type:'coverlab-project',exportedAt:new Date().toISOString(),S,D,LB,presets,mem,X,designPresets,assets};
   if(CV&&CV.enabled)payload.CV=CV;else if(parkedCV)payload.CV=parkedCV;
   download(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),fileBase()+'_project.json');
   S.lastBackupAt=new Date().toISOString();save();
   if(window.CLAnalytics)window.CLAnalytics.track('project_exported',{cover_mode:S.mode,template_id:S.tpl},'project_exported',5000);
   toast('Project backup downloaded');
  },
  parseImportProject:rawText=>{
   const p=JSON.parse(rawText);
   if(!isObj(p)||p.type!=='coverlab-project'||!isObj(p.D)||!isObj(p.S))throw new Error('Not a valid CoverLab project backup.');
   const assets=isObj(p.assets)?p.assets:{};
   const assetKeys=Object.keys(assets).filter(k=>/^[a-z0-9_-]{4,48}$/i.test(k)&&typeof assets[k]==='string'&&assets[k].indexOf('data:')===0);
   const modeLabel=isLab(p.S.mode)?'Lab report':'Assignment';
   const cCount=Array.isArray(p.presets)?p.presets.length:0;
   const sCount=Array.isArray(p.designPresets)?p.designPresets.length:0;
   return{payload:p,assetKeys,summary:{modeLabel,coursesCount:cCount,stylesCount:sCount,assetsCount:assetKeys.length}};
  },
  commitImportProject:async parsed=>{
   const p=parsed.payload;
   lastImportUndo={S:JSON.parse(JSON.stringify(S)),D:JSON.parse(JSON.stringify(D)),LB:JSON.parse(JSON.stringify(LB)),presets:JSON.parse(JSON.stringify(presets)),mem:JSON.parse(JSON.stringify(mem)),X:JSON.parse(JSON.stringify(X)),designPresets:JSON.parse(JSON.stringify(designPresets)),CV:CV?JSON.parse(JSON.stringify(CV)):null};
   S=sanitizeState({...S,...p.S});
   D={...DEF,...p.D};FIELDS.forEach(f=>{if(typeof D[f]!=='string')D[f]=DEF[f]});D.locationLine=clean(D.locationLine,60);D.customDetails=cleanDetails(D.customDetails);D.fs=cleanFs(D.fs);
   LB=isObj(p.LB)?{...p.LB}:{};Object.keys(LB).forEach(k=>{if(typeof LB[k]!=='string')delete LB[k]});
   presets=Array.isArray(p.presets)?p.presets.filter(it=>isObj(it)&&typeof it.name==='string'):[];
   mem=isObj(p.mem)?{...p.mem}:{};
   if(window.CLDesignConfig)X=window.CLDesignConfig.sanitize(p.X);
   if(window.CLDesignPresets)designPresets=window.CLDesignPresets.sanitizeUserPresets(p.designPresets);
   CV=(p.CV&&window.CLCanvas&&window.CLCanvas.model)?window.CLCanvas.model.sanitizeDoc(p.CV):null;
   if(CV&&!CV.enabled)CV=null;
   if(CV)parkedCV=null;
   if(parsed.assetKeys&&parsed.assetKeys.length&&window.CLDesignConfig.putAsset){
    for(const k of parsed.assetKeys){try{await window.CLDesignConfig.putAsset(k,p.assets[k])}catch{}}
   }
   document.documentElement.dataset.theme=S.theme;setTheme(S.theme,true);setUiStyle(S.uiStyle,true);
   syncForm();renderPresets();markStyle();renderCards();buildSizePanel();setMode(S.mode,true);mount();dirtyThumbs();save();
   if(window.CLAnalytics)window.CLAnalytics.track('project_imported',{cover_mode:S.mode,template_id:S.tpl},'project_imported',5000);
   toast('Project restored',{label:'Undo',fn:()=>{if(!lastImportUndo)return;const u=lastImportUndo;lastImportUndo=null;S=sanitizeState(u.S);D=u.D;LB=u.LB;presets=u.presets;mem=u.mem;X=window.CLDesignConfig.sanitize(u.X);designPresets=u.designPresets;CV=u.CV||null;syncForm();renderPresets();markStyle();renderCards();buildSizePanel();setMode(S.mode,true);mount();dirtyThumbs();if(studioHandle)studioHandle.rebuild();save();toast('Undid project import')}});
  },
  getUserPresets:()=>designPresets,
  saveUserPreset:name=>{const entry={id:'dp_'+Date.now().toString(36),name,tpl:S.tpl,pal:S.pal,font:S.font,acc:S.acc,x:window.CLDesignConfig.stripAssets(X)};const i=designPresets.findIndex(p=>p.name===name);if(i>=0)designPresets[i]=entry;else designPresets.push(entry);save()},
  loadUserPreset:idx=>{const p=designPresets[idx];if(!p)return;if(p.tpl&&TPL[p.tpl])S.tpl=p.tpl;if(p.pal&&(p.pal==='auto'||PAL[p.pal]))S.pal=p.pal;if(p.font&&(p.font==='auto'||FONTS[p.font]))S.font=p.font;S.acc=p.acc||null;X=window.CLDesignConfig.sanitize(p.x);mount();markStyle();dirtyThumbs();save();toast('Loaded style: '+p.name)},
  deleteUserPreset:idx=>{if(idx>=0&&idx<designPresets.length){designPresets.splice(idx,1);save();toast('Style deleted')}},
  applyDecodedStyle:d=>{if(d.tpl&&TPL[d.tpl])S.tpl=d.tpl;if(d.pal&&(d.pal==='auto'||PAL[d.pal]))S.pal=d.pal;if(d.font&&(d.font==='auto'||FONTS[d.font]))S.font=d.font;S.acc=d.acc||null;X=window.CLDesignConfig.sanitize(d.x);mount();markStyle();dirtyThumbs();save()},
  onMaxCdChange:()=>renderCards(),
  toast:(m,a)=>toast(m,a)
 };
 studioHandle=(window.CLStudio&&window.CLStudio.mount)?window.CLStudio.mount($('designStudio'),studioApi):window.CLDesignPanel.mount($('designStudio'),studioApi);
 return studioHandle;
 }
 return null;
}
if(window.CLDesignConfig){
 window.CLDesignConfig.onAssetReady(()=>{if(page){restyle();renderPeek()}});
 window.CLDesignConfig.hydrateAssets(X);
}
if(pendingCV||S.tab==='studio'||(window.CLStudio&&window.CLDesignPanel)){
 ensureStudio().then(()=>{if(S.tab==='studio'&&studioHandle&&studioHandle.onTabEnter)studioHandle.onTabEnter()});
}
$('year').textContent='© '+new Date().getFullYear()+' Arafat Ahmed. All rights reserved.';
$('leadTxt').textContent='Create, customise and download your academic cover pages.';
if(store.corrupt)toast('Saved data could not be read. A backup copy was kept.');
(()=>{const el=$('typed'),btn=$('bootCmd'),txt='$ coverlab new --type assignment';let tm=0;
function run(){clearInterval(tm);if(RM){el.textContent=txt;return}let i=0;el.textContent='';tm=setInterval(()=>{el.textContent=txt.slice(0,++i);if(i>=txt.length)clearInterval(tm)},42)}
run();
/* clicking the command "runs" it: replay the typing, go to the editor and focus its first empty field */
if(btn)btn.addEventListener('click',()=>{run();if(document.body.dataset.view==='preview')setView&&setView('edit');const panel=document.querySelector('.tp:not([hidden])');const f=panel&&[...panel.querySelectorAll('input:not([type=hidden]):not([type=file]):not([type=checkbox]):not([type=radio]):not([disabled])')].find(x=>!x.value&&x.offsetParent)||panel&&panel.querySelector('input:not([type=hidden]):not([type=file]):not([disabled])');if(f){f.scrollIntoView({block:'center',behavior:RM?'auto':'smooth'});f.focus({preventScroll:true})}})
})();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{fitAll(page);layout()});
if(window.CLUniversity&&window.CLUniversity.mount){
 window.CLUniversity.mount({
  getSelectedId:()=>S.universityId,
  getLogoType:()=>S.logoType,
  getRecentIds:()=>S.recentUnis,
  onSelect:(u,dataUri,syncLine)=>{
   if(syncLine){
    const prev=D.universityLine,prevLoc=D.locationLine,nextLoc=u.city?(u.city+'; Bangladesh'):'';
    if(u.universityLine){D.universityLine=u.universityLine;const inp=bindInput('universityLine');if(inp)inp.value=u.universityLine}
    D.locationLine=clean(nextLoc,60);const linp=bindInput('locationLine');if(linp)linp.value=D.locationLine;
    if(prev&&prev!==D.universityLine)toast(u.shortName+' selected',{label:'Keep old name',fn:()=>{D.universityLine=prev;D.locationLine=prevLoc;const i2=bindInput('universityLine');if(i2)i2.value=prev;const l2=bindInput('locationLine');if(l2)l2.value=prevLoc;fill(page,D);fitAll(page);save()}})
   }
   recordRecentUni(u.id);
   setLogo(dataUri,{universityId:u.id,logoType:'preset',toast:u.shortName+' logo applied'});
  },
  onSelectTextOnly:(u,syncLine)=>{
   logoFetchSeq++;S.universityId=u.id;S.logoType='none';S.logo=null;S.showLogo=false;
   if(syncLine){
    if(u.universityLine){D.universityLine=u.universityLine;const inp=bindInput('universityLine');if(inp)inp.value=u.universityLine}
    D.locationLine=clean(u.city?(u.city+'; Bangladesh'):'',60);const linp=bindInput('locationLine');if(linp)linp.value=D.locationLine;
   }
   recordRecentUni(u.id);
   fill(page,D);fitAll(page);markStyle();dirtyThumbs();save();toast(u.shortName+' selected. Logo unavailable — upload a custom image if needed.');
  },
  onSkip:()=>{
   logoFetchSeq++;S.universityId='none';S.logoType='none';S.logo=null;S.showLogo=false;
   fill(page,D);markStyle();dirtyThumbs();window.CLUniversity.syncSelected('none','none');save();toast('Continuing without a university logo');
  },
  onError:(msg)=>toast(msg)
 });
}
/* Public lightweight bridge for js/workflows.js */
window.CLApp={
 getS:()=>S,getD:()=>D,getX:()=>X,getCV:()=>CV,getLB:()=>LB,getPageEl:()=>page,
 setCV:next=>{CV=next&&window.CLCanvas&&window.CLCanvas.model?window.CLCanvas.model.sanitizeDoc(next):null;if(CV&&!CV.enabled)CV=null;mount();if(studioHandle)studioHandle.rebuild();save()},
 setX:next=>{X=window.CLDesignConfig?window.CLDesignConfig.sanitize(next):next;restyle();save()},
 setMode:m=>setMode(m),
 setTab:t=>setTab(t),
 openStudio:()=>setTab('studio'),
 jumpToField:id=>{const tab=({workTitle:'course',workNo:'course',courseName:'course',courseCode:'course',studentName:'student',studentId:'student',teacherName:'faculty'})[id]||'course';setView('edit');setTab(tab);const inp=bindInput(id);if(inp){inp.focus();inp.scrollIntoView({block:'center',behavior:RM?'auto':'smooth'})}},
 dismissStartChooser:()=>{S.startChooserDismissed=true;const b=$('startChooser');if(b)b.hidden=true;save()},
 saveProfile:()=>{S.profile={studentName:D.studentName,studentId:D.studentId,studentBatch:D.studentBatch,studentSection:D.studentSection,semester:D.semester,studentDept:D.studentDept,universityLine:D.universityLine,locationLine:D.locationLine,universityId:S.universityId};save();toast('Student profile saved in this browser')},
 applyProfile:()=>{if(!S.profile)return false;['studentName','studentId','studentBatch','studentSection','semester','studentDept','universityLine','locationLine'].forEach(k=>{if(typeof S.profile[k]==='string')D[k]=S.profile[k]});syncForm();fill(page,D);fitAll(page);save();return true},
 makeNextOne:()=>nextWorkNo(),
 applySharedPayload:p=>{if(!p)return;if(p.mode&&MODES.includes(p.mode))S.mode=p.mode;if(p.tpl&&TPL[p.tpl])S.tpl=p.tpl;if(p.pal&&(p.pal==='auto'||PAL[p.pal]))S.pal=p.pal;if(p.font&&(p.font==='auto'||FONTS[p.font]))S.font=p.font;if('acc'in p)S.acc=p.acc||null;if(p.x&&window.CLDesignConfig)X=window.CLDesignConfig.sanitize(p.x);if(isObj(p.LB))Object.keys(p.LB).forEach(k=>{if(typeof p.LB[k]==='string')LB[k]=clean(p.LB[k],LBL_MAX)});['courseName','courseCode','teacherName','teacherDesignation','teacherDept','studentDept','universityLine','locationLine'].forEach(k=>{if(typeof p[k]==='string')D[k]=clean(p[k],120)});syncForm();markStyle();setMode(S.mode,true);mount();save()},
 toggleFx:()=>{S.fx=!S.fx;applyFx();const fb=$('fxBtn');if(fb)fb.setAttribute('aria-pressed',S.fx);save();return S.fx},
 exportPdf:skip=>doExport('pdf',!!skip),
 exportPng:()=>doExport('png',true),
 exportWithScale:(type,sc)=>doExport(type,true,sc),
 printCover:()=>printCover(),
 renderRowPngBytes:async patch=>{D={...D,...patch};fill(page,D);fitAll(page);const c=await rasterize(2);const blob=await new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error('blob')),'image/png'));return new Uint8Array(await blob.arrayBuffer())},
 restoreDataAfterBatch:origD=>{D={...DEF,...origD};syncForm();fill(page,D);fitAll(page)},
 toast:(m,a)=>toast(m,a)
};
if(window.CLTrust){
 if(window.CLTrust.installCrashGuard)window.CLTrust.installCrashGuard();
 if(window.CLTrust.requestPersistentStorage)window.CLTrust.requestPersistentStorage();
 if(window.CLTrust.shouldRemindBackup&&window.CLTrust.shouldRemindBackup({dismissed:!!S.backupRemindDismissed,lastBackupAt:S.lastBackupAt?Date.parse(S.lastBackupAt)||0:0})){
  setTimeout(()=>toast('Tip: save a full project backup (.json) from Studio → Export & backup.',{label:'Dismiss',fn:()=>{S.backupRemindDismissed=true;save()}}),4500);
 }
}
if(window.CLWorkflows&&window.CLWorkflows.init)window.CLWorkflows.init();
updateBadges();offPv();layout();syncDesignSections();renderFavSection();if(removedTplNotice)toast(removedTplNotice+' template was removed — switched to Classic (your text & settings are kept).');store.save();
})();

