/* DetailFlow v2.1.0 — 상자 카테고리별 세로형 상세페이지 템플릿.
   모든 템플릿은 실제 편집 가능한 자유 캔버스(designCanvas) + 표(table) 블록으로 생성됩니다.
   회색 사진 자리(placeholder)는 더블클릭하거나 속성 편집의 [사진 교체]로 바꿀 수 있습니다. */
(()=>{
'use strict';
const W=860;
const id=()=>`t2${Math.random().toString(36).slice(2,10)}${Date.now().toString(36).slice(-3)}`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- 사진 자리 (회색 박스 SVG) ---------- */
function phSrc(w,h,label,bg,ink){
 const s=Math.max(.55,Math.min(1.4,Math.min(w,h)/300));
 const fs=Math.round(17*s),fs2=Math.round(12*s),ic=Math.round(44*s);
 const cy=h/2-ic*.55;
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`+
  `<rect width="${w}" height="${h}" fill="${bg}"/>`+
  `<g transform="translate(${w/2-ic/2} ${cy-ic*.5}) scale(${ic/44})" fill="none" stroke="${ink}" stroke-width="2" stroke-linejoin="round" opacity=".75"><rect x="1" y="3" width="42" height="32" rx="4"/><circle cx="14" cy="14" r="4"/><path d="M3 32l12-11 8 7 6-5 13 11"/></g>`+
  `<text x="${w/2}" y="${cy+ic*.5+fs+6}" text-anchor="middle" font-family="Pretendard,'Malgun Gothic',sans-serif" font-size="${fs}" font-weight="700" letter-spacing="2" fill="${ink}">${esc(label)}</text>`+
  `<text x="${w/2}" y="${cy+ic*.5+fs+fs2+16}" text-anchor="middle" font-family="Pretendard,'Malgun Gothic',sans-serif" font-size="${fs2}" fill="${ink}" opacity=".8">더블클릭하여 사진 교체</text></svg>`;
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
function ph(p,name,x,y,w,h,label='IMAGE'){
 return {id:id(),type:'image',name:name+' · 사진 자리',src:phSrc(w,h,label,p.ph,p.phInk),placeholder:true,x,y,w,h,rotation:0,opacity:100,cropZoom:100,cropX:0,cropY:0,cropRotation:0};
}
function T(name,text,x,y,w,h,o={}){
 return {id:id(),type:'text',name,text,x,y,w,h,rotation:0,fontFamily:'default',fontSize:o.size||24,fontWeight:o.weight||500,color:o.color||'#222222',align:o.align||'center',lineHeight:o.lh||1.4,letterSpacing:o.ls||0,underline:false,textIndent:0,richHtml:''};
}
function S(name,kind,x,y,w,h,o={}){
 const fill=o.fill||'#FFFFFF';
 return {id:id(),type:'shape',name,shape:kind,text:o.text||'',x,y,w,h,rotation:o.rot||0,fill,noFill:!!o.noFill,stroke:o.stroke||fill,strokeWidth:o.sw||0,padding:o.pad||0,fontFamily:'default',fontSize:o.size||20,fontWeight:o.weight||700,color:o.color||'#FFFFFF',align:'center',lineHeight:o.lh||1.3,letterSpacing:o.ls||0,underline:false,textIndent:0,richHtml:''};
}
/* 얇은 선: 편집기의 최소 높이(24px) 제한을 피하려고 투명 SVG 이미지 레이어로 그립니다. */
function Ln(name,x,y,w,t,color,rot=0){
 const H=24,svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${H}" viewBox="0 0 ${w} ${H}"><rect x="0" y="${(H-t)/2}" width="${w}" height="${t}" fill="${color}"/></svg>`;
 return {id:id(),type:'image',name,src:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg),x,y:y+t/2-H/2,w,h:H,rotation:rot,opacity:100,cropZoom:100,cropX:0,cropY:0,cropRotation:0};
}
const C=(name,height,bg,layers)=>({id:id(),type:'designCanvas',name,canvasHeight:height,background:bg,layers,selectedLayerId:null});
/* 미니멀 섹션 제목: 작은 영문 라벨 → 한글 제목 → 설명 */
const head=(p,eng,ko,desc,y=140,light=false)=>[
 T('섹션 영문 라벨',eng,60,y,740,26,{size:15,weight:600,ls:3,color:light?'#D0D0D0':p.sub}),
 T('섹션 제목',ko,60,y+32,740,54,{size:36,weight:700,color:light?'#FFFFFF':p.ink}),
 ...(desc?[T('섹션 설명',desc,90,y+96,680,64,{size:18,weight:400,color:light?'#E0E0E0':p.sub,lh:1.6})]:[])
];
const pill=(p,name,text,x,y,w,h=42,size=16)=>S(name,'pill',x,y,w,h,{fill:p.accent,text,color:p.on,size,ls:1});
const DARK_PH={ph:'#2B2B2B',phInk:'#7A7A7A'};
const BG_PH={ph:'#4A4A4A',phInk:'#8E8E8E'};
const defaultHowto=['상자를 펼쳐 접는 선을 확인해 주세요.','바닥 날개를 안쪽으로 차례대로 접어 주세요.','바닥면을 테이프로 단단히 고정해 주세요.','상품과 완충재를 빈틈없이 넣어 주세요.','윗날개를 덮고 테이프로 마무리하면 완성!'];
const howto=d=>(d.howto||defaultHowto).slice(0,5);

/* ---------- 섹션 라이브러리 (가로 860px · 화이트/그레이 + 포인트 원색) ---------- */
const sec={
 hero(p,d){return C('메인 비주얼',1440,'#FFFFFF',[
  pill(p,'상단 라벨',d.tag,320,150,220,44,17),
  T('브랜드명','BRAND NAME',60,218,740,30,{size:15,weight:600,ls:6,color:p.sub}),
  T('메인 카피',d.title,60,262,740,160,{size:56,weight:800,color:p.ink,lh:1.28}),
  T('서브 카피',d.sub,90,440,680,70,{size:20,weight:400,color:p.sub,lh:1.6}),
  ph(p,'메인 사진',0,570,860,700,'MAIN IMAGE'),
  S('자세히 보기 버튼','pill',330,1320,200,50,{fill:'#FFFFFF',stroke:p.ink,sw:1.5,text:'자세히 보기  ↓',color:p.ink,size:16,weight:600})]);},
 intro(p,d){return C('제품 소개',1060,p.pale,[
  ...head(p,'ABOUT PRODUCT',d.intro[0],null,140),
  ph(p,'제품 사진',110,310,640,440,'PRODUCT IMAGE'),
  T('소개 문구',d.intro[1],80,810,700,140,{size:20,weight:400,color:p.ink,lh:1.8})]);},
 checkpoint(p,d){const L=[...head(p,'CHECK POINT','구매 전 체크 포인트',d.checkSub,140)];
  d.checks.forEach((txt,i)=>{const x=70+(i%2)*380,y=340+Math.floor(i/2)*460;
   L.push(ph(p,`체크포인트 ${i+1}`,x,y,340,300,`CHECK 0${i+1}`));
   L.push(S(`번호 ${i+1}`,'circle',x+12,y+12,44,44,{fill:p.accent,text:String(i+1).padStart(2,'0'),color:p.on,size:15}));
   L.push(T(`체크포인트 ${i+1} 설명`,txt,x,y+318,340,70,{size:18,weight:500,color:p.ink,lh:1.55}));});
  return C('체크 포인트',1260,'#FFFFFF',L);},
 point(p,d,i){const [title,desc]=d.points[i],wide=i===1;return C(`포인트 ${i+1}`,1120,'#FFFFFF',[
  pill(p,'포인트 라벨',`POINT 0${i+1}`,365,140,130,38,14),
  T('포인트 제목',title,60,205,740,56,{size:34,weight:700,color:p.ink}),
  T('포인트 설명',desc,90,275,680,90,{size:18,weight:400,color:p.sub,lh:1.7}),
  wide?ph(p,`포인트 ${i+1} 사진`,0,420,860,580,`POINT 0${i+1} IMAGE`):ph(p,`포인트 ${i+1} 사진`,80,420,700,580,`POINT 0${i+1} IMAGE`)]);},
 structure(p,d){const s=d.structure,L=[...head(p,'STRUCTURE','구조 안내',s.sub,140),ph(p,'구조 사진',130,340,600,400,'STRUCTURE IMAGE')];
  s.items.forEach(([t,desc],i)=>{const x=60+i*255;
   L.push(S(`구조 카드 ${i+1}`,'rounded',x,800,230,250,{fill:'#FFFFFF',stroke:p.line,sw:1}));
   L.push(T(`구조 ${i+1} 이름`,t,x+15,830,200,36,{size:21,weight:700,color:p.ink}));
   L.push(Ln(`구조 ${i+1} 구분선`,x+95,876,40,3,p.accent));
   L.push(T(`구조 ${i+1} 설명`,desc,x+18,896,194,130,{size:16,weight:400,color:p.sub,lh:1.6}));});
  return C('구조 안내',1180,p.pale,L);},
 window(p,d){return C('투명창 안내',1080,'#FFFFFF',[
  ...head(p,'CLEAR WINDOW','투명창 안내',d.window[0],140),
  S('상자 몸체','rounded',180,340,500,420,{fill:p.pale,stroke:p.line,sw:2}),
  S('투명창','rounded',280,420,300,240,{fill:'#F4F9FF',stroke:p.accent,sw:3,text:'PET 투명창',color:p.accent,size:21}),
  Ln('빛 반사 1',305,455,90,6,'#FFFFFF',-30),
  Ln('빛 반사 2',322,478,50,5,'#FFFFFF',-30),
  T('투명창 설명',d.window[1],80,810,700,180,{size:19,weight:400,color:p.ink,lh:1.8})]);},
 sizeGuide(p){const L=[...head(p,'SIZE GUIDE','사이즈 가이드','W(가로) × D(세로) × H(높이) · 단위 mm',140)],oy=90;
  L.push(S('상자 뒷면','rect',170,280+oy,260,200,{noFill:true,stroke:'#BDBDBD',sw:2}));
  L.push(S('상자 앞면','rect',120,330+oy,260,200,{noFill:true,stroke:p.ink,sw:2.5}));
  for(const [cx,cy] of [[145,305],[405,305],[405,505],[145,505]])L.push(Ln('모서리 선',cx-36,cy+oy-1,72,2,p.ink,-45));
  L.push(T('가로 표기','W  가로',120,545+oy,260,32,{size:17,weight:700,color:p.accent}));
  L.push(T('높이 표기','H\n높이',30,395+oy,80,70,{size:17,weight:700,color:p.accent,align:'right'}));
  L.push(T('세로 표기','D 세로',428,455+oy,80,32,{size:17,weight:700,color:p.accent,align:'left'}));
  L.push(ph(p,'사이즈 비교 사진',520,260+oy,270,330,'SIZE IMAGE'));
  L.push(T('사이즈 안내',"· 표기된 사이즈는 내경(안쪽 치수) 기준입니다.\n· 측정 방법에 따라 1~3mm 오차가 있을 수 있습니다.\n· 원하시는 사이즈로 맞춤 제작이 가능합니다.",90,740,680,140,{size:17,weight:400,color:p.sub,align:'left',lh:1.85}));
  return C('사이즈 가이드',980,p.pale,L);},
 sizeTable(p,d){return {id:id(),type:'table',name:'사이즈 표',columns:['사이즈','가로(W)','세로(D)','높이(H)','추천 용도'],rows:d.sizes,style:'minimal',fontSize:19,pad:16,columnWidths:[110,110,110,110,250],headerEdgeWidth:2,bottomEdgeWidth:2,footnote:'※ 단위 mm · 내경 기준 · 맞춤 사이즈 제작 문의 가능',tableWidth:0};},
 /* 사진 + 사이즈 목록형: 사이즈마다 사진 1장 + W/D/H 칸 + 추천 용도 */
 sizePhoto(p,d){const L=[...head(p,'SIZE CHART','사이즈별 실물 안내','사진과 함께 사이즈를 비교해 보세요 · 단위 mm',140)],top=340,pitch=320;
  d.sizes.forEach(([name,w,dd,h,use],i)=>{const y=top+i*pitch;
   L.push(ph(p,`${name} 사진`,70,y,250,250,`SIZE ${name}`));
   L.push(pill(p,`${name} 사이즈 이름`,name,360,y+8,Math.max(110,Math.min(260,String(name).length*20+60)),40,16));
   L.push(T(`${name} 추천 용도`,use?`추천 · ${use}`:'',360,y+60,430,32,{size:18,weight:500,color:p.ink,align:'left'}));
   [['W','가로',w],['D','세로',dd],['H','높이',h]].forEach(([k,ko,v],j)=>{const x=360+j*146;
    L.push(S(`${name} ${ko} 칸`,'rounded',x,y+110,132,120,{fill:p.pale,stroke:p.pale}));
    L.push(T(`${name} ${ko} 라벨`,`${k} ${ko}`,x,y+126,132,26,{size:14,weight:600,color:p.sub,ls:1}));
    L.push(T(`${name} ${ko} 값`,String(v),x,y+156,132,44,{size:30,weight:800,color:p.ink}));
    L.push(T(`${name} ${ko} 단위`,'mm',x,y+198,132,22,{size:13,weight:500,color:p.sub}));});
   if(i<d.sizes.length-1)L.push(Ln(`${name} 구분선`,70,y+pitch-35,720,1,p.line));});
  const end=top+d.sizes.length*pitch;
  L.push(T('사이즈 안내 문구','※ 내경(안쪽 치수) 기준 · 측정 방법에 따라 1~3mm 오차가 있을 수 있습니다.',70,end+10,720,30,{size:15,weight:400,color:p.sub}));
  return C('사진 + 사이즈 목록',end+160,'#FFFFFF',L);},
 /* 사진 + 사이즈 카드형: 2열 카드 (사진 위 · 사이즈 아래) */
 sizePhotoGrid(p,d){const L=[...head(p,'SIZE OPTION','사이즈 한눈에 보기','사진 아래 사이즈를 확인하고 선택해 주세요 · 단위 mm',140)],top=340,pitch=560,cw=350,n=d.sizes.length;
  d.sizes.forEach(([name,w,dd,h,use],i)=>{const row=Math.floor(i/2),last=i===n-1&&n%2===1;
   const x=last?(W-cw)/2:70+(i%2)*(cw+20),y=top+row*pitch;
   L.push(S(`${name} 카드`,'rounded',x,y,cw,520,{fill:'#FFFFFF',stroke:p.line,sw:1}));
   L.push(ph(p,`${name} 사진`,x+20,y+20,cw-40,290,`SIZE ${name}`));
   L.push(S(`${name} 번호`,'circle',x+32,y+32,40,40,{fill:p.accent,text:String(i+1).padStart(2,'0'),color:p.on,size:14}));
   L.push(T(`${name} 사이즈 이름`,name,x+20,y+330,cw-40,40,{size:26,weight:800,color:p.ink}));
   L.push(Ln(`${name} 포인트 선`,x+cw/2-20,y+382,40,3,p.accent));
   L.push(T(`${name} 치수`,`W ${w}  ×  D ${dd}  ×  H ${h}`,x+20,y+400,cw-40,32,{size:19,weight:700,color:p.accent}));
   L.push(T(`${name} 추천 용도`,use||'',x+20,y+440,cw-40,56,{size:16,weight:400,color:p.sub,lh:1.5}));});
  const end=top+Math.ceil(n/2)*pitch;
  L.push(T('사이즈 안내 문구','※ 내경 기준 · 원하시는 사이즈로 맞춤 제작이 가능합니다.',70,end+10,720,30,{size:15,weight:400,color:p.sub}));
  return C('사진 + 사이즈 카드',end+160,p.pale,L);},
 colors(p,d){const n=d.colors.length,cw=170,gap=26,start=(W-(n*cw+(n-1)*gap))/2,L=[...head(p,'COLOR & OPTION','컬러 · 옵션','원하는 컬러와 옵션을 선택해 주세요',140)];
  d.colors.forEach(([name,hex,desc],i)=>{const x=start+i*(cw+gap);
   L.push(ph(p,`${name} 사진`,x,330,cw,220,'COLOR'));
   L.push(S(`${name} 색상 칩`,'circle',x+cw/2-22,575,44,44,{fill:hex,stroke:'#D5D5D5',sw:1}));
   L.push(T(`${name} 이름`,name,x,635,cw,32,{size:18,weight:700,color:p.ink}));
   L.push(T(`${name} 설명`,desc,x,670,cw,30,{size:15,weight:400,color:p.sub}));});
  return C('컬러 · 옵션',820,'#FFFFFF',L);},
 details(p,d){return C('디테일 컷',1700,'#FFFFFF',[
  ...head(p,'DETAIL','디테일','가까이에서 보는 마감과 디테일',140),
  ph(p,'디테일 1 사진',0,340,860,560,'DETAIL 01'),
  pill(p,'디테일 1 라벨','DETAIL 01',40,360,130,38,14),
  T('디테일 1 설명',d.details[0],80,920,700,56,{size:19,weight:500,color:p.ink,lh:1.6}),
  ph(p,'디테일 2 사진',0,1030,860,560,'DETAIL 02'),
  pill(p,'디테일 2 라벨','DETAIL 02',40,1050,130,38,14),
  T('디테일 2 설명',d.details[1],80,1610,700,56,{size:19,weight:500,color:p.ink,lh:1.6})]);},
 usage(p,d){const L=[...head(p,'HOW TO USE','활용 예시','이렇게 활용해 보세요',140)];
  d.usage.forEach((t,i)=>{const x=70+(i%2)*380,y=330+Math.floor(i/2)*460;
   L.push(ph(p,`활용 ${i+1} 사진`,x,y,340,340,`USE 0${i+1}`));
   L.push(T(`활용 ${i+1} 설명`,t,x,y+360,340,40,{size:18,weight:600,color:p.ink}));});
  return C('활용 예시',1220,p.pale,L);},
 /* 사용방법 A: 큰 사진 + 번호 목록 (01~05) */
 howtoList(p,d){const steps=howto(d),L=[...head(p,'HOW TO USE','사용방법',null,140),ph({...p,...DARK_PH},'사용방법 사진',80,300,700,480,'HOW TO USE IMAGE')];
  steps.forEach((t,i)=>{const y=840+i*76;
   L.push(T(`${i+1}단계 번호`,String(i+1).padStart(2,'0'),100,y,60,34,{size:21,weight:800,color:p.accent,align:'left'}));
   L.push(T(`${i+1}단계 설명`,t,170,y+3,590,34,{size:17,weight:400,color:p.ink,align:'left'}));
   L.push(Ln(`${i+1}단계 구분선`,80,y+56,700,1,p.line));});
  return C('사용방법 · 목록형',1300,'#FFFFFF',L);},
 /* 사용방법 B: 배경 사진 위에 흰 글씨 */
 howtoOverlay(p,d){const steps=howto(d),L=[ph({...p,...BG_PH},'배경 사진',0,0,860,1300,'BACKGROUND IMAGE'),...head(p,'HOW TO USE','사용방법',null,170,true)];
  steps.forEach((t,i)=>{const y=820+i*80;
   L.push(T(`${i+1}단계 번호`,String(i+1).padStart(2,'0'),120,y,60,34,{size:21,weight:800,color:p.accent==='#1A1A1A'?'#FFFFFF':p.accent,align:'left'}));
   L.push(T(`${i+1}단계 설명`,t,190,y+3,560,34,{size:17,weight:500,color:'#FFFFFF',align:'left'}));
   L.push(Ln(`${i+1}단계 구분선`,100,y+58,660,1,'rgba(255,255,255,.45)'));});
  return C('사용방법 · 배경 사진형',1300,'#3A3A3A',L);},
 /* 사용방법 C: 2열 사진 그리드 + 번호 */
 howtoGrid(p,d){const steps=[...howto(d),'완성! 상품을 담아 활용해 보세요.'].slice(0,6),L=[...head(p,'HOW TO USE','사용 / 조립 방법','순서대로 따라 하면 누구나 쉽게 완성할 수 있어요',140)];
  steps.forEach((t,i)=>{const x=70+(i%2)*380,y=340+Math.floor(i/2)*420;
   L.push(ph(p,`${i+1}단계 사진`,x,y,340,260,`STEP 0${i+1}`));
   L.push(T(`${i+1}단계 번호`,String(i+1).padStart(2,'0'),x,y+278,340,30,{size:19,weight:800,color:p.accent}));
   L.push(T(`${i+1}단계 설명`,t,x+10,y+312,320,56,{size:15,weight:400,color:p.sub,lh:1.5}));});
  return C('사용방법 · 그리드형',1660,'#FFFFFF',L);},
 /* 사용방법 D: 번호 배지 목록 + 회색 안내 박스 */
 stepsBadge(p,d){const steps=howto(d).slice(0,3),L=[...head(p,'GUIDE','이용 안내',null,140)];
  steps.forEach((t,i)=>{const y=300+i*54;
   L.push(S(`${i+1}번 배지`,'rect',110,y,30,30,{fill:p.ink,text:String(i+1),color:'#FFFFFF',size:14}));
   L.push(T(`${i+1}번 안내`,t,156,y+2,600,30,{size:17,weight:500,color:p.ink,align:'left'}));});
  steps.forEach((t,i)=>{const y=520+i*300;
   L.push(ph(p,`${i+1}번 안내 사진`,80,y,700,250,`GUIDE 0${i+1}`));
   L.push(S(`${i+1}번 박스 배지`,'rect',100,y+20,32,32,{fill:p.accent,text:String(i+1),color:p.on,size:14}));});
  return C('이용 안내 · 단계형',1500,p.pale,L);},
 process(p,d){const L=[...head(p,'ORDER PROCESS','주문 제작 과정',null,140)];
  d.process.forEach(([t,desc],i)=>{const c=130+i*200;
   L.push(S(`단계 ${i+1}`,'circle',c-56,290,112,112,{fill:i===0?p.accent:'#FFFFFF',stroke:i===0?p.accent:p.line,sw:2,text:`STEP\n0${i+1}`,color:i===0?p.on:p.ink,size:17,ls:1}));
   if(i<3)L.push(S('단계 화살표','chevron',c+80,334,26,26,{fill:'#C8C8C8'}));
   L.push(T(`단계 ${i+1} 제목`,t,c-90,430,180,34,{size:19,weight:700,color:p.ink}));
   L.push(T(`단계 ${i+1} 설명`,desc,c-90,470,180,80,{size:15,weight:400,color:p.sub,lh:1.55}));});
  return C('주문 제작 과정',680,'#FFFFFF',L);},
 info(p,d){return {id:id(),type:'table',name:'제품 정보 (INFO)',columns:['구분','상세 내용'],rows:d.info,style:'minimal',fontSize:19,pad:16,columnWidths:[200,520],headerEdgeWidth:2,bottomEdgeWidth:2,footnote:'※ 실제 판매 상품 정보에 맞게 수정해 주세요.',tableWidth:0};},
 notice(p,d){return C('주의사항',840,p.pale,[
  ...head(p,'NOTICE','꼭 확인해 주세요',null,140),
  Ln('구분선',400,250,60,3,p.accent),
  T('주의사항 목록',d.notice.map(v=>'· '+v).join('\n'),90,300,680,460,{size:17,weight:400,color:'#555555',align:'left',lh:1.9})]);},
 closing(p,d){return C('마무리',720,'#FFFFFF',[
  T('마무리 제목','THANK YOU',60,170,740,60,{size:44,weight:800,ls:6,color:p.ink}),
  T('마무리 문구',d.closing,90,255,680,100,{size:19,weight:400,color:p.sub,lh:1.7}),
  S('문의 버튼','pill',300,410,260,60,{fill:p.accent,text:'상품 문의하기  →',color:p.on,size:18}),
  T('브랜드명','BRAND NAME',60,560,740,30,{size:15,weight:600,ls:6,color:p.sub})]);}
};

/* ---------- 팔레트: 공통 화이트/그레이 + 템플릿별 포인트 원색 ---------- */
const base={ink:'#1A1A1A',sub:'#8C8C8C',pale:'#F5F5F5',line:'#E2E2E2',ph:'#E6E6E6',phInk:'#A3A3A3',on:'#FFFFFF'};
const P={
 yellow:{...base,accent:'#FF5B14'},          // 오렌지
 kraft:{...base,accent:'#FFC400',on:'#1A1A1A'}, // 옐로
 gray:{...base,accent:'#0A6CFF'},            // 블루
 pink:{...base,accent:'#FF3D7F'},            // 핑크
 navy:{...base,accent:'#E5262B'},            // 레드
 green:{...base,accent:'#00B86B'},           // 그린
 blue:{...base,accent:'#2E3BFF'},            // 코발트
 red:{...base,accent:'#7B3CFF'}              // 퍼플
};
const commonProcess=[['상담 · 견적','사이즈·수량·인쇄\n사양을 알려주세요'],['시안 확인','디자인 시안을\n확인·수정합니다'],['제작','인쇄·후가공·\n조립을 진행합니다'],['출고','검수 후 안전하게\n포장해 발송합니다']];
const commonNotice=['모니터 환경에 따라 실제 색상과 차이가 있을 수 있습니다.','사이즈는 내경 기준이며 측정 방법에 따라 1~3mm 오차가 있을 수 있습니다.','주문 제작 상품은 제작이 시작된 후 취소 및 변경이 어렵습니다.','습기와 직사광선을 피해 평평한 곳에 보관해 주세요.','대량 주문 및 맞춤 인쇄는 고객센터로 문의해 주세요.'];
const SPACER=120; // 블록 사이 기본 여백(px)

/* ---------- 템플릿 정의 ---------- */
const defs=[
 {id:'g-basic',category:'G형상자 통합',title:'G형 상자 · 기본 상세형',desc:'화이트 바탕 + 오렌지 포인트. 메인 → 체크포인트 → 포인트 3 → 조립 방법 → 사이즈 표의 정석 구성.',tags:['G형','택배상자','골판지','기본형'],pal:'yellow',rank:1,
  order:['hero','intro','checkpoint','point0','point1','point2','howtoList','sizeGuide','sizeTable','colors','details','process','info','notice','closing'],
  data:{tag:'G형 상자',title:'튼튼하고 깔끔한\nG형 기본 상자',sub:'포장부터 배송까지, 한 번에 해결하는 데일리 박스',intro:['매일 쓰는 포장을 더 쉽고 단단하게','조립이 간편하고 적재가 쉬운 G형 구조로\n소량부터 대량 발송까지 안정적으로 사용할 수 있습니다.'],
   checkSub:'구매 전 꼭 확인하세요',checks:['테이프 한 번으로\n끝나는 간편 조립','충격에 강한\n이중 골판지','적재가 쉬운\n각진 구조','사이즈별\n대량 구매 할인'],
   points:[['빠른 조립, 간편한 포장','접는 선을 따라 접고 테이프만 붙이면 완성.\n바쁜 출고 시간을 줄여 줍니다.'],['단단한 골판지 소재','B골·E골 선택 가능. 내용물에 맞는\n강도로 안전하게 배송할 수 있습니다.'],['다양한 사이즈 구성','소형부터 대형까지 상품에 딱 맞는\n사이즈를 골라 쓰세요.']],
   sizes:[['1호','220','190','90','액세서리 · 소품'],['2호','270','180','150','화장품 세트'],['3호','340','250','210','의류 · 잡화'],['4호','410','310','280','생활용품'],['5호','480','380','340','대형 묶음 배송']],
   colors:[['크라프트','#B88A5A','기본 갈색'],['화이트','#F4F2EE','깔끔한 흰색'],['블랙','#2A2A2A','고급스러운 검정']],
   details:['깔끔하게 재단된 모서리와 단면','접는 선이 정확해 조립이 쉬운 날개 구조'],
   process:commonProcess,info:[['상품명','G형 기본 상자'],['재질','골판지 (B골 / E골)'],['규격','1호 ~ 5호 (상세 사이즈 표 참고)'],['인쇄','무지 / 1도 로고 인쇄 가능'],['최소 주문','50장'],['제조국','대한민국']],notice:commonNotice,closing:'오늘도 정성껏 포장한 마음이\n고객님께 잘 전해지길 바랍니다.'}},
 {id:'g-size',category:'G형상자 통합',title:'G형 상자 · 사이즈 비교형',desc:'화이트 바탕 + 옐로 포인트. 사이즈 가이드·표를 앞쪽에 두고 조립 순서를 그리드로 안내.',tags:['G형','사이즈','규격표','택배'],pal:'kraft',rank:4,
  order:['hero','sizeGuide','sizeTable','sizePhotoGrid','checkpoint','point0','point1','howtoGrid','usage','details','process','info','notice','closing'],
  data:{tag:'G형 상자 통합',title:'내 상품에 딱 맞는\nG형 상자 사이즈',sub:'12가지 규격을 한눈에 비교하고 선택하세요',
   checkSub:'사이즈 고르는 방법',checks:['상품 크기 +\n여유 10~20mm','완충재 공간까지\n함께 계산','택배사 규격\n(세 변의 합) 확인','합포장 수량\n미리 정하기'],
   points:[['사이즈별 동일한 품질','작은 상자부터 큰 상자까지\n같은 소재와 공정으로 제작합니다.'],['맞춤 사이즈 제작','원하는 규격을 알려주시면\nmm 단위로 맞춤 제작해 드립니다.']],
   sizes:[['S-1','150','100','80','소형 액세서리'],['S-2','200','150','100','소형 잡화'],['M-1','250','200','150','화장품 · 식품'],['M-2','300','220','180','의류 1~2벌'],['L-1','350','280','230','생활용품'],['L-2','420','320','300','묶음 배송'],['XL','500','400','350','대형 상품']],
   usage:['온라인 쇼핑몰 택배 발송','매장 재고 보관 · 정리','이사 · 짐 정리용','합포장 묶음 배송'],
   details:['모서리까지 단단한 골판지 구조','손잡이 타공 옵션 선택 가능'],
   process:commonProcess,info:[['상품명','G형 상자 통합 (사이즈별)'],['재질','골판지 (B골 / E골 / BB골)'],['규격','S-1 ~ XL, 맞춤 제작 가능'],['인쇄','무지 / 로고 인쇄'],['최소 주문','사이즈별 30장'],['제조국','대한민국']],notice:commonNotice,closing:'상품에 꼭 맞는 사이즈로\n배송비와 포장재를 함께 아껴 보세요.'}},
 {id:'window-minimal',category:'투명창 상자',title:'투명창 상자 · 미니멀형',desc:'화이트·그레이 + 블루 포인트. 넉넉한 여백으로 투명창의 장점을 강조.',tags:['투명창','PET','미니멀','디저트'],pal:'gray',rank:2,
  order:['hero','intro','window','point0','point1','point2','howtoOverlay','sizePhoto','colors','usage','info','notice','closing'],
  data:{tag:'투명창 상자',title:'보여서 더 예쁜\n투명창 상자',sub:'상자를 열지 않아도 상품이 먼저 말을 거는 포장',intro:['깔끔한 디자인, 선명한 투명창','PET 투명창으로 내용물이 그대로 보여\n매장 진열과 선물 포장에 모두 잘 어울립니다.'],
   window:['선명한 PET 창으로 상품을 그대로','스크래치에 강한 고투명 PET 필름을 사용해\n상품의 색감과 디테일을 깨끗하게 보여 줍니다.\n창의 모양과 크기는 원하는 대로 변경할 수 있습니다.'],
   points:[['선명한 고투명 PET','뿌옇지 않은 고투명 필름으로\n상품이 가장 예쁘게 보입니다.'],['원하는 창 모양 선택','사각 · 원형 · 하트 등\n브랜드에 맞는 창 모양을 고르세요.'],['진열에 강한 구조','바닥이 튼튼한 구조로\n매장 진열 시에도 형태가 유지됩니다.']],
   sizes:[['미니','90','90','60','마카롱 · 초콜릿'],['스몰','120','120','80','쿠키 · 소품'],['미디움','180','130','100','디저트 세트'],['라지','240','180','120','선물 세트']],
   colors:[['화이트','#FFFFFF','기본'],['크라프트','#C29A6B','내추럴'],['그레이','#9AA3AD','모던'],['블랙','#262626','프리미엄']],
   usage:['디저트 · 베이커리 포장','수제 비누 · 캔들','액세서리 선물 포장','매장 진열용 패키지'],
   process:commonProcess,info:[['상품명','투명창 상자'],['재질','아이보리지 350g + PET 투명창'],['규격','미니 ~ 라지 (사이즈 표 참고)'],['인쇄','무지 / 로고 인쇄 / 박 가공'],['최소 주문','100장'],['제조국','대한민국']],notice:['PET 창 표면의 보호 필름은 사용 전 제거해 주세요.',...commonNotice.slice(0,4)],closing:'보는 순간 기대되는 포장으로\n상품의 첫인상을 완성하세요.'}},
 {id:'window-gift',category:'투명창 상자',title:'투명창 상자 · 선물 포장형',desc:'화이트·그레이 + 핑크 포인트. 선물 포장 안내와 디테일 컷이 풍부한 구성.',tags:['투명창','선물','파스텔','기념일'],pal:'pink',rank:6,
  order:['hero','checkpoint','window','point0','point1','details','stepsBadge','usage','sizeTable','process','notice','closing'],
  data:{howto:['상자를 펼쳐 바닥을 조립해 주세요.','선물을 넣고 투명창 방향을 맞춰 주세요.','리본이나 스티커로 마무리해 주세요.'],tag:'투명창 선물 상자',title:'마음까지 보이는\n투명창 선물 상자',sub:'기념일, 답례품, 작은 감사 인사에 꼭 맞는 패키지',
   checkSub:'선물하기 좋은 이유',checks:['열기 전부터\n보이는 설렘','리본 · 스티커와\n잘 어울리는 디자인','답례품 대량\n포장도 간편','파스텔 컬러\n4종 구성'],
   window:['상자 위로 보이는 선물','투명창 너머로 보이는 선물이\n받는 순간의 설렘을 두 배로 만들어 줍니다.'],
   points:[['리본까지 예쁜 패키지','리본 · 태그 · 스티커를 더해\n나만의 선물 포장을 완성하세요.'],['답례품 대량 포장','접어서 보관하고 필요할 때 조립해\n대량 답례품도 손쉽게 준비합니다.']],
   details:['둥근 모서리의 부드러운 창 재단','은은한 파스텔 컬러 코팅'],
   usage:['생일 · 기념일 선물','결혼식 · 돌잔치 답례품','수제 간식 선물','플라워 · 소품 포장'],
   sizes:[['S','100','100','70','캔디 · 초콜릿'],['M','150','150','90','쿠키 · 디저트'],['L','200','150','110','소품 · 화장품']],
   process:commonProcess,notice:commonNotice,closing:'작은 상자에 담은 큰 마음이\n소중한 분께 잘 전해지길 바랍니다.'}},
 {id:'sabari-premium',category:'싸바리 상자',title:'싸바리 상자 · 프리미엄형',desc:'화이트·그레이 + 레드 포인트. 구조 안내와 디테일 컷으로 완성도를 보여주는 구성.',tags:['싸바리','하드박스','프리미엄','선물세트'],pal:'navy',rank:3,
  order:['hero','intro','checkpoint','structure','point0','point1','point2','details','howtoList','sizeTable','colors','process','info','notice','closing'],
  data:{howto:['뚜껑을 위로 천천히 들어 열어 주세요.','내부 트레이에 제품을 맞춰 넣어 주세요.','완충지나 리본으로 빈 공간을 채워 주세요.','뚜껑을 모서리에 맞춰 덮어 주세요.','쇼핑백이나 포장지로 마무리하면 완성!'],tag:'싸바리 상자',title:'품격을 담는\n프리미엄 싸바리 상자',sub:'단단한 하드보드에 고급 용지를 감싼 하이엔드 패키지',intro:['손으로 감싸 완성하는 고급 패키지','두꺼운 합지 위에 고급 용지를 정교하게 감싸\n오래 보관해도 변형이 적은 프리미엄 상자입니다.'],
   checkSub:'프리미엄의 기준',checks:['2mm 고밀도\n하드보드','고급 수입지\n랩핑 마감','금 · 은박\n로고 가공','맞춤 내부\n트레이 제작'],
   structure:{sub:'뚜껑 · 몸통 · 내부 구성을 확인하세요',items:[['뚜껑','하드보드에 용지를\n감싸 단단하고\n각이 살아 있습니다.'],['몸통','깊이에 맞춰 제작해\n흔들림 없이\n제품을 보호합니다.'],['내부 트레이','폼 · 지기 트레이로\n제품을 고정하는\n맞춤 구성.']]},
   points:[['정교한 랩핑 마감','모서리까지 주름 없이 감싸\n손에 닿는 촉감부터 다릅니다.'],['박 · 형압 후가공','금박 · 은박 · 형압으로\n로고를 고급스럽게 표현합니다.'],['오래 간직하는 상자','버리지 않고 보관함으로 다시 쓰는\n튼튼한 구조입니다.']],
   details:['주름 없이 감싼 모서리 마감','금박 로고와 형압 디테일'],
   sizes:[['소','150','150','60','주얼리 · 시계'],['중','250','200','80','화장품 세트'],['대','350','250','100','와인 · 선물세트'],['특대','420','300','120','명절 선물세트']],
   colors:[['네이비','#1F2A3C','시그니처'],['버건디','#6E2233','클래식'],['블랙','#1A1A1A','모던'],['아이보리','#EFE8DA','내추럴']],
   process:commonProcess,info:[['상품명','프리미엄 싸바리 상자'],['재질','합지 2mm + 수입 고급지 랩핑'],['구성','뚜껑 + 몸통 (+ 내부 트레이 선택)'],['후가공','금박 / 은박 / 형압 / 부분 UV'],['최소 주문','100개'],['제조국','대한민국']],notice:['수작업 공정 특성상 미세한 차이가 있을 수 있습니다.',...commonNotice.slice(0,4)],closing:'정성으로 감싼 상자가\n브랜드의 가치를 오래 기억하게 합니다.'}},
 {id:'sabari-magnet',category:'싸바리 상자',title:'싸바리 상자 · 자석 브랜드형',desc:'화이트·그레이 + 그린 포인트. 자석 개폐 구조와 사용방법을 사진 위에 안내.',tags:['싸바리','자석','브랜드','기프트'],pal:'green',rank:7,
  order:['hero','intro','structure','point0','point1','howtoOverlay','usage','colors','details','sizePhotoGrid','info','notice','closing'],
  data:{howto:['덮개 앞쪽을 살짝 당겨 자석을 열어 주세요.','내부에 제품과 완충지를 넣어 주세요.','리본 손잡이 옵션은 안쪽으로 정리해 주세요.','덮개를 내리면 딸깍 자석으로 고정됩니다.','스티커나 띠지로 브랜드를 표현해 보세요.'],tag:'자석 싸바리 상자',title:'열고 닫는 순간까지\n특별한 자석 상자',sub:'딸깍, 부드럽게 닫히는 자석 개폐형 브랜드 패키지',intro:['브랜드 경험을 완성하는 언박싱','자석이 내장된 덮개가 부드럽게 닫혀\n열고 닫는 모든 순간이 브랜드 경험이 됩니다.'],
   structure:{sub:'자석 개폐형 구조',items:[['덮개','자석 내장으로\n딸깍 닫히는\n일체형 덮개.'],['몸통','하드보드 랩핑으로\n형태가 오래\n유지됩니다.'],['리본 · 끈','열기 쉬운 리본\n손잡이 옵션을\n추가할 수 있습니다.']]},
   points:[['부드러운 자석 개폐','강한 자력으로 흔들려도 열리지 않고\n여닫기는 부드럽습니다.'],['재사용하는 보관함','선물 후에도 수납함으로 다시 쓰는\n오래가는 패키지입니다.']],
   usage:['브랜드 기프트 세트','화장품 · 향수 패키지','기업 VIP 선물','굿즈 · 한정판 패키지'],
   colors:[['포레스트','#2F3F33','시그니처'],['세이지','#9DB19E','소프트'],['샌드','#D9CBB0','내추럴']],
   details:['덮개 안쪽에 숨겨진 자석 구조','리본 손잡이 옵션 디테일'],
   sizes:[['A4형','310','230','50','문서 · 카탈로그'],['스퀘어','200','200','80','화장품 세트'],['와이드','350','220','90','기프트 세트']],
   info:[['상품명','자석 싸바리 상자'],['재질','합지 1.5~2mm + 고급지 랩핑'],['개폐 방식','자석 내장 덮개형'],['옵션','리본 손잡이 / 내부 트레이'],['최소 주문','100개'],['제조국','대한민국']],notice:commonNotice,closing:'열 때마다 기분 좋은 상자로\n브랜드를 오래 기억하게 하세요.'}},
 {id:'single-print',category:'단상자',title:'단상자 · 인쇄 제작형',desc:'화이트·그레이 + 코발트 포인트. 인쇄 사양과 제작 단계를 상세히 안내.',tags:['단상자','인쇄','화장품','식품'],pal:'blue',rank:5,
  order:['hero','intro','checkpoint','point0','point1','point2','stepsBadge','sizeGuide','sizeTable','process','info','notice','closing'],
  data:{howto:['원하는 사이즈와 용지를 선택해 주세요.','인쇄 데이터(AI)를 보내 주세요.','시안과 색상을 확인해 주세요.'],tag:'단상자 제작',title:'브랜드를 담는\n인쇄 단상자',sub:'화장품 · 식품 · 건강기능식품 패키지를 원하는 디자인으로',intro:['한 장의 종이로 완성하는 패키지','접착 한 번으로 조립되는 단상자는\n가볍고 인쇄 표현력이 뛰어나 다양한 상품에 쓰입니다.'],
   checkSub:'단상자 제작 체크리스트',checks:['용지 종류와\n평량 선택','4도 인쇄 ·\n별색 표현','코팅 · 박 ·\n형압 후가공','구조(삽입형 ·\n날개형) 선택'],
   points:[['선명한 옵셋 인쇄','브랜드 컬러를 정확하게 표현하는\n고품질 4도 인쇄를 적용합니다.'],['다양한 후가공','무광 · 유광 코팅, 박, 형압, 부분 UV로\n패키지에 포인트를 더하세요.'],['소량부터 대량까지','테스트용 소량 제작부터\n대량 생산까지 대응합니다.']],
   sizes:[['립 · 마스카라','30','30','120','슬림 단상자'],['앰플','45','45','110','앰플 · 세럼'],['크림','70','70','70','크림 · 자'],['스틱 파우치','90','40','160','식품 스틱'],['세트형','160','110','45','세트 구성']],
   process:commonProcess,info:[['상품명','인쇄 단상자'],['재질','아이보리 / SC마닐라 / 크라프트지'],['인쇄','4도 옵셋 / 별색'],['후가공','코팅 / 박 / 형압 / 부분 UV'],['최소 주문','500장'],['제조국','대한민국']],notice:['인쇄 데이터는 일러스트(AI) 파일로 보내 주세요.','인쇄 색상은 용지에 따라 모니터와 차이가 있을 수 있습니다.',...commonNotice.slice(2,5)],closing:'브랜드의 첫인상을 결정하는 패키지,\n함께 만들어 드립니다.'}},
 {id:'giftset-season',category:'선물세트 포장',title:'명절 선물세트 · 시즌 기프트형',desc:'화이트·그레이 + 퍼플 포인트. 구성품 안내와 포장 순서 중심.',tags:['선물세트','명절','시즌','기업선물'],pal:'red',rank:8,
  order:['hero','checkpoint','structure','point0','point1','details','howtoGrid','usage','sizePhoto','process','notice','closing'],
  data:{tag:'명절 선물세트 포장',title:'마음을 전하는\n시즌 선물세트 상자',sub:'설 · 추석 · 연말 선물을 더 돋보이게 하는 패키지',
   checkSub:'선물세트 포장 포인트',checks:['구성품에 맞춘\n내부 칸막이','손잡이 · 쇼핑백\n세트 구성','기업 로고\n맞춤 인쇄','대량 주문\n일정 관리'],
   structure:{sub:'세트 구성 안내',items:[['겉상자','시즌 컬러 인쇄로\n분위기를 살린\n선물 상자.'],['칸막이','구성품이 흔들리지\n않도록 맞춤\n칸막이를 넣습니다.'],['쇼핑백','같은 디자인의\n쇼핑백으로\n세트를 완성합니다.']]},
   points:[['구성품 맞춤 칸막이','병 · 캔 · 파우치 등 구성품에 맞춰\n안전하게 고정합니다.'],['기업 단체 주문','로고 인쇄와 대량 납품 일정을\n함께 관리해 드립니다.']],
   details:['고급스러운 시즌 컬러 인쇄','구성품을 고정하는 내부 칸막이'],
   usage:['명절 선물세트','연말 기업 선물','과일 · 정육 선물 포장','한과 · 전통 식품 세트'],
   sizes:[['2구 세트','260','140','90','병 2개 구성'],['3구 세트','340','160','90','병 3개 구성'],['6구 세트','300','200','80','캔 · 파우치'],['박스형','380','280','120','과일 · 혼합 세트']],
   process:commonProcess,notice:['명절 시즌에는 제작 기간이 길어질 수 있으니 미리 주문해 주세요.',...commonNotice.slice(0,4)],closing:'한 해의 감사한 마음을\n정성스러운 선물로 전하세요.'}}
];


function build(tid){
 const def=defs.find(d=>d.id===tid);if(!def)return [];
 const p=P[def.pal],d=def.data,out=[];let n=0;
 def.order.forEach((k,i)=>{
  const b=/^point[0-9]$/.test(k)?sec.point(p,d,Number(k.slice(5))):sec[k](p,d);
  if(b.type==='designCanvas')b.name=`${String(++n).padStart(2,'0')} · ${b.name}`;
  if(i>0)out.push({id:id(),type:'spacer',name:'블록 간 여백',height:SPACER});
  out.push(b);
 });
 return out;
}
/* 편집 화면에서 섹션 하나만 추가할 때 사용 (예: 사진 + 사이즈 표) */
function section(key,pal='gray',data){
 const p=P[pal]||P.gray,d=data||defs[0].data;
 const b=sec[key]?.(p,d);return b||null;
}
window.DF202BoxTemplates={defs,build,section,palettes:P};
})();
