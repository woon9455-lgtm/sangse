/* DetailFlow v2.2.0 — 블록 단위 템플릿: 메인 배너 · 배송 배너 · 사이즈표 · 리뷰.
   하나의 블록(또는 제목 + 표)을 여러 디자인으로 제공합니다. 템플릿 찾기에서 골라 현재 작업 탭에 추가합니다.
   사진 자리는 분위기 색감의 그라데이션 placeholder 이며, 더블클릭하면 내 사진으로 바꿀 수 있습니다. */
(()=>{
'use strict';
const W=860;
const id=()=>`t3${Math.random().toString(36).slice(2,10)}${Date.now().toString(36).slice(-3)}`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const svgUrl=svg=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
const base={rotation:0,opacity:100,cropZoom:100,cropX:0,cropY:0,cropRotation:0};

/* ---------- 레이어 도우미 ---------- */
function T(name,text,x,y,w,h,o={}){
 return {id:id(),type:'text',name,text,x,y,w,h,rotation:0,fontFamily:o.font||'default',fontSize:o.size||24,fontWeight:o.weight||500,color:o.color||'#1A1A1A',align:o.align||'center',lineHeight:o.lh||1.4,letterSpacing:o.ls||0,underline:false,textIndent:0,richHtml:''};
}
function S(name,kind,x,y,w,h,o={}){
 const fill=o.fill||'#FFFFFF';
 return {id:id(),type:'shape',name,shape:kind,text:o.text||'',x,y,w,h,rotation:o.rot||0,fill,noFill:!!o.noFill,stroke:o.stroke||fill,strokeWidth:o.sw||0,padding:o.pad||0,fontFamily:o.font||'default',fontSize:o.size||20,fontWeight:o.weight||700,color:o.color||'#FFFFFF',align:'center',lineHeight:o.lh||1.35,letterSpacing:o.ls||0,underline:false,textIndent:0,richHtml:''};
}
/* 얇은 선 (편집기 최소 높이 24px 제한을 피하는 투명 SVG) */
function Ln(name,x,y,w,t,color,rot=0){
 const H=24;return {id:id(),type:'image',name,src:svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${H}" viewBox="0 0 ${w} ${H}"><rect x="0" y="${(H-t)/2}" width="${w}" height="${t}" rx="${Math.min(t/2,6)}" fill="${color}"/></svg>`),...base,x,y:y+t/2-H/2,w,h:H,rotation:rot};
}
/* 사진 자리: 그라데이션 없는 단색 박스 + 얇은 사진 아이콘 (미니멀) */
const TONES={ /* [바탕, 아이콘·글자] */
 light:['#EEEEEE','#ABABAB'],beige:['#EEEEEE','#ABABAB'],gray:['#EEEEEE','#ABABAB'],
 mid:['#E2E2E2','#A3A3A3'],stone:['#E2E2E2','#A3A3A3'],blush:['#E2E2E2','#A3A3A3'],
 deep:['#BDBDBD','#F2F2F2'],sage:['#BDBDBD','#F2F2F2'],warm:['#BDBDBD','#F2F2F2'],
 dark:['#333333','#777777'],charcoal:['#333333','#777777']
};
function mood(name,x,y,w,h,tone='light',label='PHOTO'){
 const [bg,ink]=TONES[tone]||TONES.light;
 const s=Math.max(.5,Math.min(1.3,Math.min(w,h)/320)),ic=Math.round(44*s),fs=Math.round(15*s),fs2=Math.round(12*s);
 const cy=h/2-ic*.4;
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>`+
  `<g transform="translate(${w/2-ic/2} ${cy-ic*.5}) scale(${ic/44})" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"><rect x="1" y="3" width="42" height="32" rx="3"/><circle cx="14" cy="14" r="4"/><path d="M3 32l12-11 8 7 6-5 13 11"/></g>`+
  `<text x="${w/2}" y="${cy+ic*.5+fs+8}" text-anchor="middle" font-family="Pretendard,'Malgun Gothic',sans-serif" font-size="${fs}" font-weight="600" letter-spacing="2" fill="${ink}">${esc(label)}</text>`+
  `<text x="${w/2}" y="${cy+ic*.5+fs+fs2+18}" text-anchor="middle" font-family="Pretendard,'Malgun Gothic',sans-serif" font-size="${fs2}" fill="${ink}">더블클릭하여 사진 교체</text></svg>`;
 return {id:id(),type:'image',name:name+' · 사진 자리',src:svgUrl(svg),placeholder:true,...base,x,y,w,h};
}
const C=(name,height,bg,layers)=>({id:id(),type:'designCanvas',name,canvasHeight:height,background:bg,layers:layers.filter(Boolean),selectedLayerId:null});
const head=(eng,ko,desc,y=130,o={})=>[
 T('섹션 영문 라벨',eng,60,y,740,26,{size:15,weight:600,ls:3,color:o.sub||'#8C8C8C'}),
 T('섹션 제목',ko,60,y+32,740,54,{size:38,weight:800,color:o.ink||'#1A1A1A'}),
 ...(desc?[T('섹션 설명',desc,90,y+98,680,34,{size:18,weight:400,color:o.sub||'#8C8C8C'})]:[])
];
const INK='#1A1A1A',SUB='#8C8C8C',PALE='#F5F5F5',LINE='#E2E2E2';

/* ---------- 메인 배너 (메인컷 + 텍스트) ---------- */
const mainBanners=[
 {id:'mb-serif',title:'세리프 타이틀 · 하단 사진형',desc:'영문 세리프 타이틀과 한 줄 카피, 넓은 사진 위 옵션 태그.',tags:['감성','리빙','가구','세리프'],
  build:()=>C('메인 배너 · 세리프 타이틀형',1580,'#FFFFFF',[
   T('상단 소문구','일상 속 여유를 더하는 작은 변화',60,150,740,30,{size:19,weight:400,color:SUB,font:'batang'}),
   T('영문 타이틀','Dining Table',40,192,780,110,{size:92,weight:400,color:INK,font:'georgia'}),
   Ln('구분선',230,330,400,1.5,LINE),
   T('서브 카피','거실에서 사용하기 딱 좋은 크기, 감성을 갖춘 식탁',60,356,740,34,{size:21,weight:500,color:'#555555'}),
   mood('메인 사진',0,460,860,1000,'beige','MAIN PHOTO'),
   ...['모던한 디자인','넉넉한 4인용','오래가는 원목'].map((t,i)=>S(`옵션 태그 ${i+1}`,'pill',105+i*230,1352,190,54,{noFill:true,stroke:'#FFFFFF',sw:1.6,text:t,color:'#FFFFFF',size:18,weight:600}))])},
 {id:'mb-fullbleed',title:'풀사진 · 상단 타이틀형',desc:'사진을 가득 채우고 위쪽에 큰 한글 타이틀 + 영문 서브.',tags:['식품','산지직송','풀사진'],
  build:()=>C('메인 배너 · 풀사진 상단 타이틀형',1500,'#FFFFFF',[
   mood('메인 사진',0,0,860,1500,'sage','MAIN PHOTO'),
   T('브랜드 라벨','❦  Farm',60,150,740,32,{size:21,weight:600,color:'#FFFFFF',ls:2}),
   T('메인 타이틀','신선한 산지직송 오이',40,200,780,84,{size:62,weight:800,color:'#FFFFFF'}),
   T('영문 서브','Fresh Cucumber',60,294,740,60,{size:44,weight:400,color:'#FFFFFF',font:'georgia'}),
   T('하단 문구','매일 수확한 신선함을\n그대로 담아 보내드립니다.',60,1300,740,90,{size:24,weight:500,color:'#FFFFFF',lh:1.6})])},
 {id:'mb-badges',title:'원형 배지 강조형',desc:'큰 2줄 타이틀과 하단 원형 배지 3개로 핵심 장점 강조.',tags:['식품','과일','배지','강조'],
  build:()=>{const acc='#E5482B';return C('메인 배너 · 원형 배지형',1500,'#FFFFFF',[
   mood('메인 사진',0,0,860,1500,'warm','MAIN PHOTO'),
   T('영문 라벨','Cherry Tomato',60,150,740,54,{size:40,weight:400,color:'#FFFFFF',font:'georgia'}),
   T('메인 타이틀','과육이 꽉 찬\n방울토마토',40,215,780,190,{size:70,weight:800,color:'#FFFFFF',lh:1.22}),
   ...[['9~10 Brix 이상','고당도 선별'],['얇은 껍질','최상급 품종'],['신선도 유지','당일 수확']].flatMap(([a,b],i)=>{const x=125+i*215;return [
    S(`배지 ${i+1}`,'circle',x,1180,180,180,{fill:'#FFFFFF'}),
    T(`배지 ${i+1} 위 문구`,a,x,1232,180,26,{size:16,weight:500,color:'#777777'}),
    T(`배지 ${i+1} 강조`,b,x,1264,180,34,{size:23,weight:800,color:acc})]})])}},
 {id:'mb-split',title:'상단 사진 · 하단 명조 카피형',desc:'사진 위 좌측 굵은 제품명, 아래 띠에 감성 명조 한 줄.',tags:['가전','제품명','명조'],
  build:()=>C('메인 배너 · 사진 + 하단 카피형',1500,PALE,[
   mood('메인 사진',0,0,860,1180,'stone','MAIN PHOTO'),
   T('브랜드명','브랜드 일렉트로닉스',80,150,700,40,{size:30,weight:700,color:INK,align:'left'}),
   T('제품명','로봇청소기\nR-1000',80,198,700,200,{size:80,weight:900,color:INK,align:'left',lh:1.08}),
   T('하단 카피','성능과 착한 가격 둘 다 잡았다',60,1270,740,52,{size:36,weight:500,color:INK,font:'batang'}),
   Ln('하단 선',180,1360,500,1.5,'#BDBDBD')])},
 {id:'mb-dark-point',title:'다크 포인트 · 원형 키워드형',desc:'어두운 사진 위 Point 라벨, 흰 타이틀, 외곽선 원형 키워드.',tags:['프리미엄','다크','가구','포인트'],
  build:()=>C('메인 배너 · 다크 포인트형',1500,'#2B2B2B',[
   mood('메인 사진',0,0,860,1500,'charcoal','MAIN PHOTO'),
   S('포인트 라벨','pill',360,150,140,46,{noFill:true,stroke:'#FFFFFF',sw:1.5,text:'Point 01',color:'#FFFFFF',size:18,weight:500,font:'georgia'}),
   T('메인 타이틀','베를린 전시에서 호평을 받은\n인정받은 디자인',40,228,780,140,{size:46,weight:800,color:'#FFFFFF',lh:1.38}),
   T('서브 문구','유럽 가구 박람회에서 많은 호평을 받은\n디테일의 차이를 직접 확인해 보세요.',90,392,680,70,{size:19,weight:400,color:'#CFCFCF',lh:1.65}),
   ...['가장 사랑받는\n의자 디자인','접합 자국 없는\n깔끔함','공간에\n녹아드는 디자인'].map((t,i)=>S(`키워드 원 ${i+1}`,'circle',70+i*245,1110,230,230,{noFill:true,stroke:'#FFFFFF',sw:1.5,text:t,color:'#FFFFFF',size:20,weight:600,lh:1.5}))])},
 {id:'mb-question',title:'문제 제기 · 느낌표형',desc:'느낌표 아이콘과 큰 질문형 카피로 시선을 붙잡는 오프닝.',tags:['문제제기','공감','카피'],
  build:()=>C('메인 배너 · 문제 제기형',1500,PALE,[
   S('느낌표','circle',398,150,64,64,{fill:'#2A2A2A',text:'!',color:'#FFFFFF',size:32,weight:800}),
   T('메인 카피','이제는\n“우리 제품으로 해결했어요”\n라는 말을 적어 주세요',40,250,780,230,{size:44,weight:800,color:'#1E1E1E',lh:1.45}),
   T('서브 문구','고객이 겪던 불편을 한 문장으로 짚어 주면 공감이 시작됩니다',60,500,740,32,{size:18,weight:400,color:SUB}),
   mood('메인 사진',0,600,860,900,'warm','MAIN PHOTO')])},
 {id:'mb-fade-point',title:'사진 · 하단 포인트 설명형',desc:'넓은 사진 아래 Point 라벨 · 제목 · 설명을 왼쪽 정렬로.',tags:['뷰티','화장품','포인트'],
  build:()=>C('메인 배너 · 포인트 설명형',1420,'#FFFFFF',[
   mood('메인 사진',0,0,860,920,'gray','MAIN PHOTO'),
   T('포인트 라벨','Point 01',80,1010,700,34,{size:24,weight:600,color:'#666666',align:'left',font:'georgia'}),
   T('포인트 제목','출근의 불쾌함도 날려버릴\n깔끔하고 촉촉한 보습감',80,1058,700,140,{size:46,weight:800,color:INK,align:'left',lh:1.36}),
   T('포인트 설명','아침에 살짝 발라주기만 하면,\n출근부터 점심을 넘어 유지되는 보습감',80,1218,700,84,{size:22,weight:400,color:'#555555',align:'left',lh:1.65})])},
 {id:'mb-icons',title:'타이틀 · 아이콘 특징형',desc:'큰 제목과 사진, 검은 원형 아이콘 3개로 특징을 정리.',tags:['특징','아이콘','친환경'],
  build:()=>C('메인 배너 · 아이콘 특징형',1540,'#FFFFFF',[
   T('영문 라벨','CERTIFIED PRODUCT',60,140,740,26,{size:15,weight:600,ls:3,color:SUB}),
   T('메인 타이틀','친환경 인증 받은\n테이크아웃 컵',40,176,780,150,{size:52,weight:800,color:INK,lh:1.3}),
   T('서브 문구','인증과 함께 확실한 품질을 약속합니다',60,342,740,32,{size:20,weight:400,color:SUB}),
   mood('메인 사진',0,440,860,520,'gray','MAIN PHOTO'),
   ...[['◎','친환경 방수 코팅','친환경 코팅 방식으로 위생적이며 새지 않습니다.'],['≋','가벼운 보온 기능','따뜻한 음료의 온도를 오래 유지해 줍니다.'],['☀','아침부터 상쾌한','매일 아침 기분 좋게 시작하는 하루.']].flatMap(([ic,t,d],i)=>{const y=1040+i*140;return [
    S(`아이콘 ${i+1}`,'circle',130,y,90,90,{fill:INK,text:ic,color:'#FFFFFF',size:34}),
    T(`특징 ${i+1} 제목`,t,250,y+8,500,38,{size:27,weight:800,color:INK,align:'left'}),
    T(`특징 ${i+1} 설명`,d,250,y+52,500,30,{size:18,weight:400,color:'#666666',align:'left'})]})])}
];

/* ---------- 배송 배너 ---------- */
const shipping=[
 {id:'sh-steps',title:'당일 출고 · 3단계형',desc:'마감 시간 강조 + 주문 → 포장 → 출고 단계 안내.',tags:['당일출고','배송','단계'],
  build:()=>{const acc='#FF5B14';return C('배송 배너 · 당일 출고 단계형',800,'#FFFFFF',[
   T('영문 라벨','TODAY SHIPPING',60,110,740,26,{size:15,weight:600,ls:3,color:SUB}),
   T('메인 카피','오후 2시 이전 주문 시\n오늘 바로 출고!',40,145,780,130,{size:44,weight:800,color:INK,lh:1.35}),
   T('보조 문구','주말 · 공휴일 제외 / 재고 상황에 따라 변동될 수 있습니다',60,296,740,30,{size:17,weight:400,color:SUB}),
   ...[['주문','14:00까지\n결제 완료'],['포장','꼼꼼한\n안전 포장'],['출고','당일 발송\n평균 1~2일 도착']].flatMap(([t,d],i)=>{const x=115+i*240;return [
    S(`단계 ${i+1}`,'circle',x,390,150,150,{fill:i===0?acc:PALE,text:t,color:i===0?'#FFFFFF':INK,size:26,weight:800}),
    T(`단계 ${i+1} 설명`,d,x-20,566,190,64,{size:17,weight:500,color:'#666666',lh:1.5})]}),
   S('화살표 1','chevron',293,445,26,40,{fill:'#C9C9C9'}),S('화살표 2','chevron',533,445,26,40,{fill:'#C9C9C9'})])}},
 {id:'sh-free',title:'무료배송 강조형',desc:'큰 무료배송 배지와 배송사 · 출고 · 도착 3칸 정보.',tags:['무료배송','배송비','배너'],
  build:()=>{const acc='#2E3BFF';return C('배송 배너 · 무료배송 강조형',760,PALE,[
   T('영문 라벨','FREE DELIVERY',60,110,740,26,{size:15,weight:600,ls:3,color:SUB}),
   S('무료배송 배지','pill',270,150,320,96,{fill:acc,text:'무료배송',color:'#FFFFFF',size:42,weight:800}),
   T('조건','전 상품 3만원 이상 구매 시 무료배송',60,290,740,40,{size:28,weight:700,color:INK}),
   T('세부 안내','3만원 미만 배송비 3,000원 · 제주/도서산간 3,000원 추가',60,340,740,30,{size:17,weight:400,color:SUB}),
   S('정보 박스','rounded',100,430,660,170,{fill:'#FFFFFF',stroke:LINE,sw:1}),
   ...[['택배사','CJ대한통운'],['출고','평일 오후 2시 마감'],['도착','출고 후 1~2일']].flatMap(([a,b],i)=>{const x=100+i*220;return [
    T(`정보 ${i+1} 라벨`,a,x,470,220,28,{size:16,weight:600,color:SUB}),
    T(`정보 ${i+1} 값`,b,x,506,220,40,{size:21,weight:800,color:INK})]}),
   Ln('정보 구분선 1',270,515,110,1,LINE,90),Ln('정보 구분선 2',490,515,110,1,LINE,90)])}},
 {id:'sh-dark',title:'다크 · 아이콘 3칸형',desc:'어두운 바탕에 흰 카피, 외곽선 아이콘 3개.',tags:['빠른배송','다크','아이콘'],
  build:()=>{const acc='#00B86B';return C('배송 배너 · 다크 아이콘형',760,'#1C1C1C',[
   T('영문 라벨','FAST & SAFE DELIVERY',60,110,740,26,{size:15,weight:600,ls:3,color:'#9A9A9A'}),
   T('메인 카피','평일 오후 3시까지 주문하면\n오늘 출발합니다',40,146,780,124,{size:40,weight:800,color:'#FFFFFF',lh:1.4}),
   Ln('포인트 선',400,300,60,3,acc),
   ...[['✓','당일 출고','오후 3시 이전 결제 건'],['▣','안전 포장','완충재 이중 포장'],['↺','간편 반품','수령 후 7일 이내']].flatMap(([ic,t,d],i)=>{const x=135+i*230;return [
    S(`아이콘 ${i+1}`,'circle',x+20,370,120,120,{noFill:true,stroke:'#FFFFFF',sw:1.5,text:ic,color:'#FFFFFF',size:34,weight:500}),
    T(`항목 ${i+1}`,t,x-20,516,200,32,{size:21,weight:800,color:'#FFFFFF'}),
    T(`항목 ${i+1} 설명`,d,x-20,554,200,28,{size:15,weight:400,color:'#9A9A9A'})]})])}},
 {id:'sh-table',title:'배송 안내 표형',desc:'배송 방법 · 비용 · 기간 · 마감 · 도서산간을 한눈에.',tags:['배송안내','정보','표'],
  build:()=>{const acc='#FF3D7F';const rows=[['배송 방법','택배 (CJ대한통운)'],['배송 비용','3,000원 / 3만원 이상 무료'],['배송 기간','결제 후 1~3일 (주말 · 공휴일 제외)'],['출고 마감','평일 오후 2시'],['도서 산간','제주 · 도서산간 지역 3,000원 추가']];
   return C('배송 배너 · 배송 안내 표형',980,'#FFFFFF',[
   ...head('DELIVERY INFO','배송 안내',null,130),
   Ln('표 위 선',90,300,680,2,INK),
   ...rows.flatMap(([a,b],i)=>{const y=330+i*92;return [
    T(`${a} 라벨`,a,110,y+12,200,34,{size:19,weight:800,color:i===0?acc:INK,align:'left'}),
    T(`${a} 값`,b,320,y+12,450,34,{size:19,weight:400,color:'#555555',align:'left'}),
    Ln(`${a} 구분선`,90,y+86,680,1,LINE)]}),
   T('표 아래 안내','※ 택배사 사정에 따라 배송이 지연될 수 있습니다.',90,820,680,28,{size:15,weight:400,color:SUB,align:'left'})])}},
 {id:'sh-photo-card',title:'사진 · 안내 카드형',desc:'포장 사진 위 흰 카드로 정성 포장을 안내.',tags:['포장','사진','감성'],
  build:()=>{const acc='#FF5B14';return C('배송 배너 · 사진 안내 카드형',1100,'#FFFFFF',[
   mood('포장 사진',0,0,860,1100,'warm','PACKING PHOTO'),
   S('안내 카드','rounded',130,330,600,440,{fill:'#FFFFFF'}),
   T('카드 영문 라벨','PACKAGING',130,388,600,24,{size:14,weight:600,ls:3,color:SUB}),
   T('카드 제목','정성껏 포장해\n안전하게 보내드립니다',130,422,600,104,{size:34,weight:800,color:INK,lh:1.4}),
   Ln('카드 포인트 선',400,548,60,3,acc),
   T('카드 설명','파손 걱정 없는 완충 포장과\n꼼꼼한 검수 후 출고됩니다',130,574,600,70,{size:18,weight:400,color:'#666666',lh:1.6}),
   S('당일 출고 배지','pill',345,676,170,46,{fill:acc,text:'당일 출고',color:'#FFFFFF',size:17,weight:700})])}}
];

/* ---------- 사이즈표 ---------- */
const sizeData={sizes:[['S','200','150','100','소형 · 액세서리'],['M','280','220','150','화장품 · 잡화'],['L','360','280','200','의류 · 생활용품'],['XL','450','350','260','대형 · 묶음 상품']]};
const fromBox=(key,pal,data)=>()=>{const b=window.DF202BoxTemplates?.section(key,pal,data);return b?[b]:[]};
const tableBlock=(name,columns,rows,widths,foot)=>({id:id(),type:'table',name,columns,rows,style:'minimal',fontSize:19,pad:16,columnWidths:widths,headerEdgeWidth:2,bottomEdgeWidth:2,footnote:foot,tableWidth:0});
const sizes=[
 {id:'sz-photo-list',title:'사진 + 사이즈 목록형',desc:'사이즈마다 사진 1장과 가로 · 세로 · 높이 칸을 나란히.',tags:['사진','사이즈','목록'],build:fromBox('sizePhoto','green',{sizes:sizeData.sizes.slice(0,3)})},
 {id:'sz-photo-card',title:'사진 + 사이즈 카드형',desc:'2열 카드: 사진 아래 사이즈 이름과 W × D × H.',tags:['사진','사이즈','카드'],build:fromBox('sizePhotoGrid','gray',sizeData)},
 {id:'sz-dimension',title:'사진 위 치수선형',desc:'제품 사진 둘레에 가로 · 높이 치수선을 그려 실측을 안내.',tags:['실측','치수선','사진'],
  build:()=>{const acc='#2E3BFF';return [C('사이즈 · 치수선형',1240,PALE,[
   ...head('SIZE','제품 실측 사이즈','측정 방법에 따라 1~3mm 오차가 있을 수 있습니다',130),
   mood('제품 사진',200,340,460,560,'gray','PRODUCT'),
   Ln('가로 치수선',200,950,460,1.5,INK),Ln('가로 왼쪽 끝',190,950,20,1.5,INK,90),Ln('가로 오른쪽 끝',650,950,20,1.5,INK,90),
   T('가로 치수','가로 220mm',200,968,460,34,{size:22,weight:800,color:acc}),
   Ln('높이 치수선',430,620,560,1.5,INK,90),Ln('높이 위 끝',700,340,20,1.5,INK),Ln('높이 아래 끝',700,900,20,1.5,INK),
   T('높이 치수','높이\n150mm',724,580,120,70,{size:22,weight:800,color:acc,align:'left',lh:1.3}),
   T('깊이 안내','깊이(D) 90mm · 무게 320g',60,1060,740,32,{size:19,weight:600,color:'#555555'})])]}},
 {id:'sz-table',title:'미니멀 사이즈 표형',desc:'제목 블록 + 깔끔한 선 표. 칸과 줄을 자유롭게 편집.',tags:['표','사이즈표','미니멀'],
  build:()=>[C('사이즈표 제목',330,'#FFFFFF',head('SIZE CHART','사이즈 표','단위 mm · 내경 기준',120)),
   tableBlock('',['사이즈','가로(W)','세로(D)','높이(H)','추천 용도'],sizeData.sizes,[110,110,110,110,250],'※ 단위 mm · 내경 기준 · 맞춤 사이즈 제작 문의 가능')]},
 {id:'sz-apparel',title:'의류 실측 사진 + 표형',desc:'옷 사진에 측정 위치 번호를 달고 아래에 실측 표.',tags:['의류','실측','표'],
  build:()=>{const acc='#FF5B14';return [C('사이즈 · 의류 측정 위치',1080,'#FFFFFF',[
   ...head('HOW TO MEASURE','실측 사이즈','평평한 곳에 펼쳐 측정한 단면 기준입니다 · 단위 cm',130),
   mood('의류 사진',180,330,500,600,'stone','APPAREL'),
   ...[['①','총장',700,520],['②','어깨',408,350],['③','가슴',560,560],['④','소매',130,520]].flatMap(([n,t,x,y],i)=>[
    S(`측정 번호 ${i+1}`,'circle',x,y,44,44,{fill:acc,text:n,color:'#FFFFFF',size:18}),
    T(`측정 이름 ${i+1}`,t,x-28,y+48,100,26,{size:15,weight:700,color:INK})]),
   T('측정 안내','① 총장  ② 어깨너비  ③ 가슴단면  ④ 소매길이',60,970,740,30,{size:18,weight:600,color:'#555555'})]),
   tableBlock('',['사이즈','① 총장','② 어깨','③ 가슴','④ 소매'],[['S','66','44','50','58'],['M','68','46','52','59'],['L','70','48','55','60'],['XL','72','50','58','61']],[140,140,140,140,140],'※ 측정 방법에 따라 1~2cm 오차가 있을 수 있습니다.')]}}
];

/* ---------- 리뷰 ---------- */
const STAR='★★★★★';
const reviews=[
 {id:'rv-bubbles',title:'사진 위 말풍선형',desc:'분위기 사진 위에 말풍선 리뷰를 지그재그로 배치.',tags:['리뷰','말풍선','감성'],
  build:()=>C('리뷰 · 사진 말풍선형',1500,'#2B2B2B',[
   mood('배경 사진',0,0,860,1500,'charcoal','REVIEW PHOTO'),
   T('리뷰 타이틀','Review',60,140,740,90,{size:72,weight:400,color:'#FFFFFF',font:'georgia'}),
   T('별점','★★★★★',60,240,740,40,{size:30,weight:600,color:'#FFFFFF',ls:4}),
   T('리뷰 소개','구매 고객님들의 솔직한 후기',60,296,740,32,{size:19,weight:400,color:'#CFCFCF'}),
   ...[['바르고 나서 당김이 없고\n피부가 편안해요.','이**  |  2026.11  |  재구매'],['향이 은은하고 흡수가 빨라서\n아침에 쓰기 딱 좋아요.','김**  |  2026.10  |  구매 확정'],['선물했는데 포장까지 고급스러워\n반응이 정말 좋았어요.','박**  |  2026.10  |  선물용']].flatMap(([t,m],i)=>{const x=i%2?80:300,y=520+i*300;return [
    S(`말풍선 ${i+1}`,'speech',x,y,480,200,{fill:'#FFFFFF'}),
    T(`리뷰 ${i+1}`,t,x+30,y+34,420,70,{size:20,weight:700,color:INK,lh:1.5}),
    T(`리뷰 ${i+1} 작성자`,m,x+30,y+112,420,26,{size:14,weight:400,color:'#999999'})]})])},
 {id:'rv-cards',title:'카드 리스트형',desc:'별점 · 한 줄 제목 · 본문 · 사진이 담긴 리뷰 카드 3장.',tags:['리뷰','카드','후기'],
  build:()=>{const acc='#FFB400';return C('리뷰 · 카드 리스트형',1500,PALE,[
   ...head('REAL REVIEW','구매 고객 후기','실제 구매 고객님이 남겨 주신 후기입니다',130),
   ...[['포장이 정말 꼼꼼해요','받자마자 포장 상태에 감동했어요. 제품도 사진과 똑같고 마감이 깔끔합니다.','kim*** · 2026.11.20'],['재구매 의사 100%','두 번째 구매인데 역시 만족스러워요. 크기도 딱 적당하고 튼튼합니다.','lee*** · 2026.11.12'],['선물용으로 최고','부모님 선물로 드렸는데 고급스럽다고 좋아하셨어요. 배송도 빨랐습니다.','park*** · 2026.11.03']].flatMap(([t,b,m],i)=>{const y=330+i*340;return [
    S(`리뷰 카드 ${i+1}`,'rounded',70,y,720,300,{fill:'#FFFFFF'}),
    T(`별점 ${i+1}`,STAR,110,y+40,300,30,{size:22,weight:600,color:acc,align:'left',ls:2}),
    T(`리뷰 제목 ${i+1}`,t,110,y+80,400,34,{size:23,weight:800,color:INK,align:'left'}),
    T(`리뷰 본문 ${i+1}`,b,110,y+124,400,96,{size:17,weight:400,color:'#555555',align:'left',lh:1.65}),
    T(`작성자 ${i+1}`,m,110,y+238,400,24,{size:14,weight:400,color:'#999999',align:'left'}),
    mood(`리뷰 사진 ${i+1}`,560,y+40,190,220,['beige','gray','blush'][i],'REVIEW')]})])}},
 {id:'rv-photo-grid',title:'포토 리뷰 그리드형',desc:'2 × 2 포토 리뷰: 사진 아래 별점과 짧은 후기.',tags:['포토리뷰','그리드','사진'],
  build:()=>{const acc='#FF3D7F';return C('리뷰 · 포토 그리드형',1560,'#FFFFFF',[
   ...head('PHOTO REVIEW','포토 리뷰','고객님이 직접 찍은 사진 후기',130),
   ...[['색감이 사진보다 더 예뻐요!','choi*** · 재구매'],['크기가 딱 원하던 사이즈예요','jung*** · 구매 확정'],['선물 포장이 고급스러워요','han*** · 선물용'],['튼튼하고 마감이 깔끔해요','yoon*** · 구매 확정']].flatMap(([t,m],i)=>{const x=70+(i%2)*370,y=330+Math.floor(i/2)*560;return [
    mood(`포토 리뷰 ${i+1}`,x,y,350,350,['blush','beige','stone','gray'][i],'PHOTO'),
    T(`별점 ${i+1}`,STAR,x,y+372,350,28,{size:19,weight:600,color:acc,align:'left',ls:2}),
    T(`후기 ${i+1}`,t,x,y+408,350,32,{size:20,weight:700,color:INK,align:'left'}),
    T(`작성자 ${i+1}`,m,x,y+448,350,24,{size:14,weight:400,color:'#999999',align:'left'})]})])}},
 {id:'rv-score',title:'평점 요약형',desc:'큰 평점 숫자와 별점 분포 막대, 대표 후기 2개.',tags:['평점','별점','요약'],
  build:()=>{const acc='#FFB400',dist=[[5,86],[4,10],[3,3],[2,1],[1,0]];return C('리뷰 · 평점 요약형',1120,'#FFFFFF',[
   ...head('RATING','고객 만족도',null,130),
   T('평점 숫자','4.9',90,300,280,130,{size:112,weight:800,color:INK}),
   T('평점 별','★★★★★',90,440,280,36,{size:30,weight:600,color:acc,ls:3}),
   T('리뷰 수','리뷰 1,284개',90,486,280,28,{size:16,weight:400,color:SUB}),
   ...dist.flatMap(([s,p],i)=>{const y=318+i*44;return [
    T(`${s}점 라벨`,`${s}점`,420,y-14,50,28,{size:16,weight:600,color:'#555555',align:'left'}),
    Ln(`${s}점 막대 배경`,470,y,250,12,'#EEEEEE'),
    ...(p?[Ln(`${s}점 막대`,470,y,Math.max(8,Math.round(250*p/100)),12,acc)]:[]),
    T(`${s}점 비율`,`${p}%`,730,y-14,60,28,{size:15,weight:600,color:SUB,align:'left'})]}),
   ...[['사용감이 너무 좋아서 주변에\n벌써 세 번째 추천했어요.','seo*** · 5점'],['가격 대비 품질이 훌륭하고\n배송도 정말 빨랐어요.','kang*** · 5점']].flatMap(([t,m],i)=>{const x=70+i*370;return [
    S(`대표 후기 박스 ${i+1}`,'rounded',x,620,350,300,{fill:PALE}),
    T(`따옴표 ${i+1}`,'“',x+30,640,80,80,{size:72,weight:400,color:acc,align:'left',font:'georgia'}),
    T(`대표 후기 ${i+1}`,t,x+30,722,290,90,{size:19,weight:600,color:INK,align:'left',lh:1.6}),
    T(`대표 후기 작성자 ${i+1}`,m,x+30,850,290,24,{size:14,weight:400,color:'#999999',align:'left'})]})])}},
 {id:'rv-quote',title:'큰 인용문형',desc:'명조체 큰 인용 후기 한 개와 아래 넓은 사진.',tags:['인용','후기','명조','감성'],
  build:()=>{const acc='#00B86B';return C('리뷰 · 큰 인용문형',1500,'#FFFFFF',[
   T('큰 따옴표','“',60,110,740,150,{size:170,weight:400,color:acc,font:'georgia'}),
   T('인용 후기','매일 쓰는 물건이라 더 까다롭게 골랐는데\n기대 이상이에요. 재구매 의사 100%!',40,290,780,130,{size:34,weight:500,color:INK,font:'batang',lh:1.65}),
   T('별점','★★★★★',60,460,740,34,{size:24,weight:600,color:acc,ls:3}),
   T('작성자','park*** 님  ·  30대  ·  재구매 고객',60,506,740,28,{size:17,weight:400,color:SUB}),
   mood('후기 사진',0,620,860,760,'blush','REVIEW PHOTO')])}}
];

/* ---------- 구분 배너 (섹션 사이를 나누는 가로형 배너) ---------- */
const dividers=[
 {id:'dv-number',title:'큰 번호 · 왼쪽 제목형',desc:'원색 큰 번호와 세로선, 영문 라벨 + 제목 + 설명.',tags:['구분','번호','섹션'],
  build:()=>{const acc='#FF5B14';return C('구분 배너 · 큰 번호형',380,'#FFFFFF',[
   T('번호','01',70,116,170,120,{size:104,weight:800,color:acc,align:'left',lh:1}),
   Ln('세로선',200,176,110,1.5,LINE,90),
   T('영문 라벨','PRODUCT POINT',300,124,500,26,{size:15,weight:600,ls:3,color:SUB,align:'left'}),
   T('제목','한 번 쓰면 계속 찾게 되는 이유',300,156,500,46,{size:32,weight:800,color:INK,align:'left'}),
   T('설명','작은 차이가 만드는 큰 만족을 소개합니다',300,210,500,30,{size:17,weight:400,color:SUB,align:'left'})])}},
 {id:'dv-center-pill',title:'가운데 라벨 · 양쪽 선형',desc:'양쪽 가는 선 사이 원색 라벨, 아래 한 줄 제목.',tags:['구분','라벨','가운데'],
  build:()=>{const acc='#2E3BFF';return C('구분 배너 · 가운데 라벨형',360,'#FFFFFF',[
   Ln('왼쪽 선',80,154,250,1,LINE),
   S('라벨','pill',350,131,160,46,{fill:acc,text:'POINT 01',color:'#FFFFFF',size:17,weight:700,ls:1}),
   Ln('오른쪽 선',530,154,250,1,LINE),
   T('제목','꼼꼼하게 확인한 디테일',60,212,740,46,{size:32,weight:800,color:INK})])}},
 {id:'dv-dark',title:'다크 · 자간 넓은 영문형',desc:'검은 띠 위에 자간이 넓은 영문 타이틀과 한글 한 줄.',tags:['구분','다크','영문'],
  build:()=>C('구분 배너 · 다크 영문형',340,'#1A1A1A',[
   T('영문 타이틀','DETAIL VIEW',40,116,780,60,{size:46,weight:400,color:'#FFFFFF',ls:14,font:'georgia'}),
   T('한글 설명','가까이에서 본 제품의 디테일',60,194,740,30,{size:18,weight:400,color:'#9A9A9A'})])},
 {id:'dv-left-bar',title:'왼쪽 원색 바 · 챕터형',desc:'연회색 바탕, 왼쪽 원색 세로 바와 Chapter 제목.',tags:['구분','챕터','연회색'],
  build:()=>{const acc='#00B86B';return C('구분 배너 · 챕터형',360,PALE,[
   Ln('원색 바',24,180,124,6,acc,90),
   T('챕터 라벨','Chapter 02',112,118,600,32,{size:22,weight:400,color:SUB,align:'left',font:'georgia'}),
   T('제목','사이즈 & 구성 안내',112,154,600,48,{size:34,weight:800,color:INK,align:'left'}),
   T('설명','구매 전 꼭 확인해 주세요',112,208,600,30,{size:17,weight:400,color:SUB,align:'left'})])}},
 {id:'dv-watermark',title:'큰 배경 글자 · 가운데 제목형',desc:'연한 큰 영문 글자를 배경처럼 깔고 가운데 제목.',tags:['구분','워터마크','스토리'],
  build:()=>{const acc='#FF3D7F';return C('구분 배너 · 배경 글자형',420,'#FFFFFF',[
   T('배경 글자','STORY',0,104,860,190,{size:170,weight:800,color:'#F2F2F2',ls:12,lh:1}),
   T('제목','브랜드 이야기',60,166,740,54,{size:38,weight:800,color:INK}),
   Ln('포인트 선',400,240,60,3,acc),
   T('설명','우리가 이 제품을 만든 이유',60,262,740,30,{size:17,weight:400,color:SUB})])}},
 {id:'dv-split',title:'반쪽 사진 · 오른쪽 글자형',desc:'왼쪽 절반 사진, 오른쪽 라벨 · 제목 · 외곽선 버튼.',tags:['구분','사진','2단'],
  build:()=>C('구분 배너 · 반쪽 사진형',440,'#FFFFFF',[
   mood('구분 사진',0,0,430,440,'light','PHOTO'),
   T('영문 라벨','NEXT SECTION',480,140,340,24,{size:14,weight:600,ls:3,color:SUB,align:'left'}),
   T('제목','이렇게 사용해 보세요',480,170,340,46,{size:32,weight:800,color:INK,align:'left'}),
   T('설명','쉽고 간단한 사용 방법을\n순서대로 알려드릴게요',480,224,340,60,{size:17,weight:400,color:SUB,align:'left',lh:1.6}),
   S('외곽선 버튼','pill',480,306,160,42,{noFill:true,stroke:INK,sw:1.2,text:'HOW TO USE',color:INK,size:14,weight:700,ls:1})])},
 {id:'dv-progress',title:'단계 진행 표시형',desc:'01 · 02 · 03 진행 점과 현재 단계 제목.',tags:['구분','단계','진행'],
  build:()=>{const acc='#7B3CFF';return C('구분 배너 · 단계 진행형',380,'#FFFFFF',[
   Ln('연결선 1',346,142,61,1.5,LINE),Ln('연결선 2',453,142,61,1.5,LINE),
   ...['01','02','03'].map((n,i)=>S(`단계 ${n}`,'circle',300+i*107,119,46,46,i===1?{fill:acc,text:n,color:'#FFFFFF',size:15}:{fill:'#FFFFFF',stroke:LINE,sw:1.5,text:n,color:'#B5B5B5',size:15})),
   T('진행 라벨','STEP 02 OF 03',60,196,740,24,{size:14,weight:600,ls:3,color:SUB}),
   T('제목','포장 & 배송 안내',60,226,740,46,{size:32,weight:800,color:INK})])}},
 {id:'dv-ticker',title:'원색 띠 · 반복 문구형',desc:'원색 바탕에 흰 선과 반복되는 영문 문구.',tags:['구분','띠배너','원색'],
  build:()=>{const acc='#E5262B';return C('구분 배너 · 반복 문구 띠형',260,acc,[
   Ln('위 선',0,86,860,1.5,'#FFFFFF'),
   T('반복 문구','NEW ARRIVAL   ✦   NEW ARRIVAL   ✦   NEW ARRIVAL',0,108,860,44,{size:26,weight:800,color:'#FFFFFF',ls:3}),
   Ln('아래 선',0,172,860,1.5,'#FFFFFF')])}},
 {id:'dv-tags',title:'추천 키워드 태그형',desc:'한 줄 제목과 키워드 태그 4개 (첫 태그만 원색).',tags:['구분','키워드','태그'],
  build:()=>{const acc='#FF5B14';return C('구분 배너 · 키워드 태그형',400,'#FFFFFF',[
   T('영문 라벨','RECOMMEND',60,116,740,24,{size:14,weight:600,ls:3,color:SUB}),
   T('제목','이런 분께 추천해요',60,146,740,48,{size:32,weight:800,color:INK}),
   ...['#선물용','#소량 주문','#브랜드 패키지','#친환경'].map((t,i)=>S(`태그 ${i+1}`,'pill',86+i*176,240,160,50,i===0?{fill:acc,text:t,color:'#FFFFFF',size:17,weight:700}:{fill:'#FFFFFF',stroke:LINE,sw:1.2,text:t,color:INK,size:17,weight:600}))])}},
 {id:'dv-scroll',title:'스크롤 안내형',desc:'SCROLL 라벨, 가는 세로선과 아래 화살표.',tags:['구분','스크롤','미니멀'],
  build:()=>C('구분 배너 · 스크롤 안내형',340,'#FFFFFF',[
   T('라벨','SCROLL DOWN',60,100,740,22,{size:13,weight:600,ls:4,color:SUB}),
   Ln('세로선',395,175,70,1.2,INK,90),
   S('화살표','chevron',418,212,24,24,{fill:INK,rot:90}),
   T('문구','다음 이야기를 확인해 보세요',60,258,740,30,{size:18,weight:500,color:INK})])},
 {id:'dv-quote',title:'영문 한 문장형',desc:'원색 따옴표와 세리프 영문 문장, 한글 해석.',tags:['구분','문장','세리프'],
  build:()=>{const acc='#2E3BFF';return C('구분 배너 · 영문 한 문장형',360,PALE,[
   T('따옴표','“',60,86,740,80,{size:80,weight:400,color:acc,font:'georgia',lh:1}),
   T('영문 문장','Simple is the best.',40,166,780,54,{size:38,weight:400,color:INK,font:'georgia'}),
   T('한글 문장','단순함이 가장 오래 남습니다',60,230,740,30,{size:17,weight:400,color:SUB})])}}
];

const pack=(list,category)=>list.map(d=>({...d,category,kind:'block',build:()=>{const r=d.build();return Array.isArray(r)?r:[r]}}));
const defs=[...pack(mainBanners,'메인 배너'),...pack(dividers,'구분 배너'),...pack(shipping,'배송 배너'),...pack(sizes,'사이즈표'),...pack(reviews,'리뷰')];
window.DF203BlockTemplates={defs,categories:['메인 배너','구분 배너','배송 배너','사이즈표','리뷰']};
})();
