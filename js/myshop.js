/* DetailFlow v1.6.5.50 — MY샵 꾸미기: G형 상자 규격표 / Excel / 5열 추천상품 */
(function(){
'use strict';
const $ms=id=>document.getElementById(id);
const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const safeLink=value=>{try{const u=new URL(String(value||'').trim());return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}};
const sampleUrl='https://smartstore.naver.com/waniyunihome/products/9122576458';
const artSvg=(bg='#e8ded1',box='#b99a7b',face='#e9d6bd')=>{
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 460"><defs><linearGradient id="bg" x2="0.9" y2="1"><stop stop-color="${bg}"/><stop offset="1" stop-color="#ffffff"/></linearGradient><linearGradient id="front" x2="1" y2="1"><stop stop-color="${face}"/><stop offset="1" stop-color="${box}"/></linearGradient><filter id="sh"><feGaussianBlur stdDeviation="15"/></filter></defs><rect width="540" height="460" fill="url(#bg)"/><ellipse cx="290" cy="388" rx="177" ry="28" fill="#736c6070" filter="url(#sh)"/><path d="M128 171 L268 101 L424 169 L280 235Z" fill="${face}" stroke="#8d7763" stroke-width="3"/><path d="M128 171 L280 235 L280 382 L128 316Z" fill="${box}" stroke="#8d7763" stroke-width="3"/><path d="M280 235 L424 169 L424 321 L280 382Z" fill="url(#front)" stroke="#8d7763" stroke-width="3"/><path d="M268 101 L268 54 L403 117 L424 169 L280 235 L280 187 L379 145Z" fill="${face}" stroke="#8d7763" stroke-width="2"/><path d="M135 169 L150 103 L268 54 L268 101Z" fill="${box}" stroke="#8d7763" stroke-width="2"/><path d="M202 208 L202 347" stroke="#ffffff55" stroke-width="3"/><rect x="317" y="266" rx="5" width="70" height="44" fill="#f8f0e5" stroke="#d1c4b2"/><path d="M330 278 h44 M330 287 h33" stroke="#c6ac8d" stroke-width="3"/></svg>`;
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
};
const art={kraft:artSvg('#ede5d9','#ac8b67','#e5d1b4'),white:artSvg('#e9edeb','#c8cdcc','#f8f8f5'),black:artSvg('#e4ded8','#343a3a','#666c69')};
const samplePhoto=(key)=>window.DetailFlowSampleAssets?.[key]||art.kraft;
const palette={showcase:{accent:'#99663f',dark:'#322e29',light:'#eee4d8',page:'#ffffff',art:'#f5f0ea'},sage:{accent:'#1c7772',dark:'#294440',light:'#e7f0eb',page:'#ffffff',art:'#e7f0eb'},sand:{accent:'#a06d47',dark:'#4f4134',light:'#f5eadc',page:'#ffffff',art:'#eee1cf'},mono:{accent:'#252d34',dark:'#20272c',light:'#e9ecee',page:'#ffffff',art:'#e9ecee'},ocean:{accent:'#2568AE',dark:'#203D62',light:'#E6F1FD',page:'#FFFFFF',art:'#D9E9FB'},rose:{accent:'#C85C81',dark:'#573442',light:'#FCE7EE',page:'#FFFFFF',art:'#F5DBE5'},violet:{accent:'#7458BF',dark:'#352955',light:'#EEE8FF',page:'#FFFFFF',art:'#DFD7F7'},forest:{accent:'#338361',dark:'#294E3A',light:'#E6F2E5',page:'#FFFFFF',art:'#D8E9DB'},coral:{accent:'#E8794F',dark:'#654139',light:'#FFF0E7',page:'#FFFFFF',art:'#F9DDCF'}};
const sectionLabel={hero:'첫 화면 · 대표 이미지',features:'상품 장점 3가지',products:'판매 상품 카드',table:'사이즈 · 옵션 비교표',gallery:'상품 사진 목록 · 썸네일',imageLayout:'사진 자유 배치 · 1~3장',category:'상품 분류 메뉴',text:'안내 배너 · 배송 · 이벤트',video:'상품 설명 동영상',points:'핵심 포인트 강조',reviews:'고객 후기 카드',sizeGuide:'사이즈 측정 사진',cta:'구매 링크 · 마무리'};
const defaultAddOrder=['hero','features','points','category','imageLayout','gallery','products','video','sizeGuide','table','reviews','text','cta'];
const addTileIcons={hero:'▣',features:'✦',points:'❶',category:'▤',imageLayout:'▥',gallery:'▧',products:'▦',video:'▶',sizeGuide:'📏',table:'☷',reviews:'❞',text:'📣',cta:'↗'};
const addTileNotes={hero:'첫 화면에 큰 사진과 소개',features:'주요 장점을 나란히',points:'특징 3가지를 강조',category:'품목별 이동 메뉴',imageLayout:'한 줄에 사진 1~3장 자유 배치',gallery:'여러 상품 사진을 일정하게 정렬',products:'상품 카드와 구매 링크',video:'영상 링크 또는 움직이는 영상',sizeGuide:'측정 사진과 주의사항',table:'외경·내경·컬러 규격 비교',reviews:'실제 후기 내용과 사진',text:'배송·행사·공지 디자인 선택',cta:'마지막 구매 안내'};
function normalizedAddOrder(order){const source=Array.isArray(order)?order:[];return [...new Set([...source,...defaultAddOrder])].filter(type=>defaultAddOrder.includes(type))};
const sid=()=>uid();
const product=(name,detail,img,link='')=>({id:sid(),name,detail,img,link});
// Embed only known video providers. Other HTTPS links are shown as a clickable link.
function videoInfo(raw){
 const link=safeLink(raw);if(!link)return {link:'',embed:'',provider:'',video:''};
 try{const u=new URL(link),host=u.hostname.toLowerCase().replace(/^www\./,'');let id='',embed='',provider='',video='';
  if(host==='youtube.com'||host==='m.youtube.com'||host==='youtube-nocookie.com'||host==='youtu.be'){
   id=host==='youtu.be'?u.pathname.split('/')[1]:(u.searchParams.get('v')||u.pathname.match(/^\/(?:shorts|live|embed)\/([\w-]+)/)?.[1]||'');
   if(/^[A-Za-z0-9_-]{11}$/.test(id)){embed='https://www.youtube-nocookie.com/embed/'+id;provider='YouTube'}
  }else if(host==='vimeo.com'||host==='player.vimeo.com'){
   id=u.pathname.match(/\/(?:video\/)?(\d+)/)?.[1]||'';
   if(id){embed='https://player.vimeo.com/video/'+id;provider='Vimeo'}
  }
  if(!embed&&/\.(mp4|webm|ogg|m4v)$/i.test(u.pathname)){video=link;provider='직접 동영상 파일'}
  return {link,embed,provider,video};
 }catch{return {link:'',embed:'',provider:'',video:''}}
}
const safeImgSrc=src=>{const raw=String(src||'').trim();return /^(https?:\/\/|data:image\/(?:png|jpeg|webp|gif|svg\+xml);)/i.test(raw)?raw:''};
const clampColumns=(n,def=5)=>Math.max(2,Math.min(6,Number(n)||def));
const defaultTableFields=()=>[
 {key:'name',label:'상품명',visible:true,required:true},
 {key:'code',label:'상품코드',visible:true},
 {key:'size',label:'외경 사이즈',visible:true},
 {key:'innerSize',label:'내경 사이즈',visible:true},
 {key:'color',label:'색상',visible:true},
 {key:'material',label:'재질',visible:false}
];
const uniqueFieldKey=()=>`field_${Math.random().toString(36).slice(2,8)}`;
function ensureTableSchema(section){
 if(!section||section.type!=='table')return section;
 if(!Array.isArray(section.fields)||!section.fields.length)section.fields=defaultTableFields();
 const existing=new Set(section.fields.map(f=>f.key));
 if(!existing.has('name'))section.fields.unshift({key:'name',label:'상품명',visible:true,required:true});
 // Important: do not replace these objects during preview repaint.
 // The active inline editor and floating formatting popup hold references to them.
 section.fields.forEach(f=>{
  if(!('visible' in f))f.visible=true;
  if(!('required' in f))f.required=false;
  if(!f.label)f.label=f.key||'항목';
 });
 section.items=(section.items||[]);
 section.items.forEach(item=>{
  for(const field of section.fields)if(!(field.key in item))item[field.key]='';
  if(!('link' in item))item.link='';
  if(!('img' in item))item.img='';
 });
 return section;
}
const tableFields=section=>ensureTableSchema(section)?.fields||defaultTableFields();
const visibleTableFields=section=>tableFields(section).filter(f=>f.visible!==false);
function tableValue(item,key){return item?.[key]??''}
function tableTitleField(section){return tableFields(section).find(f=>f.key==='name')||tableFields(section)[0]||{key:'name',label:'상품명'};}
function tableCodeField(section){return tableFields(section).find(f=>f.key==='code');}
function tableMetaFields(section){return visibleTableFields(section).filter(f=>!['name','code'].includes(f.key));}
function tableLineEntries(section,item){
 return tableMetaFields(section).map(f=>({key:f.key,label:f.label,value:String(tableValue(item,f.key)||'').trim()})).filter(v=>v.value);
}
function addTableField(section){
 ensureTableSchema(section);
 const field={key:uniqueFieldKey(),label:`새 항목 ${section.fields.length}`,visible:true};
 section.fields.push(field);
 for(const item of section.items||[])item[field.key]='';
 return field;
}
function removeTableField(section,key){
 ensureTableSchema(section);
 const field=section.fields.find(f=>f.key===key);
 if(!field||field.required||key==='name')return false;
 section.fields=section.fields.filter(f=>f.key!==key);
 for(const item of section.items||[])delete item[key];
 return true;
}
function ensureImageLayout(section){
 if(!section||section.type!=='imageLayout')return section;
 section.gap=Math.max(0,Math.min(24,Number.isFinite(Number(section.gap))?Number(section.gap):6));
 section.rowGap=Math.max(0,Math.min(140,Number(section.rowGap??24)||0));
 // Photo rows should have the same displayed frame height by default.
 // Older projects may contain a 390px first-added row and a 235px triple row;
 // keep the first row as the visual reference without deleting stored heights.
 if(typeof section.uniformRowHeight!=='boolean')section.uniformRowHeight=true;
 if(typeof section.uniformPhotoWidths!=='boolean')section.uniformPhotoWidths=false;
 if(!Array.isArray(section.items))section.items=[];
 // Version 1.6.5.44-46 placed items in a 3-column grid using `span`.
 // Convert those proportions into explicit rows once, without losing photos/text.
 const items=section.items;
 if(items.some(item=>!item.rowId)){
  let used=0, row=sid();
  for(const item of items){
   const span=Math.max(1,Math.min(3,Number(item.span)||1));
   if(used+span>3){row=sid();used=0}
   item.rowId=item.rowId||row;
   item.weight=Number(item.weight)||span;
   used+=span;
   if(used>=3){row=sid();used=0}
  }
 }
 section.items=items.map(item=>({caption:'',overlay:'',link:'',img:'',weight:1,zoom:100,panX:0,panY:0,fit:'contain',aboveText:'',...item,weight:Math.max(.1,Number(item.weight)||1),zoom:Math.max(25,Math.min(400,Number(item.zoom)||100)),fit:['contain','cover'].includes(item.fit)?item.fit:'contain'}));
 if(!Array.isArray(section.imageRows))section.imageRows=[];
 for(const group of imageLayoutRows(section)){
  if(!section.imageRows.some(r=>r.id===group.id))section.imageRows.push({id:group.id,height:group.items.length===1?390:group.items.length===2?280:235});
 }
 const ids=new Set(section.items.map(item=>item.rowId));
 section.imageRows=section.imageRows.filter(row=>ids.has(row.id));
 return section;
}
const newImageLayoutItem=(rowId=sid())=>({id:sid(),rowId,img:'',caption:'',overlay:'',link:'',weight:1,zoom:100,panX:0,panY:0,fit:'contain',aboveText:''});
function imageLayoutRows(section){
 const out=[];
 for(const item of section?.items||[]){
  let row=out.find(r=>r.id===item.rowId);
  if(!row){row={id:item.rowId||sid(),items:[]};out.push(row)}
  row.items.push(item);
 }
 return out;
}
function imageRowHeight(section,row){
 const list=imageLayoutRows(section);
 const reference=section?.uniformRowHeight!==false?list[0]:row;
 const stored=section.imageRows?.find(x=>x.id===(reference?.id||row.id));
 const fallback=reference?.items.length===1?390:reference?.items.length===2?280:235;
 return Math.max(130,Math.min(850,Number(stored?.height)||fallback));
}
function imageWidths(row){
 const weights=row.items.map(item=>Math.max(.1,Number(item.weight)||1));
 const total=weights.reduce((a,b)=>a+b,0)||1;
 return weights.map(w=>100*w/total);
}
// Legacy width helper (v58 layout no longer reserves unused slots).
// stretching one image across the entire 860px output page.
function imageSlotSpec(section){
 const rows=imageLayoutRows(section);const widest=rows.reduce((best,r)=>r.items.length>best.items.length?r:best,{items:[]});
 const cols=Math.max(1,Math.min(3,widest.items.length||1));
 const widths=widest.items.length?imageWidths(widest):[100];
 const gap=Math.max(0,Math.min(24,Number(section.gap)||0));
 return {cols,widths,gap};
}
function imageSlotCssWidth(section,index){
 const spec=imageSlotSpec(section),fraction=(spec.widths[index]||spec.widths[0]||100)/100;
 return `calc((100% - ${(spec.cols-1)*spec.gap}px) * ${fraction.toFixed(7)})`;
}
function addImageRow(section,items=[],beforeRowId=null){
 ensureImageLayout(section);
 const rowId=sid(),newItems=items.length?items:[newImageLayoutItem(rowId)];
 newItems.forEach(it=>{it.rowId=rowId;it.weight=1});
 const before=beforeRowId?section.items.findIndex(it=>it.rowId===beforeRowId):-1;
 section.items.splice(before>=0?before:section.items.length,0,...newItems);
 const first=imageLayoutRows(section).find(r=>r.id!==rowId);
 const defaultHeight=first?imageRowHeight(section,first):(newItems.length===1?390:newItems.length===2?280:235);
 section.imageRows.push({id:rowId,height:defaultHeight});
 return rowId;
}
function addToImageRow(section,rowId,item,afterId=null){
 ensureImageLayout(section);
 const list=section.items.filter(v=>v.rowId===rowId);
 if(list.length>=3)return addImageRow(section,[item]);
 item.rowId=rowId;item.weight=1;
 let index=afterId?section.items.findIndex(v=>v.id===afterId):-1;
 if(index<0)index=section.items.findIndex(v=>v.rowId===rowId)+list.length-1;
 section.items.splice(index+1,0,item);
 return rowId;
}
const newSection=(type)=>{
 const base={id:sid(),type,title:sectionLabel[type]||'새 섹션',desc:'',items:[]};
 switch(type){
  case 'hero':return {...base,title:'G형 상자로 완성하는 감각적인 포장',kicker:'MY PACKAGING COLLECTION',desc:'포장부터 남다른 첫인상.\n우리 브랜드에 어울리는 상자를 만나보세요.',img:art.kraft,link:''};
  case 'features':return {...base,title:'좋은 포장은 디테일에서 시작됩니다',desc:'상품을 보기 좋게 정리하고, 구매자가 궁금한 정보를 먼저 안내합니다.',items:[{id:sid(),icon:'▣',name:'깔끔한 구성',detail:'실물 사진으로 디자인과 형태를 확인하세요.'},{id:sid(),icon:'▤',name:'규격 비교',detail:'가로·세로·높이를 한눈에 비교할 수 있습니다.'},{id:sid(),icon:'✦',name:'간편한 선택',detail:'상품별 판매 페이지로 바로 이동합니다.'}]};
  case 'products':return {...base,title:'추천 G형 상자',desc:'상품 사진을 작고 균일하게 정렬해 5개씩 비교해 보세요. 상품 정보는 예시입니다.',columns:5,items:[product('크라프트 G형 상자','내추럴 브라운',art.kraft,sampleUrl),product('화이트 G형 상자','깔끔한 화이트',art.white),product('블랙 G형 상자','모던 블랙',art.black),product('크라프트 G형 상자 2','규격 선택형',art.kraft),product('화이트 G형 상자 2','다양한 사이즈',art.white)]};
  case 'table':return ensureTableSchema({...base,title:'한눈에 보는 G형 상자 규격',desc:'외경·내경 사이즈와 색상을 사진과 함께 확인하세요. 표의 데이터는 예시입니다.',layout:'photoBelow',columns:4,items:[{id:sid(),code:'G001',name:'G형 크라프트 소형',color:'크라프트',size:'20 × 15 × 8cm',innerSize:'19 × 14 × 7.5cm',material:'종이 (예시)',img:art.kraft,link:sampleUrl},{id:sid(),code:'G002',name:'G형 화이트 중형',color:'화이트',size:'25 × 20 × 10cm',innerSize:'24 × 19 × 9.5cm',material:'종이 (예시)',img:art.white,link:''},{id:sid(),code:'G003',name:'G형 블랙 대형',color:'블랙',size:'30 × 25 × 12cm',innerSize:'29 × 24 × 11.5cm',material:'종이 (예시)',img:art.black,link:''},{id:sid(),code:'G004',name:'G형 크라프트 대형',color:'크라프트',size:'32 × 26 × 13cm',innerSize:'31 × 25 × 12.5cm',material:'종이 (예시)',img:art.kraft,link:''}]});
  case 'gallery':return {...base,title:'추천상품 더 보기',desc:'대표 상품을 5열로 정렬해 한눈에 확인할 수 있습니다.',columns:5,items:[product('크라프트 포장 예시','',art.kraft,sampleUrl),product('화이트 포장 예시','',art.white),product('블랙 포장 예시','',art.black),product('크라프트 선물상자','',art.kraft),product('화이트 선물상자','',art.white)]};
  case 'imageLayout':return ensureImageLayout({...base,title:'',desc:'',gap:6,rowGap:26,imageRows:[],items:[]});
  case 'category':return {...base,title:'포장 스타일별로 찾아보세요',desc:'원하는 스타일을 클릭해서 관련 상품을 확인하세요.',columns:5,items:[product('내추럴 크라프트','따뜻한 종이 질감',art.kraft,sampleUrl),product('모던 화이트','맑고 단정한 느낌',art.white),product('시크 블랙','선명한 대비',art.black)]};
  case 'text':return {...base,title:'꼭 확인해 주세요',desc:'구매 전에 확인해야 할 안내 사항을 입력하세요.',noticeStyle:'plain',noticeAccent:'#187b79',noticeBackground:'#f1f7f6',noticeIcon:'ⓘ',contactPhone:'전화번호를 입력하세요',contactEmail:'이메일을 입력하세요',contactHours:'상담시간: 평일 09:00~17:00 (예시)',contactBreak:'점심시간: 13:00~14:00 (예시)',shippingCutoff:'평일 오후 3시 이전 주문 시 (예시)',shippingHeadline:'오늘 주문,\n내일 도착!',shippingFinePrint:'배송 시점은 상품·지역·택배사에 따라 달라질 수 있습니다. 실제 정책으로 교체해 주세요.'};
  case 'video':return {...base,title:'동영상으로 상품 소개하기',desc:'YouTube 링크 또는 내 동영상 파일을 등록해 주세요.',videoUrl:'',videoRatio:'16:9',videoFileData:'',videoFilename:'',videoPoster:''};
  case 'points':return {...base,title:'선택해야 할 3가지 이유',desc:'고객이 알아야 할 제품의 핵심 장점을 소개하세요.',img:art.white,accent:'#e52529',items:[{id:sid(),name:'Point 1',detail:'상품 장점 1을 입력하세요.'},{id:sid(),name:'Point 2',detail:'상품 장점 2를 입력하세요.'},{id:sid(),name:'Point 3',detail:'상품 장점 3을 입력하세요.'}]};
  case 'reviews':return {...base,title:'실제 구매 고객님의 후기',desc:'아래 카드는 디자인 예시입니다. 실제 구매 후기로 반드시 교체해 주세요.',displayStyle:'floating',items:[{id:sid(),name:'후기 제목을 입력하세요',detail:'실제 구매자의 동의를 받은 후 후기 문구를 여기에 입력하세요.',img:'',rating:0,link:''},{id:sid(),name:'후기 제목을 입력하세요',detail:'사진과 내용을 교체하면 후기 카드가 완성됩니다.',img:'',rating:0,link:''},{id:sid(),name:'후기 제목을 입력하세요',detail:'실제 구매 후기를 등록해 신뢰도를 높여 보세요.',img:'',rating:0,link:''}]};
  case 'sizeGuide':return {...base,title:'사이즈 및 옵션 안내',desc:'표기된 크기의 기준과 측정 방법을 안내합니다.',img:'',notes:'외경: 상자의 바깥쪽 기준 가로 × 세로 × 높이\n내경: 상자의 내부 공간 기준 가로 × 세로 × 높이\n측정 방법에 따라 오차가 있을 수 있습니다.',showGuides:false,photoFit:'contain',photoZoom:100,photoPanX:0,photoPanY:0};
  case 'cta':return {...base,title:'마음에 드는 상자를 찾으셨나요?',desc:'규격과 색상을 확인하고 상품 상세 페이지에서 옵션을 선택하세요.',button:'상품 자세히 보기',link:sampleUrl};
 }
 return base;
};
function makeShowcaseShop(){
 // A compact editorial sample built entirely with the product photos supplied by the user.
 // All marketing copy is illustrative; no unverified sizes, customer reviews or seller claims.
 const hero=newSection('hero');
 Object.assign(hero,{kicker:'G-STYLE BOX · PHOTO GUIDE',title:'깔끔한 포장을 위한\nG형 상자',desc:'크라프트와 화이트, 원하는 포장 분위기를 사진으로 확인해 보세요.\n이 페이지는 실제 판매 정보로 교체하는 편집용 예시입니다.',img:samplePhoto('hero'),link:''});
 const features=newSection('features');
 Object.assign(features,{title:'한눈에 보는 G형 상자',desc:'디자인과 조립 방식부터 확인하고 내 상품에 맞는 규격을 선택하세요.',items:[
  {id:sid(),icon:'▣',name:'두 가지 컬러',detail:'화이트 · 크라프트 사진 확인'},
  {id:sid(),icon:'✂',name:'접어서 완성',detail:'조립 장면으로 형태 확인'},
  {id:sid(),icon:'▤',name:'옵션 비교',detail:'외경·내경은 실제 수치로 교체'}
 ]});
 const photo=newSection('imageLayout');
 photo.title='제품을 가까이 살펴보세요';photo.desc='실제 상품 사진을 활용한 이미지 배치 예시입니다.';photo.gap=7;photo.rowGap=13;
 const one=sid(),two=sid();
 photo.items=[
  {...newImageLayoutItem(one),img:samplePhoto('white'),caption:'화이트 상자',weight:1},
  {...newImageLayoutItem(one),img:samplePhoto('kraft'),caption:'크라프트 상자',weight:1},
  {...newImageLayoutItem(two),img:samplePhoto('open'),caption:'상자를 펼친 모습',weight:1},
  {...newImageLayoutItem(two),img:samplePhoto('package'),caption:'포장 활용 예시',weight:1}
 ];photo.imageRows=[{id:one,height:256},{id:two,height:256}];
 const assembly=newSection('imageLayout');
 assembly.title='접는 과정을 사진으로';assembly.desc='직접 보여 주는 사진은 긴 설명보다 이해하기 쉽습니다.';
 assembly.gap=7;assembly.rowGap=10;
 const stage=sid();assembly.items=[
  {...newImageLayoutItem(stage),img:samplePhoto('flat'),caption:'① 펼친 상자',weight:1},
  {...newImageLayoutItem(stage),img:samplePhoto('fold'),caption:'② 접는 과정',weight:1},
  {...newImageLayoutItem(stage),img:samplePhoto('finish'),caption:'③ 마무리',weight:1}
 ];assembly.imageRows=[{id:stage,height:240}];
 const guide=newSection('sizeGuide');guide.title='사이즈를 선택하기 전에';guide.desc='외경과 내경을 구분해 확인해 주세요.';
 guide.img=samplePhoto('assort');guide.showGuides=false;guide.notes='외경 = 상자 바깥쪽 기준 / 내경 = 실제 담을 수 있는 내부 기준\n옵션별 정확한 치수는 아래 표에서 입력해 주세요.';
 const table=newSection('table');table.title='사이즈·컬러 비교';table.desc='아래 규격은 입력용 자리표시입니다. 실제 상품 치수로 수정하세요.';
 table.layout='classic';table.fields=[
  {key:'name',label:'옵션',visible:true,required:true},
  {key:'color',label:'컬러',visible:true},
  {key:'size',label:'외경 (cm)',visible:true},
  {key:'innerSize',label:'내경 (cm)',visible:true}
 ];table.items=[
   {id:sid(),name:'옵션 1',color:'크라프트',size:'실측값 입력',innerSize:'실측값 입력',img:samplePhoto('kraft'),link:''},
   {id:sid(),name:'옵션 2',color:'화이트',size:'실측값 입력',innerSize:'실측값 입력',img:samplePhoto('white'),link:''},
   {id:sid(),name:'옵션 3',color:'선택',size:'실측값 입력',innerSize:'실측값 입력',img:samplePhoto('many'),link:''}
 ];
 const review=newSection('reviews');review.title='구매 후기 디자인 예시';review.desc='후기 이미지와 문구를 연결해 소개하는 교차형 레이아웃입니다.';
 review.displayStyle='floating';review.items=[
  {id:sid(),name:'후기 제목 입력',detail:'실제 고객 후기 내용으로 교체해 주세요. 구매자 동의를 받은 사진만 사용하세요.',img:samplePhoto('package'),rating:0,link:''},
  {id:sid(),name:'후기 제목 입력',detail:'구매 고객의 사용 경험을 짧게 정리하고, 작성자 이름 등 개인정보를 확인해 주세요.',img:samplePhoto('open'),rating:0,link:''}
 ];
 const cta=newSection('cta');cta.title='원하는 포장 옵션을 찾아보세요';cta.desc='컬러와 사이즈를 확인한 후 상품 옵션을 선택해 주세요.';cta.button='상품 옵션 확인하기';cta.link='';
 return {theme:'showcase',shopName:'G형 상자 · 샘플 쇼케이스',subtitle:'판매자 편집용 예시 · 게시 전 모든 정보 확인',sections:[hero,features,photo,assembly,guide,table,review,cta]};
}
function makeShop(template='blank'){
 if(template==='blank')return {theme:'sage',shopName:'새 MY샵',subtitle:'',sections:[],addOrder:[...defaultAddOrder]};
 if(template==='showcase')return makeShowcaseShop();
 const list=template==='mono'?['hero','category','products','table','cta']:template==='sand'?['hero','features','imageLayout','gallery','products','table','text','cta']:['hero','features','products','table','gallery','cta'];
 return {theme:template,shopName:'ON THE PALETTE',subtitle:'G형 선물상자 셀러 가이드 · 샘플',sections:list.map(newSection)};
}
const ui={tabId:null,selectedId:null,itemId:null,view:'desktop',previewMode:false,initialized:false,fullPreview:false,fullZoom:75,presetOpen:false,exampleOpen:false,exampleChoice:'showcase',addReorder:false,addDraft:null,addDragId:null,addHoldTimer:null,addHoldStart:null,addHoldFired:false};
const toolUi={docked:false,moved:false,x:30,y:125,charMode:null,charGroup:'all',range:null};
const getTab=()=>currentTab()?.type==='myshop'?currentTab():null;
const getShop=()=>getTab()?.myshop||null;
const selected=()=>getShop()?.sections.find(s=>s.id===ui.selectedId)||null;
const selectedItem=s=>s?.items?.find(i=>i.id===ui.itemId)||null;
const theme=()=>{const shop=getShop();const base=palette[shop?.theme]||palette.sage;const custom=shop?.themeColors||{};return Object.fromEntries(Object.entries(base).map(([k,v])=>[k,/^#[0-9a-f]{6}$/i.test(custom[k]||'')?custom[k]:v]));};
const accentStyle=()=>{const t=theme();return `--accent:${t.accent};--dark:${t.dark};--brand-bg:${t.light};--page:${t.page};--art:${t.art}`};
function msStickerAfter(owner,field){const list=owner?.stickerFields?.[field];if(!Array.isArray(list)||!list.length)return '';return `<span class="df-inline-sticker-images">${list.map(st=>safeImgSrc(st.src)?`<img src="${escapeHtml(st.src)}" alt="${escapeHtml(st.name||'이모티콘')}" title="${escapeHtml(st.name||'이모티콘')}" loading="lazy">`:'').join('')}</span>`}
function insertMyshopSticker(st){const owner=activeText.owner,field=activeText.field;if(!owner||!field)return;if(!owner.stickerFields||typeof owner.stickerFields!=='object')owner.stickerFields={};if(!Array.isArray(owner.stickerFields[field]))owner.stickerFields[field]=[];owner.stickerFields[field].push({id:st.id,name:st.name,src:st.src});renderPreviewOnly();renderProperties();toast('선택한 문구 옆에 이미지 이모티콘을 추가했습니다.','success')}
const imageTag=(src,alt)=>`<img src="${escapeHtml(src||art.kraft)}" alt="${escapeHtml(alt||'상품 이미지')}" loading="lazy">`;
const linkAttr=link=>safeLink(link)?`href="${escapeHtml(safeLink(link))}" target="_blank" rel="noopener noreferrer"`:'href="#" data-no-link="1"';
function ensure(){
 const t=getTab();if(!t)return null;
 if(!t.myshop||!Array.isArray(t.myshop.sections))t.myshop=makeShop();
 t.myshop.addOrder=normalizedAddOrder(t.myshop.addOrder);
 t.myshop.sections.forEach(s=>{if(s.type==='table')ensureTableSchema(s);if(s.type==='imageLayout')ensureImageLayout(s)});
 if(ui.tabId!==t.id){ui.tabId=t.id;ui.selectedId=t.myshop.sections[0]?.id||null;ui.itemId=null;ui.previewMode=false;ui.view='desktop';ui.fullPreview=false;ui.presetOpen=false;closeFullPreview();closePresetGallery();closeExampleGallery()}
 if(!t.myshop.sections.some(s=>s.id===ui.selectedId))ui.selectedId=t.myshop.sections[0]?.id||null;
 return t.myshop;
}

// Per-field typography is stored with each section/item, preserving existing projects.
function msStyle(owner,field){return (owner&&owner.textStyles&&owner.textStyles[field])||{}}
function msCssStyle(owner,field){
 const t=msStyle(owner,field),rules=[];
 const family=String(t.family||'').replace(/^pcfont:/,'').replace(/[;<>"'\\]/g,'').trim();
 if(family)rules.push(`font-family:'${family}',sans-serif`);
 if(Number(t.size)>0)rules.push(`font-size:${Math.max(8,Math.min(160,Number(t.size)))}px`);
 if(Number(t.weight)>0)rules.push(`font-weight:${Math.max(100,Math.min(900,Number(t.weight)))}`);
 if(/^#[0-9a-f]{6}$/i.test(t.color||''))rules.push(`color:${t.color}`);
 if(['left','center','right','justify'].includes(t.align))rules.push(`text-align:${t.align}`);
 if(t.align==='justify')rules.push('display:block','width:100%');
 if(Number(t.lineHeight)>0)rules.push(`line-height:${Math.max(.8,Math.min(3,Number(t.lineHeight)))}`);
 if(Number.isFinite(Number(t.letterSpacing))&&t.letterSpacing!==undefined)rules.push(`letter-spacing:${Math.max(-5,Math.min(20,Number(t.letterSpacing)))}px`);
 if(Number(t.textIndent)>0)rules.push(`text-indent:${Math.max(0,Math.min(160,Number(t.textIndent)))}px`);
 if(t.underline!==undefined)rules.push(`text-decoration:${t.underline?'underline':'none'}`);
 return rules.join(';');
}
function msRichPlainMatches(rich,plain){
 if(!rich||typeof parseRichRuns!=='function')return false;
 try{
  const runs=parseRichRuns({richHtml:String(rich),content:String(plain??''),fontSize:18,fontWeight:400,fontFamily:'default'});
  const normalize=x=>String(x??'').replace(/\r\n?/g,'\n').replace(/\n+$/,'');
  return normalize(runs.map(r=>r.text||'').join(''))===normalize(plain);
 }catch{return false}
}
function msTextHTML(owner,field,value){
 const plain=String(value??'');
 const stored=owner?.textRich?.[field];
 if(stored&&typeof safeRichMarkup==='function'){
  // Source text is authoritative: stale formatting must never overwrite an edit from properties.
  const clean=safeRichMarkup(stored,plain);
  if(msRichPlainMatches(stored,plain))return clean;
 }
 return escapeHtml(plain).replace(/\r\n|\r|\n/g,'<br>');
}
function msTextAttrs(owner,field,exporting=false,itemId=''){
 const style=msCssStyle(owner,field);
 return `${exporting?'':`data-ms-text="${escapeHtml(field)}" ${itemId?`data-ms-item-id="${escapeHtml(itemId)}"`:''}`}${style?` style="${escapeHtml(style)}"`:''}`;
}
function itemMarkup(s,item,exporting){
 const src=item.img||art.kraft;
 if(s.type==='table'&&(!s.layout||s.layout==='classic')){
  ensureTableSchema(s);
  // Each *data cell* contains the same link, so the visible table has no
  // extra "상품 링크" column.  This is keyboard-accessible and works in static
  // HTML exports without inline scripts.  Unlinked rows remain plain text.
  const linked=!!safeLink(item.link);
  const cell=content=>linked?`<a class="ms-spec-row-anchor" ${linkAttr(item.link)} title="${escapeHtml((item.name||'상품')+' 상세페이지 열기')}">${content}</a>`:content;
  const cols=visibleTableFields(s).map(f=>`<td>${cell(f.key==='name'?`<strong ${msTextAttrs(item,f.key,exporting,item.id)}>${msTextHTML(item,f.key,tableValue(item,f.key))}</strong>`:`<span ${msTextAttrs(item,f.key,exporting,item.id)}>${msTextHTML(item,f.key,tableValue(item,f.key))}</span>`)}</td>`).join('');
  return `<tr class="${linked?'ms-spec-linked-row ':''}${!exporting&&item.id===ui.itemId&&s.id===ui.selectedId?'active-item':''}" data-ms-item="${escapeHtml(item.id)}">${cols}</tr>`;
 }
 if(s.type==='table'&&['photoBelow','photoSide'].includes(s.layout)){
  ensureTableSchema(s);
  const linked=!!safeLink(item.link),active=!exporting&&item.id===ui.itemId&&s.id===ui.selectedId;
  const titleField=tableTitleField(s),codeField=tableCodeField(s),lines=tableLineEntries(s,item);
  return `<a class="ms-size-card ${s.layout==='photoSide'?'ms-size-side':'ms-size-below'} ms-item-card ${active?'active-item':''}" data-ms-item="${escapeHtml(item.id)}" ${linkAttr(item.link)}><div class="ms-size-photo">${safeImgSrc(item.img)?imageTag(item.img,tableValue(item,titleField.key)||'상품 이미지'):'<span class="ms-size-photo-empty">＋ 사진 첨부</span>'}</div><div class="ms-size-copy"><strong ${msTextAttrs(item,titleField.key,exporting,item.id)}>${msTextHTML(item,titleField.key,tableValue(item,titleField.key)||'상품명 입력')}</strong>${codeField&&tableValue(item,codeField.key)?`<small class="ms-size-code" ${msTextAttrs(item,codeField.key,exporting,item.id)}>${msTextHTML(item,codeField.key,tableValue(item,codeField.key))}</small>`:''}<div class="ms-size-lines">${lines.length?lines.map(line=>`<div class="ms-size-line"><span class="ms-size-line-label" data-ms-table-head="${escapeHtml(line.key)}" ${msTextAttrs(s,'tableHeader',exporting)}>${msTextHTML(tableFields(s).find(f=>f.key===line.key),'label',line.label)}</span><b ${msTextAttrs(item,line.key,exporting,item.id)}>${msTextHTML(item,line.key,line.value)}</b></div>`).join(''):`<div class="ms-size-line"><span class="ms-size-line-label">항목</span><b>내용을 입력하세요</b></div>`}</div><span class="ms-size-link">${linked?'상품 보러가기 ↗':'사진·링크 설정'}</span></div></a>`;
 }
 if(s.type==='features')return `<div class="ms-feature ms-item-card" data-ms-item="${escapeHtml(item.id)}"><div class="ms-feature-icon" ${msTextAttrs(item,'icon',exporting,item.id)}>${escapeHtml(item.icon||'✦')}</div><strong ${msTextAttrs(item,'name',exporting,item.id)}>${msTextHTML(item,'name',item.name)}${msStickerAfter(item,'name')}</strong><p ${msTextAttrs(item,'detail',exporting,item.id)}>${msTextHTML(item,'detail',item.detail||'')}${msStickerAfter(item,'detail')}</p></div>`;
 if(s.type==='gallery')return `<a class="ms-photo-card ms-item-card" data-ms-item="${escapeHtml(item.id)}" ${linkAttr(item.link)}><div class="ms-product-img">${imageTag(src,item.name)}</div><strong ${msTextAttrs(item,'name',exporting,item.id)}>${msTextHTML(item,'name',item.name)}${msStickerAfter(item,'name')}</strong></a>`;
 if(s.type==='imageLayout'){
  const active=!exporting&&ui.itemId===item.id&&ui.selectedId===s.id;
  const row=imageLayoutRows(s).find(r=>r.id===item.rowId),index=row?.items.findIndex(it=>it.id===item.id)||0;
  const fixed=false; // v58: each row uses exactly its actual photo count
  const style=fixed?`flex:0 0 ${imageSlotCssWidth(s,index)};width:${imageSlotCssWidth(s,index)};max-width:${imageSlotCssWidth(s,index)};min-width:0;`:`flex:${Math.max(.1,Number(item.weight)||1)} 1 0%;min-width:0;`;
  const photoStyle=`--ms-photo-zoom:${Math.max(25,Math.min(400,Number(item.zoom)||100))/100};--ms-photo-x:${Math.max(-250,Math.min(250,Number(item.panX)||0))}%;--ms-photo-y:${Math.max(-250,Math.min(250,Number(item.panY)||0))}%;--ms-photo-fit:${item.fit==='cover'?'cover':'contain'}`;
  const photo=safeImgSrc(item.img)?`<div class="ms-image-photo-layer" style="${photoStyle}">${imageTag(item.img,item.caption||'이미지')}</div>`:`<div class="ms-image-empty">＋ 사진을 여기에 끌어놓으세요</div>`;
  return `<div class="ms-image-slot ms-item-card ${active?'active-item':''}" data-ms-item="${escapeHtml(item.id)}" draggable="false" style="${style}">${!exporting&&!ui.previewMode?`<span class="ms-image-reorder" draggable="true" data-ms-image-reorder="${escapeHtml(item.id)}" role="button" tabindex="0" aria-label="이 사진의 순서 이동" title="이 손잡이를 누른 채 다른 사진 칸으로 끌면 자리 교환">⠿ <small>순서</small></span>`:''}${item.aboveText?`<div class="ms-image-text-above" ${msTextAttrs(s,'aboveText',exporting,item.id)}>${msTextHTML(item,'aboveText',item.aboveText)}${msStickerAfter(item,'aboveText')}</div>`:''}<div class="ms-image-frame">${safeLink(item.link)?`<a ${linkAttr(item.link)} class="ms-image-photo-link">${photo}</a>`:photo}${item.overlay?`<div class="ms-image-overlay" ${msTextAttrs(s,'overlay',exporting,item.id)}>${msTextHTML(item,'overlay',item.overlay)}${msStickerAfter(item,'overlay')}</div>`:''}${active&&!exporting&&!ui.previewMode?`<span class="ms-photo-resize" data-ms-photo-resize="${escapeHtml(item.id)}" title="사진만 확대·축소">↘</span>`:''}</div>${String(item.caption||'').trim()?`<div class="ms-image-caption" ${msTextAttrs(s,'caption',exporting,item.id)}>${msTextHTML(item,'caption',item.caption)}${msStickerAfter(item,'caption')}</div>`:''}</div>`;
 }
 return `<a class="ms-product-card ms-item-card ${!exporting&&ui.itemId===item.id&&ui.selectedId===s.id?'active-item':''}" data-ms-item="${escapeHtml(item.id)}" ${linkAttr(item.link)}><div class="ms-product-img">${imageTag(src,item.name)}</div><div class="ms-product-info"><strong ${msTextAttrs(item,'name',exporting,item.id)}>${msTextHTML(item,'name',item.name)}${msStickerAfter(item,'name')}</strong><p ${msTextAttrs(item,'detail',exporting,item.id)}>${msTextHTML(item,'detail',item.detail||'')}${msStickerAfter(item,'detail')}</p><span class="ms-linktag ${safeLink(item.link)?'':'invalid'}">${safeLink(item.link)?'상품 자세히 보기':'링크 설정 필요'}</span></div></a>`;
}
function imageLayoutMarkup(section,exporting=false){
 ensureImageLayout(section);
 const rows=imageLayoutRows(section);
 const editable=!exporting&&!ui.previewMode;
 const makeDrop=(text,rowId='',kind='new')=>editable?`<button type="button" class="ms-image-add-zone" data-ms-image-add-zone="${escapeHtml(kind)}" data-ms-row-id="${escapeHtml(rowId)}">${text}</button>`:'';
 const body=rows.map((row,i)=>{
  const height=imageRowHeight(section,row);
  const fixed=false,spec=imageSlotSpec(section),renderCount=row.items.length;
  const slots=Array.from({length:renderCount},(_,j)=>{
   const item=row.items[j];
   const part=item?itemMarkup(section,item,exporting):'';
   if(j>=renderCount-1)return part;
   // Only show draggable width boundaries between two real photos.
   if(item&&row.items[j+1]&&editable)return part+`<div class="ms-image-divider" data-ms-divider-row="${escapeHtml(row.id)}" data-ms-divider-index="${j}" title="드래그해서 사진 너비 비율 변경" role="separator" aria-label="사진 너비 비율 조절"><span>⋮</span></div>`;
   return part+`<div class="ms-image-gap" aria-hidden="true"></div>`;
  }).join('');
  return `<div class="ms-image-row-wrap" data-ms-row-wrap="${escapeHtml(row.id)}"><div class="ms-image-row" data-ms-image-row="${escapeHtml(row.id)}" style="height:${height}px;--ms-row-height:${height}px;width:100%;max-width:100%">${slots}</div>${editable?`<div class="ms-image-row-actions"><button type="button" data-ms-image-add-zone="same" data-ms-row-id="${escapeHtml(row.id)}" ${row.items.length>=3?'disabled':''}>＋ 옆에 사진 (${row.items.length}/3)</button><button type="button" data-ms-image-add-zone="new" data-ms-row-id="${escapeHtml(row.id)}">＋ 아래 새 줄</button><button type="button" data-ms-image-remove-row="${escapeHtml(row.id)}" title="이 줄 삭제">×</button></div>`:''}</div>`;
 }).join('');
 return `<div class="ms-image-layout" data-ms-image-layout="${escapeHtml(section.id)}" style="--ms-image-gap:${Math.max(0,Math.min(24,Number(section.gap)||6))}px;--ms-image-row-gap:${Math.max(0,Math.min(140,Number(section.rowGap)||0))}px">${body}${editable?`<button type="button" class="ms-image-drop-root" data-ms-image-add-zone="new">${rows.length?'＋ 사진을 끌어와 새 줄에 추가':'＋ 사진을 여기로 끌어오거나 클릭하여 시작'}<small>한 줄에 1장 · 2장 · 3장, 경계선을 드래그해 너비 조절</small></button>`:''}</div>`;
}
function sectionMarkup(s,exporting=false){
 if(s.type==='table')ensureTableSchema(s);if(s.type==='imageLayout')ensureImageLayout(s);
 const head=`<h2 class="ms-section-h" ${msTextAttrs(s,'title',exporting)}>${msTextHTML(s,'title',s.title)}${msStickerAfter(s,'title')}</h2><p class="ms-section-desc" ${msTextAttrs(s,'desc',exporting)}>${msTextHTML(s,'desc',s.desc||'')}${msStickerAfter(s,'desc')}</p>`;
 const open=`<section class="ms-section${!exporting&&s.id===ui.selectedId?' selected':''}" data-ms-section="${escapeHtml(s.id)}"${/^#[0-9a-f]{6}$/i.test(s.blockFillColor||'')?` data-ms-block-bg="1" style="--ms-block-bg:${s.blockFillColor};background-color:${s.blockFillColor}"`: ''}><span class="ms-section-flag">✎ ${escapeHtml(sectionLabel[s.type])}</span>${!exporting&&!ui.previewMode?`<span class="ms-section-drag-grip" draggable="true" data-ms-preview-reorder="${escapeHtml(s.id)}" title="블록을 잡고 위아래로 이동" role="button" aria-label="이 블록 순서 변경">⠿ 블록 이동</span>`:''}${!exporting&&!ui.previewMode?`<button type="button" class="ms-preview-delete" data-ms-delete="${escapeHtml(s.id)}" title="이 블록 삭제" aria-label="${escapeHtml(s.title)} 블록 삭제">×</button>`:''}`;
 if(s.type==='hero')return `${open}<div class="ms-hero"><div class="ms-hero-text"><span class="ms-kicker" ${msTextAttrs(s,'kicker',exporting)}>${msTextHTML(s,'kicker',s.kicker||'MY PACKAGING')}</span><h1 ${msTextAttrs(s,'title',exporting)}>${msTextHTML(s,'title',s.title)}${msStickerAfter(s,'title')}</h1><p ${msTextAttrs(s,'desc',exporting)}>${msTextHTML(s,'desc',s.desc)}</p></div><div class="ms-hero-photo">${s.link&&safeLink(s.link)?`<a ${linkAttr(s.link)} style="display:block;width:100%;height:100%">${imageTag(s.img,s.title)}</a>`:imageTag(s.img,s.title)}</div></div></section>`;
 if(s.type==='video'){
  const video=videoInfo(s.videoUrl),ratio=['16:9','9:16','1:1'].includes(s.videoRatio)?s.videoRatio:'16:9';
  // A locally chosen video is stored as a data URL so a saved project and exported
  // single-file HTML remain usable after the original file has been moved.
  const local=/^data:video\/(?:mp4|webm|ogg|quicktime|x-m4v);base64,/i.test(s.videoFileData||'')?s.videoFileData:'';
  const player=local?`<video src="${escapeHtml(local)}" ${s.videoPoster?`poster="${escapeHtml(s.videoPoster)}"`:''} controls preload="metadata" playsinline aria-label="${escapeHtml(s.title||'상품 소개 동영상')}"></video>`:
   video.video?`<video src="${escapeHtml(video.video)}" controls preload="metadata" playsinline aria-label="${escapeHtml(s.title||'상품 소개 동영상')}"></video>`:video.embed?`<iframe src="${escapeHtml(video.embed)}" title="${escapeHtml(s.title||'상품 소개 동영상')}" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`:
   video.link?`<div class="ms-video-fallback"><span class="ms-video-play">▶</span><p>이 주소는 미리보기 내장 재생을 지원하지 않습니다.</p><a ${linkAttr(video.link)}>↗ 동영상 링크 열기</a></div>`:
   `<div class="ms-video-fallback"><span class="ms-video-play">▶</span><p>오른쪽에서 내 동영상 파일을 등록하거나 동영상 링크를 입력해 주세요.</p></div>`;
  return `${open}<div class="ms-section-content ms-video-section">${head}<div class="ms-video-frame" style="aspect-ratio:${escapeHtml(ratio.replace(':',' / '))}">${player}</div>${local?`<p class="ms-video-url">파일 영상 · ${escapeHtml(s.videoFilename||'사용자 동영상')}</p>`:video.link?`<p class="ms-video-url"><a ${linkAttr(video.link)}>↗ 원본 동영상 열기</a></p>`:''}</div></section>`;
 }
 if(s.type==='points')return `${open}<div class="ms-points-showcase" style="--point-accent:${/^#[0-9a-f]{6}$/i.test(s.accent||'')?s.accent:'#e52529'}"><div class="ms-points-photo">${imageTag(s.img||art.white,'상품 배경 이미지')}</div><div class="ms-points-content"><h2 ${msTextAttrs(s,'title',exporting)}>${msTextHTML(s,'title',s.title)}${msStickerAfter(s,'title')}</h2><p ${msTextAttrs(s,'desc',exporting)}>${msTextHTML(s,'desc',s.desc||'')}</p><div class="ms-points-list">${(s.items||[]).map(it=>`<div class="ms-point-item ms-item-card" data-ms-item="${escapeHtml(it.id)}"><strong ${msTextAttrs(it,'name',exporting,it.id)}>${msTextHTML(it,'name',it.name||'Point')}</strong><span ${msTextAttrs(it,'detail',exporting,it.id)}>${msTextHTML(it,'detail',it.detail||'장점 입력')}</span></div>`).join('')}</div></div></div></section>`;
 if(s.type==='reviews'){
  const floating=s.displayStyle==='floating';
  const disclaimer='<p class="ms-review-disclaimer">디자인 예시 · 실제 구매 후기로 교체하고 사진 사용 허락을 확인하세요.</p>';
  const items=(s.items||[]).map((it,i)=>{
   const name=`<strong ${msTextAttrs(it,'name',exporting,it.id)}>${msTextHTML(it,'name',it.name||'후기 제목을 입력하세요')}</strong>`;
   const detail=`<p ${msTextAttrs(it,'detail',exporting,it.id)}>${msTextHTML(it,'detail',it.detail||'실제 후기 내용 입력')}</p>`;
   if(!floating)return `<article class="ms-review-card ms-item-card" data-ms-item="${escapeHtml(it.id)}">${safeImgSrc(it.img)?`<div class="ms-review-photo">${imageTag(it.img,'후기 이미지')}</div>`:''}${name}${detail}</article>`;
   const stars=Number(it.rating)>0?'★'.repeat(Math.min(5,Number(it.rating))):'☆☆☆☆☆';
   return `<div class="ms-review-story ${i%2?'reverse':''} ms-item-card" data-ms-item="${escapeHtml(it.id)}"><div class="ms-review-round-photo">${safeImgSrc(it.img)?imageTag(it.img,'후기 사진 예시'):'<span>사진 추가</span>'}</div><div class="ms-review-floating-card"><div class="ms-review-stars" aria-label="${Number(it.rating)>0?`별점 ${Number(it.rating)}점`:'별점 미입력'}">${stars}<small> · ${escapeHtml(it.author||'편집용')}</small></div>${name}${detail}<span class="ms-review-placeholder">실제 구매 후기 내용으로 교체 필요</span></div></div>`;
  }).join('');
  return floating?`${open}<div class="ms-section-content ms-reviews-section ms-reviews-floating"><div class="ms-review-headline"><span>REVIEW LAYOUT</span>${head}</div>${disclaimer}<div class="ms-review-stories">${items}</div></div></section>`:`${open}<div class="ms-section-content ms-reviews-section">${head}${disclaimer}<div class="ms-review-grid">${items}</div></div></section>`;
 }
 if(s.type==='sizeGuide'){
  const photoStyle=`--ms-guide-zoom:${Math.max(25,Math.min(400,Number(s.photoZoom)||100))/100};--ms-guide-x:${Math.max(-250,Math.min(250,Number(s.photoPanX)||0))}%;--ms-guide-y:${Math.max(-250,Math.min(250,Number(s.photoPanY)||0))}%;--ms-guide-fit:${s.photoFit==='cover'?'cover':'contain'}`;
  const active=!exporting&&!ui.previewMode&&ui.selectedId===s.id;
  return `${open}<div class="ms-section-content ms-size-guide">${head}<div class="ms-size-guide-photo ${active?'ms-size-guide-selected':''}" data-ms-size-guide-photo="${escapeHtml(s.id)}">${safeImgSrc(s.img)?`<div class="ms-size-guide-photo-layer" style="${photoStyle}">${imageTag(s.img,'사이즈 측정 사진')}</div>`:'<div class="ms-size-guide-placeholder">＋ 오른쪽에서 사진을 첨부하세요</div>'}${active&&safeImgSrc(s.img)?'<span class="ms-size-guide-resize" data-ms-size-guide-resize title="사진만 확대·축소">↘</span>':''}</div>${s.notes?`<div class="ms-size-guide-notes" ${msTextAttrs(s,'notes',exporting)}>${msTextHTML(s,'notes',s.notes)}</div>`:''}</div></section>`;
 }
 if(s.type==='cta')return `${open}<div class="ms-cta"><h2 ${msTextAttrs(s,'title',exporting)}>${msTextHTML(s,'title',s.title)}${msStickerAfter(s,'title')}</h2><p ${msTextAttrs(s,'desc',exporting)}>${msTextHTML(s,'desc',s.desc)}</p><a ${linkAttr(s.link)}><span ${msTextAttrs(s,'button',exporting)}>${escapeHtml(s.button||'상품 자세히 보기')}</span> ↗</a></div></section>`;
 if(s.type==='text'){
  const style=['shipping','shippingFast','shippingWarm','shippingSceneGreen','shippingScenePeach','contact','event','benefit','plain'].includes(s.noticeStyle)?s.noticeStyle:'plain';
  const accent=/^#[0-9a-f]{6}$/i.test(s.noticeAccent||'')?s.noticeAccent:'#187b79';
  const bg=/^#[0-9a-f]{6}$/i.test(s.noticeBackground||'')?s.noticeBackground:'#f1f7f6';
  if(style==='contact')return `${open}<div class="ms-section-content ms-contact-section"><h2 ${msTextAttrs(s,'title',exporting)}>${msTextHTML(s,'title',s.title||'고객센터')}</h2><h3>상담전화</h3><div class="ms-contact-card"><div><strong ${msTextAttrs(s,'contactPhone',exporting)}>${msTextHTML(s,'contactPhone',s.contactPhone||'전화번호를 입력하세요')}</strong><p ${msTextAttrs(s,'contactHours',exporting)}>${msTextHTML(s,'contactHours',s.contactHours||'상담시간 입력')}</p><p ${msTextAttrs(s,'contactBreak',exporting)}>${msTextHTML(s,'contactBreak',s.contactBreak||'점심시간 입력')}</p></div><span class="ms-contact-art" aria-hidden="true">☎</span></div><h3>이메일</h3><div class="ms-contact-card"><div><strong ${msTextAttrs(s,'contactEmail',exporting)}>${msTextHTML(s,'contactEmail',s.contactEmail||'이메일을 입력하세요')}</strong></div><span class="ms-contact-art" aria-hidden="true">✉</span></div></div></section>`;
  if(style==='shippingFast'||style==='shippingWarm')return `${open}<div class="ms-section-content ms-ship-design ${style==='shippingFast'?'ms-ship-mint':'ms-ship-orange'}" style="--notice-accent:${accent};--notice-bg:${bg}"><div class="ms-ship-left"><div class="ms-ship-pill" ${msTextAttrs(s,'shippingCutoff',exporting)}>${msTextHTML(s,'shippingCutoff',s.shippingCutoff||'주문 마감 시각 입력')}</div><h2 ${msTextAttrs(s,'shippingHeadline',exporting)}>${msTextHTML(s,'shippingHeadline',s.shippingHeadline||'빠른 배송 안내')}</h2><p ${msTextAttrs(s,'shippingFinePrint',exporting)}>${msTextHTML(s,'shippingFinePrint',s.shippingFinePrint||'배송 안내를 입력하세요')}</p></div><div class="ms-ship-art" aria-hidden="true"><span class="ms-ship-cloud">☁</span><span class="ms-ship-clock">◷</span><span class="ms-ship-truck">🚚</span><span class="ms-ship-box">▣ ▣</span></div></div></section>`;
  if(style==='shippingSceneGreen'||style==='shippingScenePeach')return `${open}<div class="ms-section-content ms-ship-scene ${style==='shippingSceneGreen'?'ms-ship-scene-green':'ms-ship-scene-peach'}"><div class="ms-ship-scene-copy"><div class="ms-ship-scene-pill" ${msTextAttrs(s,'shippingCutoff',exporting)}>${msTextHTML(s,'shippingCutoff',s.shippingCutoff||'마감 안내 입력')}</div><h2 ${msTextAttrs(s,'shippingHeadline',exporting)}>${msTextHTML(s,'shippingHeadline',s.shippingHeadline||'배송 안내')}</h2><p ${msTextAttrs(s,'shippingFinePrint',exporting)}>${msTextHTML(s,'shippingFinePrint',s.shippingFinePrint||'배송 정책 안내를 입력하세요.')}</p></div></div></section>`;

  return `${open}<div class="ms-section-content ms-notice-content"><div class="ms-notice-design ms-notice-${style}" style="--notice-accent:${accent};--notice-bg:${bg}"><span class="ms-notice-icon" aria-hidden="true">${escapeHtml(s.noticeIcon||({shipping:'🚚',event:'🎉',benefit:'🎁',plain:'ⓘ'}[style]))}</span><div class="ms-notice-copy"><h2 ${msTextAttrs(s,'title',exporting)}>${msTextHTML(s,'title',s.title||'안내 사항')}${msStickerAfter(s,'title')}</h2><p ${msTextAttrs(s,'desc',exporting)}>${msTextHTML(s,'desc',s.desc||'안내 문구를 입력하세요.')}${msStickerAfter(s,'desc')}</p></div></div></div></section>`;
 }

 if(s.type==='table'){
  const layout=s.layout||'classic';const items=(s.items||[]).map(i=>itemMarkup(s,i,exporting)).join('');const headers=visibleTableFields(s).map(f=>`<th data-ms-table-head="${escapeHtml(f.key)}"><span class="ms-th-editable" data-ms-field-label="${escapeHtml(f.key)}" ${msTextAttrs(s,'tableHeader',exporting)}>${msTextHTML(f,'label',f.label)}</span></th>`).join('');
  return layout==='classic'?`${open}<div class="ms-section-content">${head}<div class="ms-spec-wrap"><table class="ms-spec"><thead><tr>${headers}</tr></thead><tbody>${items}</tbody></table></div></div></section>`:`${open}<div class="ms-section-content">${head}<div class="ms-size-grid ${layout==='photoSide'?'side-layout':'below-layout'}" style="--ms-cols:${clampColumns(s.columns,layout==='photoSide'?2:4)}">${items}</div></div></section>`;
 }
 if(s.type==='imageLayout')return `${open}<div class="ms-section-content ms-image-section">${s.title||s.desc?head:''}${imageLayoutMarkup(s,exporting)}</div></section>`;
 if(s.type==='features')return `${open}<div class="ms-section-content">${head}<div class="ms-features-grid">${(s.items||[]).map(i=>itemMarkup(s,i,exporting)).join('')}</div></div></section>`;
 if(s.type==='gallery')return `${open}<div class="ms-section-content">${head}<div class="ms-photo-grid" style="--ms-cols:${clampColumns(s.columns)}">${(s.items||[]).map(i=>itemMarkup(s,i,exporting)).join('')}</div></div></section>`;
 return `${open}<div class="ms-section-content">${head}<div class="ms-card-grid" style="--ms-cols:${clampColumns(s.columns)}">${(s.items||[]).map(i=>itemMarkup(s,i,exporting)).join('')}</div></div></section>`;
}
function pageMarkup(exporting=false){const shop=getShop();if(!shop)return '';
 if(!shop.sections.length)return exporting?'<div class="ms-page" style="height:50px;background:#fff"></div>':`<div class="ms-blank-page"><div class="ms-blank-symbol">▦</div><h3>빈 캔버스에서 시작하세요</h3><p>왼쪽에서 필요한 구성요소를 추가하거나, 완성된 예시를 미리 본 후 불러올 수 있습니다.</p><div class="ms-blank-actions"><button type="button" class="ms-btn primary" data-ms-empty-add>＋ 구성요소 추가</button><button type="button" class="ms-btn" data-ms-open-examples>▣ 예시 불러오기</button></div></div>`;
 return `<div class="ms-page ${ui.view==='mobile'&&!exporting?'ms-mobile':''} ${!exporting&&!ui.previewMode?'edit-mode':''}" style="${accentStyle()}">${shop.sections.map(s=>sectionMarkup(s,exporting)).join('')}<footer class="ms-footer">${escapeHtml(shop.shopName)} · ${escapeHtml(shop.subtitle)}${!exporting?' · 샘플 가이드':''}</footer></div>`;
}
function stageStructure(){
 if($ms('myshopWorkspace'))return;
 const root=document.createElement('div');root.id='myshopWorkspace';root.innerHTML=`<aside class="ms-sidebar"><div class="ms-eyebrow">MY SHOP STUDIO</div><div class="ms-head" style="margin:4px 0 15px"><strong>샵 가이드 디자인</strong><span class="ms-tag">셀러용</span></div><div class="ms-head"><strong>① 디자인 템플릿</strong><button class="ms-btn small" type="button" data-ms-open-examples>예시 불러오기</button></div><div id="msTemplates" class="ms-template-grid"></div><div id="msThemePalette"></div><div class="ms-divider"></div><div class="ms-head"><strong>② 페이지 구성</strong><span class="ms-muted">끌어서 이동 · × 삭제</span></div><div id="msSections" class="ms-section-list"></div><div class="ms-divider"></div><div class="ms-head"><strong>③ 구성 요소 추가</strong><button type="button" class="ms-btn small" data-ms-order-edit title="길게 눌러도 순서를 편집할 수 있습니다">⠿ 순서 편집</button></div><div id="msAddControls" class="ms-add-reorder-controls hidden"><span>아이콘이 흔들리면 드래그로 순서를 변경하세요.</span><button type="button" class="ms-btn small" data-ms-order-reset>기본 순서</button><button type="button" class="ms-btn small" data-ms-order-cancel>취소</button><button type="button" class="ms-btn primary" data-ms-order-apply>적용</button></div><div id="msAdd" class="ms-add-sections"></div><button type="button" class="ms-recommend-trigger" id="msPresetOpen">✦ 추천 구성요소 디자인 보기 (6종)</button><div class="ms-help">✦ <b>처음 시작한다면</b><br>1. 구성요소 직접 추가 또는 예시 미리보기 → 2. 사진 교체 → 3. 상품 URL 입력 → 4. 완성본 확인 → 5. HTML/JPG 저장<br><br>제품 규격과 혜택 문구는 반드시 실제 판매 정보를 확인해 변경해 주세요.</div></aside><div class="ms-stage"><div class="ms-top"><div><div class="ms-eyebrow">ON THE PALETTE · SELLER GUIDE</div><h2>MY샵 꾸미기</h2><p>네이버 스마트스토어용 샵 구성 예시 · 링크형 HTML + 이미지 JPG</p></div><div class="ms-top-actions"><button class="ms-btn" id="msDevice">모바일 보기</button><button class="ms-btn" id="msPreviewToggle">↗ 링크 테스트</button><button class="ms-btn" id="msExportHtml">HTML 저장</button><button class="ms-btn primary" id="msExportJpg">JPG 저장</button><button class="ms-btn ms-full-preview-trigger" id="msFullPreviewOpen" type="button" title="편집 표시 없이 전체 페이지 확인" aria-label="MY샵 완성본 미리보기 열기"><span class="ms-full-preview-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg></span><span>완성본 미리보기</span></button></div></div><div id="msPreviewScroll" class="ms-preview-scroll"><div class="ms-preview-meta"><span>가이드 디자인 미리보기</span><span>실제 상품 사진·링크를 등록해 사용하세요</span></div><div id="msPreview"></div><div class="ms-preview-legend">✦ <b>편집 모드:</b> 가운데 섹션이나 상품을 누르면 오른쪽에서 수정할 수 있습니다. <b>텍스트 더블클릭</b>: 바로 수정 · <b>사진 아래 설명 클릭</b>: 즉시 편집 · <b>블록 오른쪽 위 × / Delete</b>: 선택 블록 삭제 · <b>이미지 배치</b>: 사진을 드래그 앤 드롭 또는 업로드 · <b>링크 테스트</b>: 상품 페이지 열기</div></div></div><aside class="ms-properties"><div class="ms-eyebrow">EASY EDIT</div><h2 class="ms-prop-title">쉽게 꾸미는 내 샵</h2><div id="msProperties"></div></aside>`;
 $ms('editorView').appendChild(root);
 const examples=document.createElement('div');examples.id='msExampleModal';examples.className='ms-example-modal hidden';examples.setAttribute('role','dialog');examples.setAttribute('aria-modal','true');examples.setAttribute('aria-label','MY샵 예시 선택 및 미리보기');
 examples.innerHTML='<div class="ms-example-shell"><div class="ms-example-head"><div><strong>MY샵 예시 불러오기</strong><small>미리보기를 확인한 뒤 원하는 예시를 선택하세요</small></div><button type="button" class="ms-btn" data-ms-example-close>× 닫기</button></div><div class="ms-example-main"><div id="msExampleChoices" class="ms-example-choices"></div><div class="ms-example-right"><div class="ms-example-viewport"><div id="msExamplePreview" class="ms-example-zoom"></div></div><div class="ms-example-actions"><span>예시 문구·규격은 편집용입니다.</span><button type="button" class="ms-btn primary" data-ms-example-apply>이 예시 사용하기</button></div></div></div></div>';
 root.append(examples);
 root.addEventListener('click',onClick);
 bindAddOrderInteraction(root);
 root.addEventListener('dblclick',onTextDoubleClick);
 root.addEventListener('dragover',onImageDragOver);
 root.addEventListener('drop',e=>{root.querySelectorAll('.ms-reorder-drop-target').forEach(el=>el.classList.remove('ms-reorder-drop-target'));onDropFiles(e)});
 root.addEventListener('dragend',()=>root.querySelectorAll('.ms-reorder-drop-target,.ms-reorder-source').forEach(el=>el.classList.remove('ms-reorder-drop-target','ms-reorder-source')));
 root.addEventListener('pointerdown',startImageDividerDrag);
 root.addEventListener('pointerdown',startPhotoScaleDrag);
 root.addEventListener('pointerdown',startPhotoPanDrag);
 root.addEventListener('pointerdown',startSizeGuideScaleDrag);
 root.addEventListener('pointerdown',startSizeGuidePhotoDrag);
 root.addEventListener('focusout',onTextFocusOut);
 root.addEventListener('keydown',onMyshopTextKeydown);
 // Preserve Enter in older property controls that were authored as single-line inputs.
 const upgradePropertyTextFields=()=>{
  const host=root.querySelector('#msProperties');if(!host)return;
  for(const input of host.querySelectorAll('input[data-ms-field],input[data-ms-table-field-label]')){
   if(input.type!=='text')continue;
   const ta=document.createElement('textarea');
   for(const attr of input.attributes){if(['type','value'].includes(attr.name))continue;ta.setAttribute(attr.name,attr.value)}
   ta.rows=2;ta.classList.add('ms-multiline-field');ta.value=input.value;ta.textContent=input.value;
   input.replaceWith(ta);
  }
 };
 const propObserver=new MutationObserver(()=>upgradePropertyTextFields());
 propObserver.observe(root.querySelector('#msProperties'),{childList:true,subtree:true});
 upgradePropertyTextFields();
 root.addEventListener('input',onInput);
 root.addEventListener('change',onChange);
 root.addEventListener('input',e=>{if(e.target.matches('[data-ms-full-zoom]')){ui.fullZoom=Number(e.target.value)||75;updateFullPreview()}});
 root.addEventListener('dragstart',onDragStart);
 root.addEventListener('dragover',onDragOver);
 root.addEventListener('drop',onDrop);
 root.addEventListener('dragend',()=>{draggingId=null;clearSectionDragStyles();});
 const editorTools=document.createElement('div');editorTools.id='msTextTools';editorTools.className='ms-text-tools hidden';editorTools.setAttribute('aria-label','MY샵 텍스트 글자 서식 도구');root.append(editorTools);
 const dockButton=document.createElement('button');dockButton.type='button';dockButton.id='msTextToolDockButton';dockButton.className='ms-text-tool-dock hidden';dockButton.textContent='T';dockButton.title='텍스트 서식 도구 다시 열기';dockButton.setAttribute('aria-label','텍스트 서식 도구 펼치기');root.append(dockButton);
 editorTools.addEventListener('pointerdown',ev=>{toolUi.interacting=true;if(ev.target.closest('button'))ev.preventDefault();},true);
 editorTools.addEventListener('pointerup',()=>requestAnimationFrame(()=>{toolUi.interacting=false}),true);
 editorTools.addEventListener('pointercancel',()=>{toolUi.interacting=false},true);
 editorTools.addEventListener('pointerdown',ev=>{const head=ev.target.closest('.ms-text-tool-head');if(!head||ev.target.closest('button')||ev.button!==0)return;
   const rect=editorTools.getBoundingClientRect(),sx=ev.clientX,sy=ev.clientY,x=rect.left,y=rect.top;ev.preventDefault();ev.stopPropagation();head.setPointerCapture(ev.pointerId);head.classList.add('dragging');
   const move=e=>{const mx=Math.max(6,window.innerWidth-editorTools.offsetWidth-6),my=Math.max(6,window.innerHeight-Math.min(editorTools.offsetHeight,window.innerHeight-10)-6);toolUi.x=Math.max(6,Math.min(mx,x+e.clientX-sx));toolUi.y=Math.max(6,Math.min(my,y+e.clientY-sy));editorTools.style.left=toolUi.x+'px';editorTools.style.top=toolUi.y+'px';toolUi.moved=true};
   const end=e=>{head.classList.remove('dragging');head.removeEventListener('pointermove',move);head.removeEventListener('pointerup',end);head.removeEventListener('pointercancel',end);try{head.releasePointerCapture(ev.pointerId)}catch{}};
   head.addEventListener('pointermove',move);head.addEventListener('pointerup',end);head.addEventListener('pointercancel',end);
 });
 window.addEventListener('resize',()=>{if(toolUi.docked)positionMyshopDock();else if(!editorTools.classList.contains('hidden'))positionMyshopTools()});
 const modal=document.createElement('div');modal.id='msExcelModal';modal.className='ms-excel-modal hidden';root.append(modal);
 const full=document.createElement('div');full.id='msFullPreview';full.className='ms-full-preview hidden';full.innerHTML=`<div class="ms-fullbar"><strong>◩ MY샵 완성본 미리보기</strong><small>편집 버튼 없이 실제 콘텐츠만 표시됩니다</small><div class="ms-fullbar-actions"><button type="button" data-ms-full-device>PC / 모바일</button><button type="button" data-ms-full-zoom-out>−</button><input type="range" min="30" max="130" step="5" value="75" data-ms-full-zoom aria-label="미리보기 확대 비율"><output id="msFullZoomVal">75%</output><button type="button" data-ms-full-zoom-in>＋</button><button type="button" data-ms-full-close>✕ 편집으로</button></div></div><div class="ms-fullscroll"><div id="msFullContent"></div></div>`;root.append(full);
 const preset=document.createElement('div');preset.id='msPresetModal';preset.className='ms-preset-modal hidden';preset.innerHTML='<div class="ms-preset-dialog" role="dialog" aria-modal="true" aria-label="추천 디자인 구성요소"><div class="ms-preset-heading"><div><b>추천 구성요소 · 디자인 갤러리</b><p>예시를 선택하면 현재 선택한 블록 바로 아래에 추가됩니다.</p></div><button type="button" data-ms-preset-close>× 닫기</button></div><div id="msPresetGrid" class="ms-preset-grid"></div></div>';root.append(preset);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ui.fullPreview){closeFullPreview();e.stopPropagation()}else if(e.key==='Escape'&&ui.presetOpen){closePresetGallery();e.stopPropagation()}});

}
const exampleTemplates=[
 {id:'showcase',title:'G형 실제사진 쇼케이스',desc:'제품 사진·조립 과정·규격표·후기를 함께 소개'},
 {id:'sage',title:'클린 세이지',desc:'차분한 색상·단정한 상품 카드'},
 {id:'sand',title:'웜 베이지',desc:'제품 특징과 이미지 중심 편집'},
 {id:'mono',title:'모던 블랙',desc:'규격표와 상품 카드 중심'}
];
function showExampleGallery(template='showcase'){
 ui.exampleOpen=true;const modal=$ms('msExampleModal');if(!modal)return;
 const list=$ms('msExampleChoices');list.innerHTML=exampleTemplates.map(x=>`<button type="button" class="ms-example-choice ${x.id===template?'selected':''}" data-ms-example-choose="${x.id}"><span class="ms-example-icon">${x.id==='showcase'?'▣':x.id==='sage'?'▥':x.id==='sand'?'▦':'▤'}</span><strong>${x.title}</strong><small>${x.desc}</small></button>`).join('');
 modal.classList.remove('hidden');previewExampleTemplate(template);
}
function previewExampleTemplate(template){
 ui.exampleChoice=template;const pane=$ms('msExamplePreview');if(!pane)return;
 $ms('msExampleChoices')?.querySelectorAll('.ms-example-choice').forEach(el=>el.classList.toggle('selected',el.dataset.msExampleChoose===template));
 const shop=makeShop(template),t=palette[shop.theme]||palette.sage;
 const preview=shop.sections.map(section=>sectionMarkup(section,true)).join('');
 pane.innerHTML=`<div class="ms-page ms-example-document" style="--accent:${t.accent};--dark:${t.dark};--brand-bg:${t.light};width:860px;max-width:none">${preview}<footer class="ms-footer">${escapeHtml(shop.shopName)}</footer></div>`;
}
function applyExampleTemplate(){
 const tab=getTab();if(!tab)return;
 if(getShop()?.sections.length&&!confirm('현재 MY샵 작업을 선택한 예시로 교체할까요? 기존 작업을 프로젝트로 저장한 뒤 진행하는 것을 권장합니다.'))return;
 tab.myshop=makeShop(ui.exampleChoice||'showcase');ui.selectedId=tab.myshop.sections[0]?.id||null;ui.itemId=null;ui.exampleOpen=false;$ms('msExampleModal')?.classList.add('hidden');renderAll();
}
function closeExampleGallery(){ui.exampleOpen=false;$ms('msExampleModal')?.classList.add('hidden')}
function renderTemplates(){const shop=getShop();$ms('msTemplates').innerHTML=[['showcase','G형 실제사진 예시','#f6eee6','#966a44','#e2cdb7'],['sage','클린 세이지','#e7f0eb','#1c7772','#bdcdc5'],['sand','웜 베이지','#f5eadc','#a06d47','#d8bea7'],['mono','모던 블랙','#e9ecee','#252d34','#b2b7bc']].map(([key,name,bg,ink,tile])=>`<button type="button" class="ms-template-card" data-ms-example-preview="${key}" title="예시 페이지를 미리 보고 선택"><div class="ms-template-mini" style="--t-bg:${bg};--t-ink:${ink};--t-tile:${tile}"><b></b><i></i><em></em></div><span>${name}</span></button>`).join('');renderThemePalette()}
const msColorPresets=[['showcase','클래식 브라운'],['sage','클린 민트'],['sand','웜 베이지'],['mono','모던 차콜'],['ocean','오션 블루'],['rose','로즈 핑크'],['violet','라벤더'],['forest','포레스트'],['coral','코랄']];
const msHexColor=v=>/^#[0-9a-f]{6}$/i.test(String(v||''))?String(v).toUpperCase():null;
function renderThemePalette(){const el=$ms('msThemePalette'),shop=getShop();if(!el||!shop)return;const colors=theme();
 const keys=[['accent','강조색'],['dark','제목·본문 진한 색'],['light','포인트 배경'],['page','페이지 배경'],['art','카드·보조 배경']];
 el.innerHTML=`<div class="ms-palette-editor"><div class="ms-palette-title"><strong>🎨 내 쇼핑몰 색상</strong><small>사진·문구 그대로, 색상만 변경</small></div><div class="ms-palette-presets">${msColorPresets.map(([id,label])=>`<button type="button" data-ms-theme-preset="${id}" class="ms-color-swatch ${shop.theme===id&&!shop.themeColors?'selected':''}" title="${label}" aria-label="${label} 색상 적용" aria-pressed="${shop.theme===id&&!shop.themeColors?'true':'false'}" style="--swatch:${palette[id].accent};--swatch-bg:${palette[id].light}"><span></span></button>`).join('')}</div><details class="ms-palette-custom"><summary>＋ 원하는 색 직접 선택 · HEX 코드</summary><div class="ms-palette-controls">${keys.map(([key,label])=>`<label><span>${label}</span><div class="ms-color-pair"><input type="color" data-ms-theme-color="${key}" data-no-hex value="${colors[key]}" title="${label} 선택"><input type="text" data-ms-theme-hex="${key}" value="${colors[key]}" maxlength="7" spellcheck="false" aria-label="${label} HEX 코드" placeholder="#RRGGBB"></div></label>`).join('')}</div><p class="ms-note">예: #2568AE · 프로젝트에 색상 설정이 함께 저장됩니다.</p><button type="button" class="ms-btn small" data-ms-theme-reset>↺ 직접 지정한 색상 초기화</button></details></div>`;
}
function setThemeColor(key,value){const shop=getShop();if(!shop||!['accent','dark','light','page','art'].includes(key))return false;const valid=msHexColor(value);if(!valid)return false;shop.themeColors={...shop.themeColors,[key]:valid};const el=$ms('msThemePalette');for(const control of el?.querySelectorAll(`[data-ms-theme-hex="${key}"],[data-ms-theme-color="${key}"]`)||[])if(control.value!==valid)control.value=valid;el?.querySelectorAll('[data-ms-theme-preset]').forEach(b=>{b.classList.remove('selected');b.setAttribute('aria-pressed','false')});renderPreviewOnly();return true}
function renderSectionList(){const shop=getShop();$ms('msSections').innerHTML=shop.sections.map((s,n)=>`<div class="ms-section-entry ${ui.selectedId===s.id?'selected':''}" data-ms-pick="${escapeHtml(s.id)}" data-ms-reorder="${escapeHtml(s.id)}" draggable="true"><span class="ms-section-grip">⠿</span><div class="ms-section-title"><strong>${n+1}. ${escapeHtml(s.title)}</strong><small>${sectionLabel[s.type]}</small></div><div class="ms-section-actions"><button type="button" class="ms-iconbtn" data-ms-up="${s.id}" title="위로 이동">↑</button><button type="button" class="ms-iconbtn" data-ms-down="${s.id}" title="아래로 이동">↓</button><button type="button" class="ms-iconbtn" data-ms-delete="${s.id}" title="이 블록 삭제" aria-label="${escapeHtml(s.title)} 블록 삭제">×</button></div></div>`).join('')}
function renderAdd(){
 const shop=getShop();if(!shop)return;
 const types=normalizedAddOrder(ui.addReorder?ui.addDraft:shop.addOrder);
 const board=$ms('msAdd');if(!board)return;
 board.classList.toggle('ms-add-jiggle',!!ui.addReorder);
 $ms('msAddControls')?.classList.toggle('hidden',!ui.addReorder);
 board.innerHTML=types.map(type=>`<button class="ms-add-tile ${ui.addReorder?'ms-add-sorting':''}" data-ms-add="${type}" draggable="${ui.addReorder}" type="button"><span class="ms-tile-icon">${addTileIcons[type]}</span><span class="ms-tile-info"><strong>${sectionLabel[type]}</strong><small>${addTileNotes[type]}</small></span>${ui.addReorder?'<span class="ms-tile-step-actions"><span data-ms-order-step="-1" title="위로 이동">↑</span><span data-ms-order-step="1" title="아래로 이동">↓</span></span><span class="ms-tile-grip">⠿</span>':''}</button>`).join('');
}
function beginAddOrderEdit(){if(ui.addReorder)return;ui.addReorder=true;ui.addDraft=normalizedAddOrder(getShop()?.addOrder);ui.addHoldFired=true;renderAdd()}
function finishAddOrderEdit(commit){if(commit&&getShop())getShop().addOrder=normalizedAddOrder(ui.addDraft);ui.addReorder=false;ui.addDraft=null;ui.addDragId=null;ui.addHoldFired=false;renderAdd();if(commit)toast('구성요소 순서를 저장했습니다.','success')}
function moveAddTile(moving,target){if(!ui.addReorder||!moving||!target||moving===target)return;const draft=ui.addDraft||[];const i=draft.indexOf(moving),j=draft.indexOf(target);if(i<0||j<0)return;draft.splice(i,1);draft.splice(j,0,moving);renderAdd()}
function bindAddOrderInteraction(root){
 const board=$ms('msAdd');if(!board||board.dataset.msOrderBound)return;board.dataset.msOrderBound='1';
 const stopHold=()=>{clearTimeout(ui.addHoldTimer);ui.addHoldTimer=null};
 board.addEventListener('pointerdown',e=>{const tile=e.target.closest('[data-ms-add]');if(!tile)return;stopHold();ui.addHoldStart={x:e.clientX,y:e.clientY,id:tile.dataset.msAdd,pointer:e.pointerId};ui.addHoldFired=false;
   if(!ui.addReorder)ui.addHoldTimer=setTimeout(()=>{beginAddOrderEdit()},550);
 });
 board.addEventListener('pointermove',e=>{if(!ui.addHoldStart)return;const dist=Math.hypot(e.clientX-ui.addHoldStart.x,e.clientY-ui.addHoldStart.y);if(dist>9&&!ui.addReorder)stopHold()});
 board.addEventListener('pointerup',e=>{stopHold();if(!ui.addReorder||!ui.addHoldStart)return;const tile=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('[data-ms-add]');if(tile&&ui.addHoldStart.id!==tile.dataset.msAdd){moveAddTile(ui.addHoldStart.id,tile.dataset.msAdd);ui.addHoldFired=true}ui.addHoldStart=null});
 board.addEventListener('pointercancel',()=>{stopHold();ui.addHoldStart=null});
 board.addEventListener('dragstart',e=>{if(!ui.addReorder)return;const tile=e.target.closest('[data-ms-add]');if(!tile)return;ui.addDragId=tile.dataset.msAdd;e.dataTransfer.setData('application/x-ms-add-order',ui.addDragId);e.dataTransfer.effectAllowed='move'});
 board.addEventListener('dragover',e=>{if(ui.addReorder&&e.target.closest('[data-ms-add]')){e.preventDefault();e.dataTransfer.dropEffect='move'}});
 board.addEventListener('drop',e=>{if(!ui.addReorder)return;const target=e.target.closest('[data-ms-add]');if(target&&ui.addDragId){e.preventDefault();moveAddTile(ui.addDragId,target.dataset.msAdd)}ui.addDragId=null});
 board.addEventListener('dragend',()=>ui.addDragId=null);
}

const presetGallery=[
 {id:'point-red',title:'포인트 3 · 강조형',desc:'굵은 타이틀과 3가지 핵심 장점을 강조',type:'points',icon:'❶',theme:'coral'},
 {id:'point-clean',title:'포인트 3 · 깔끔형',desc:'강조 색상이 차분한 기능 소개',type:'points',icon:'✦',theme:'mint'},
 {id:'real-review',title:'사진 교차형 고객 후기',desc:'원형 사진 + 떠 있는 흰색 후기 카드 3개',type:'reviews',icon:'❞',theme:'sand'},
 {id:'process',title:'사진으로 보는 제작 과정',desc:'사진 1~3장을 나란히 배치하고 비교',type:'imageLayout',icon:'▥',theme:'slate'},
 {id:'measurement',title:'사이즈 측정 + 규격표',desc:'측정 이미지와 외경·내경 표를 묶어 추가',type:'sizeGuide',icon:'📏',theme:'blue'},
 {id:'comparison',title:'상품 규격 비교표',desc:'외경·내경·색상 항목을 비교하는 표',type:'table',icon:'▤',theme:'neutral'}
];
function presetThumbnail(id){
 switch(id){
  case 'point-red':return `<div class="ms-thumb-heading"></div><div class="ms-thumb-point"><b>Point 1</b><i></i></div><div class="ms-thumb-point"><b>Point 2</b><i></i></div><div class="ms-thumb-point"><b>Point 3</b><i></i></div>`;
  case 'point-clean':return `<div class="ms-thumb-heading"></div><div class="ms-thumb-point"><b>01</b><i></i></div><div class="ms-thumb-point"><b>02</b><i></i></div><div class="ms-thumb-point"><b>03</b><i></i></div>`;
  case 'real-review':return `<div class="ms-thumb-heading"></div><div class="ms-thumb-reviews"><div><em>사진</em><i></i><i></i></div><div><em>사진</em><i></i><i></i></div></div>`;
  case 'process':return `<div class="ms-thumb-heading"></div><div class="ms-thumb-photos"><span>${imageTag(art.kraft,'상자')}</span><span>${imageTag(art.white,'상자')}</span><span>${imageTag(art.black,'상자')}</span></div>`;
  case 'measurement':return `<div class="ms-thumb-heading"></div><div class="ms-thumb-measure"><span>${imageTag(art.kraft,'상자')}</span><div><i></i><i></i><i></i></div></div>`;
  case 'comparison':return `<div class="ms-thumb-heading"></div><div class="ms-thumb-table"><b></b><b></b><b></b><i></i><i></i><i></i><i></i><i></i><i></i></div>`;
  default:return '<div class="ms-thumb-heading"></div>';
 }
}
function showPresetGallery(){ui.presetOpen=true;const modal=$ms('msPresetModal');if(!modal)return;const grid=$ms('msPresetGrid');grid.innerHTML=presetGallery.map(p=>`<button type="button" class="ms-preset-choice ${p.theme}" data-ms-preset-pick="${p.id}"><div class="ms-preset-graphic">${presetThumbnail(p.id)}</div><strong>${p.title}</strong><small>${p.desc}</small><span class="ms-preset-use">＋ 이 디자인 추가</span></button>`).join('');modal.classList.remove('hidden')}
function closePresetGallery(){ui.presetOpen=false;$ms('msPresetModal')?.classList.add('hidden')}
function applyPreset(id){const shop=getShop();if(!shop)return;let parts=[];
 switch(id){
  case 'point-red':parts=[newSection('points')];break;
  case 'point-clean':{const s=newSection('points');s.accent='#1a8a7b';s.title='우리 제품을 선택하는 이유';parts=[s];break}
  case 'real-review':parts=[newSection('reviews')];break;
  case 'process':{const s=newSection('imageLayout');s.title='사진으로 보는 제작 과정';s.desc='각 공정 사진을 올리고 설명을 직접 작성하세요.';parts=[s];break}
  case 'measurement':{const guide=newSection('sizeGuide'),table=newSection('table');table.layout='classic';table.title='외경 · 내경 사이즈 비교표';parts=[guide,table];break}
  case 'comparison':{const table=newSection('table');table.layout='classic';table.title='한눈에 보는 제품 옵션 비교';parts=[table];break}
  default:return;
 }
 const at=shop.sections.findIndex(x=>x.id===ui.selectedId),start=at<0?shop.sections.length:at+1;shop.sections.splice(start,0,...parts);ui.selectedId=parts[0].id;ui.itemId=null;closePresetGallery();renderAll();toast(`${parts.length}개 구성요소가 추가됐습니다. 실제 정보와 사진으로 교체해 주세요.`,'success');
}
function updateFullPreview(){const content=$ms('msFullContent');if(!content)return;const targetWidth=ui.view==='mobile'?420:860;content.style.width=targetWidth+'px';content.style.zoom=(ui.fullZoom/100);content.innerHTML=pageMarkup(true);const page=content.querySelector('.ms-page');if(page){page.style.width=targetWidth+'px';page.style.maxWidth='none';page.style.margin='0 auto';page.classList.toggle('ms-mobile',ui.view==='mobile')}const val=$ms('msFullZoomVal');if(val)val.textContent=ui.fullZoom+'%'}
function openFullPreview(){finishInlineTextEditing();ui.fullPreview=true;ui.fullZoom=75;const modal=$ms('msFullPreview');if(!modal)return;modal.classList.remove('hidden');updateFullPreview();modal.querySelector('[data-ms-full-zoom]').value=String(ui.fullZoom)}
function closeFullPreview(){ui.fullPreview=false;$ms('msFullPreview')?.classList.add('hidden')}
function changeFullZoom(amount){ui.fullZoom=Math.max(30,Math.min(130,ui.fullZoom+amount));$ms('msFullPreview')?.querySelector('[data-ms-full-zoom]')?.setAttribute('value',String(ui.fullZoom));updateFullPreview()}
function inputField(label,field,value,scope='section',type='text'){
 const id=`msf_${scope}_${field}`;
 const multiline=['text','textarea'].includes(type);
 return `<label class="ms-label" for="${id}">${escapeHtml(label)}</label>${multiline?`<textarea id="${id}" class="ms-field ms-multiline-field" data-ms-field="${field}" data-ms-scope="${scope}" rows="${type==='textarea'?3:2}">${escapeHtml(value)}</textarea>`:`<input id="${id}" class="ms-field" type="${type}" data-ms-field="${field}" data-ms-scope="${scope}" value="${escapeHtml(value)}" ${type==='color'?'style="height:42px;padding:4px"':''}>`}`;
}
function linkField(label,field,value,scope='section'){return `<label class="ms-label">${escapeHtml(label)}</label><div class="ms-linkfield"><input class="ms-field" data-ms-field="${field}" data-ms-scope="${scope}" type="url" placeholder="https://smartstore.naver.com/..." value="${escapeHtml(value||'')}"><button class="ms-btn small" data-ms-test="${scope}:${field}" type="button">↗ 확인</button></div><p class="ms-note">네이버 전시 이미지 링크는 등록 상품 또는 허용된 네이버 서비스 주소를 사용하세요.</p>`}
function imageUpload(scope='section'){return `<label class="ms-label">사진 첨부 · 교체</label><button type="button" class="ms-btn" data-ms-upload="${scope}">＋ 내 컴퓨터 사진 불러오기</button><input type="file" class="ms-upload-input" accept="image/*" style="display:none" data-ms-file-scope="${scope}"><p class="ms-note">원본 비율을 유지하고 카드 영역은 꽉 차도록 가운데 기준으로 잘립니다.</p>`}
function shopBasics(){const shop=getShop();return `<div class="ms-head"><strong>공통 샵 설정</strong><span class="ms-tag">가이드 전체</span></div>${inputField('샵/브랜드 이름','shopName',shop.shopName,'shop')}${inputField('하단 소개 문구','subtitle',shop.subtitle,'shop')}`}
function columnSelector(s){const options=s.type==='table'?[2,3,4,5]:[3,4,5,6];return `<div class="ms-prop-panel"><label class="ms-label">한 줄에 표시할 상품 수</label><div class="ms-column-selector">${options.map(n=>`<button type="button" class="ms-btn ${Number(s.columns||5)===n?'primary':''}" data-ms-columns="${n}">${n}열</button>`).join('')}</div><p class="ms-note">추천상품은 PC 화면에서 기본 5열을 권장합니다. 모바일 미리보기에서는 2열로 자동 조정됩니다.</p></div>`}
function msGroupStylePanel(s,field,title){
 const st=msStyle(s,field);
 const families=getMyshopFontOptions();
 const familyChoices=families.map(f=>`<option value="${escapeHtml(f.value)}" ${String(st.family||'default')===f.value?'selected':''}>${escapeHtml(f.label)}</option>`).join('');
 return `<div class="ms-prop-panel ms-typo-group"><div class="ms-head"><strong>${escapeHtml(title)}</strong><span class="ms-tag">그룹 일괄</span></div><label class="ms-label">글꼴</label><select class="ms-field" data-ms-group-style="${field}" data-ms-style-key="family">${familyChoices}</select><div class="ms-typo-row"><label>크기(px)<input class="ms-field" type="number" min="8" max="160" data-ms-group-style="${field}" data-ms-style-key="size" value="${Number(st.size)||15}"></label><label>굵기<select class="ms-field" data-ms-group-style="${field}" data-ms-style-key="weight">${[[300,'Light'],[400,'Regular'],[500,'Medium'],[600,'SemiBold'],[700,'Bold'],[800,'ExtraBold'],[900,'Black']].map(([n,label])=>`<option value="${n}" ${Number(st.weight||700)===n?'selected':''}>${label}</option>`).join('')}</select></label></div><div class="ms-typo-row"><label>글자색<input type="color" data-ms-group-style="${field}" data-ms-style-key="color" value="${/^#[0-9a-f]{6}$/i.test(st.color||'')?st.color:'#283c4e'}"></label><label>HEX 코드<input class="ms-field" type="text" data-ms-group-style="${field}" data-ms-style-key="color" value="${escapeHtml(st.color||'#283c4e')}" placeholder="#283c4e"></label></div><div class="ms-typo-row"><label>행간<input class="ms-field" type="number" min="0.8" max="3" step="0.05" data-ms-group-style="${field}" data-ms-style-key="lineHeight" value="${Number(st.lineHeight)||1.4}"></label><label>자간(px)<input class="ms-field" type="number" min="-5" max="20" step="0.1" data-ms-group-style="${field}" data-ms-style-key="letterSpacing" value="${Number(st.letterSpacing)||0}"></label></div><label class="ms-label">첫 줄 들여쓰기(px)</label><input class="ms-field" type="number" min="0" max="160" step="1" data-ms-group-style="${field}" data-ms-style-key="textIndent" value="${Number(st.textIndent)||0}"><label class="ms-label">정렬</label><select class="ms-field" data-ms-group-style="${field}" data-ms-style-key="align">${[['left','왼쪽'],['center','가운데'],['right','오른쪽'],['justify','양쪽 맞춤']].map(([k,v])=>`<option value="${k}" ${String(st.align||'center')===k?'selected':''}>${v}</option>`).join('')}</select><p class="ms-note">미리보기의 해당 그룹 어느 문구를 더블클릭해도 같은 서식이 전체에 적용됩니다.</p></div>`;
}
function tableEditor(s){
 ensureTableSchema(s);
 const active=s.items.find(i=>i.id===ui.itemId)||s.items[0];
 const layout=s.layout||'classic';
 let out=`<div class="ms-prop-panel"><div class="ms-head"><strong>① 규격표 배치 방식</strong></div><div class="ms-layout-choices"><button type="button" class="ms-layout-choice ${layout==='classic'?'selected':''}" data-ms-layout="classic"><span class="ms-layout-icon">▤</span>일반 표</button><button type="button" class="ms-layout-choice ${layout==='photoBelow'?'selected':''}" data-ms-layout="photoBelow"><span class="ms-layout-icon">▣</span>사진 아래 규격</button><button type="button" class="ms-layout-choice ${layout==='photoSide'?'selected':''}" data-ms-layout="photoSide"><span class="ms-layout-icon">▧</span>사진 옆 규격</button></div>${layout!=='classic'?columnSelector(s):''}<div class="ms-divider"></div><strong>② 엑셀 데이터 자동 입력</strong><p class="ms-note">상품명·외경·내경·색상 등을 엑셀에서 일괄 등록할 수 있습니다.</p><button type="button" class="ms-btn primary ms-import-button" id="msTableExcel">▦ 엑셀 파일 가져오기 (.xls / .xlsx / .csv)</button><button type="button" class="ms-btn ms-import-button" id="msBatchPhoto">▧ 사진 여러 장 연결</button><p class="ms-note">사진 파일명에 상품코드가 있으면 우선 연결합니다. 이름이 일치하지 않으면 업로드 순서대로 채웁니다.</p></div>`;
 out+=`<div class="ms-prop-panel"><div class="ms-head"><strong>③ 항목 주제 편집</strong><span class="ms-tag">${s.fields.length}개</span></div><div class="ms-field-topic-list">${s.fields.map((f,i)=>`<div class="ms-field-topic-row"><span class="ms-field-topic-index">${i+1}</span><input class="ms-field" data-ms-table-field-label="${f.key}" value="${escapeHtml(f.label||'')}" placeholder="항목명"><label class="ms-field-topic-check"><input type="checkbox" data-ms-table-field-visible="${f.key}" ${f.visible!==false?'checked':''}> 표시</label><button type="button" class="ms-iconbtn" data-ms-table-field-delete="${f.key}" ${f.required?'disabled':''} title="항목 삭제">×</button></div>`).join('')}</div><button type="button" class="ms-btn" data-ms-table-field-add="1">＋ 항목 주제 추가</button><p class="ms-note">예: 외경 사이즈 → 제품 규격, 내경 사이즈 → 내부 규격처럼 주제명을 자유롭게 바꿀 수 있습니다.</p></div>`;
 out+=msGroupStylePanel(s,'tableHeader','④ 항목주제 글자 서식 · 전체 열 제목');
 out+=`<div class="ms-prop-panel"><div class="ms-head"><strong>④ 상품 규격 데이터</strong><span class="ms-tag">${s.items.length}개</span></div><div class="ms-compact-rows">${s.items.map((i,n)=>`<div class="ms-compact-entry ${active?.id===i.id?'selected':''}"><button type="button" class="ms-row-pick" data-ms-select-item="${i.id}">${n+1}. ${escapeHtml(i.name||'새 상품')}<small>${escapeHtml(i.code||'')} ${escapeHtml(i.size||'')}</small></button><div><button class="ms-iconbtn" type="button" data-ms-item-up="${i.id}">↑</button><button class="ms-iconbtn" type="button" data-ms-item-down="${i.id}">↓</button><button class="ms-iconbtn" type="button" data-ms-item-delete="${i.id}">×</button></div></div>`).join('')}</div><button type="button" class="ms-btn" data-ms-add-item="1">＋ 상품 규격 추가</button></div>`;
 if(active){
  const rowField=(label,k,val,kind='text')=>`<label class="ms-label">${label}</label>${kind==='text'?`<textarea rows="2" class="ms-field ms-multiline-field" data-ms-scope="item" data-ms-field="${k}" data-ms-item-id="${active.id}">${escapeHtml(val||'')}</textarea>`:`<input type="${kind}" class="ms-field" data-ms-scope="item" data-ms-field="${k}" data-ms-item-id="${active.id}" value="${escapeHtml(val||'')}">`}`;
  out+=`<div class="ms-prop-panel"><strong>⑤ 선택한 규격 편집</strong><p class="ms-note">미리보기에서 사진 또는 규격을 클릭하면 해당 상품을 선택합니다.</p><div class="ms-active-photo">${imageTag(safeImgSrc(active.img)||art.kraft,active.name)}</div><button type="button" class="ms-btn" data-ms-upload="item" data-ms-item-id="${active.id}">＋ 이 상품 사진 교체</button>${s.fields.map(f=>rowField(f.label,f.key,active[f.key]||'' )).join('')}${rowField('상품 연결 URL','link',active.link,'url')}<button type="button" class="ms-btn" data-ms-test-item="${active.id}">↗ 링크 확인</button></div>`;
 }
 return out;
}
function imageLayoutEditor(s){
 ensureImageLayout(s);
 const active=s.items.find(i=>i.id===ui.itemId)||s.items[0];
 const rows=imageLayoutRows(s);
 let out=`<div class="ms-prop-panel"><div class="ms-head"><strong>① 사진 배치 설정</strong><span class="ms-tag">1~3열</span></div><label class="ms-label">사진 사이 간격(px)</label><input class="ms-field" type="number" min="0" max="24" data-ms-scope="section" data-ms-field="gap" value="${escapeHtml(String(s.gap??6))}"><label class="ms-label">사진 줄 사이 여백(px)</label><input class="ms-field" type="number" min="0" max="140" data-ms-scope="section" data-ms-field="rowGap" value="${escapeHtml(String(s.rowGap??26))}"><p class="ms-note"><b>사진을 넣은 개수만큼만 배치:</b> 한 줄에 1장=전체 폭, 2장=2열, 3장=3열입니다. 위아래 줄의 열 수는 서로 영향을 주지 않습니다.</p><label class="ms-label">사진 프레임 높이(px)</label><input class="ms-field" type="number" min="130" max="850" data-ms-uniform-row-height="1" value="${rows.length?imageRowHeight(s,rows[0]):235}" ${s.uniformRowHeight===false?'disabled':''}><label class="ms-height-lock-label"><input type="checkbox" data-ms-uniform-row-toggle="1" ${s.uniformRowHeight!==false?'checked':''}> 모든 줄 같은 높이 (기본)</label><p class="ms-note">기본값은 첫 번째 줄과 똑같은 프레임 높이입니다. 사진 수가 달라져도 세로 크기는 일정하게 유지됩니다. 드래그 순서 변경은 사진 왼쪽 위의 ⠿ 순서 손잡이를 사용하세요.</p><button class="ms-btn" type="button" data-ms-image-add-zone="new">＋ 사진 여러 장 업로드 (새 줄)</button></div>`;
 out+=`<div class="ms-prop-panel"><div class="ms-head"><strong>② 사진 줄 관리</strong><span class="ms-tag">${rows.length}줄 / ${s.items.length}장</span></div>${rows.map((row,i)=>`<div class="ms-image-prop-row"><div class="ms-head"><strong>${i+1}번째 줄 · ${row.items.length}장</strong><button class="ms-iconbtn" type="button" data-ms-image-remove-row="${row.id}" title="이 줄 삭제">×</button></div>${s.uniformRowHeight===false?`<label class="ms-label">이 줄 사진 높이(px)</label><input class="ms-field" type="number" data-ms-row-height="${row.id}" min="130" max="850" value="${imageRowHeight(s,row)}">`:''}<div class="ms-image-mini-items">${row.items.map(it=>`<button type="button" data-ms-select-item="${it.id}" class="${active?.id===it.id?'active':''}">${safeImgSrc(it.img)?imageTag(it.img,it.caption||'사진'):'＋'} </button>`).join('')}</div><button class="ms-btn small" type="button" data-ms-image-add-zone="same" data-ms-row-id="${row.id}" ${row.items.length>=3?'disabled':''}>＋ 이 줄에 사진 붙이기</button></div>`).join('')}<button type="button" class="ms-btn" data-ms-image-add-zone="new">＋ 새 줄 추가</button></div>`;
 if(active){const row=rows.find(r=>r.items.some(it=>it.id===active.id));const index=row?.items.findIndex(it=>it.id===active.id)||0;
  out+=`<div class="ms-prop-panel"><strong>③ 선택 사진 편집</strong><div class="ms-active-photo">${safeImgSrc(active.img)?imageTag(active.img,active.caption||'이미지'):'<div class="ms-image-empty small">사진 없음</div>'}</div><button type="button" class="ms-btn" data-ms-upload="item" data-ms-item-id="${active.id}">＋ 이 사진 교체</button><label class="ms-label">이 줄에서 사진 너비(%)</label><input class="ms-field" type="number" min="12" max="88" data-ms-image-width="${active.id}" value="${Math.round(imageWidths(row)[index]||100)}" ${row?.items.length===1?'disabled':''}><p class="ms-note">미리보기 사진 사이의 ⋮ 경계선을 드래그해도 너비가 바뀝니다.</p><div class="ms-image-scale-tools"><strong>사진 크기·구도 (사진 비율 유지)</strong><label>사진 맞춤<select class="ms-field" data-ms-field="fit" data-ms-scope="item" data-ms-item-id="${active.id}"><option value="contain" ${active.fit!=='cover'?'selected':''}>전체 사진 맞춤 · 잘리지 않음</option><option value="cover" ${active.fit==='cover'?'selected':''}>영역 채우기 · 가장자리 잘릴 수 있음</option></select></label><label>확대 / 축소 (%)<div class="ms-scale-pair"><input type="range" min="25" max="400" step="5" data-ms-photo-zoom="${active.id}" value="${Math.max(25,Math.min(400,Number(active.zoom)||100))}"><input class="ms-field" type="number" min="25" max="400" data-ms-photo-zoom="${active.id}" value="${Math.max(25,Math.min(400,Number(active.zoom)||100))}"></div></label><div class="ms-scale-pair"><label>좌우 위치 (%)<input class="ms-field" type="number" min="-250" max="250" data-ms-field="panX" data-ms-scope="item" data-ms-item-id="${active.id}" value="${Number(active.panX)||0}"></label><label>상하 위치 (%)<input class="ms-field" type="number" min="-250" max="250" data-ms-field="panY" data-ms-scope="item" data-ms-item-id="${active.id}" value="${Number(active.panY)||0}"></label></div><button type="button" class="ms-btn small" data-ms-photo-reset="${active.id}">↺ 사진 크기·위치 초기화</button><p class="ms-note">사진을 누른 채 드래그하면 상자 안에서 이동하고, 오른쪽 아래 ↘ 손잡이로 확대·축소합니다. 사진 상자 크기는 유지됩니다.</p></div><label class="ms-label">사진 위쪽 글자 (사진 위 별도 줄)</label><input class="ms-field" data-ms-scope="item" data-ms-field="aboveText" data-ms-item-id="${active.id}" value="${escapeHtml(active.aboveText||'')}"><label class="ms-label">아래 설명 (비우면 숨김)</label><input class="ms-field" data-ms-scope="item" data-ms-field="caption" data-ms-item-id="${active.id}" value="${escapeHtml(active.caption||'')}"><label class="ms-label">사진 위 텍스트 (비우면 숨김)</label><input class="ms-field" data-ms-scope="item" data-ms-field="overlay" data-ms-item-id="${active.id}" value="${escapeHtml(active.overlay||'')}"><label class="ms-label">이미지 클릭 링크</label><input class="ms-field" type="url" data-ms-scope="item" data-ms-field="link" data-ms-item-id="${active.id}" value="${escapeHtml(active.link||'')}"><button type="button" class="ms-btn" data-ms-image-delete="${active.id}">× 이 사진 삭제</button></div>`;
 }
 out+=msGroupStylePanel(s,'caption','④ 사진 아래 설명 · 일괄 서식');
 out+=msGroupStylePanel(s,'aboveText','⑤ 사진 위쪽 문구 · 일괄 서식');
 return out;
}
function renderProperties(){const shop=getShop(),s=selected(),container=$ms('msProperties');if(!shop||!container)return;
 let html=`${shopBasics()}<div class="ms-divider"></div>`;
 if(!s){container.innerHTML=html+'<p class="ms-note">왼쪽에서 구성 요소를 추가하거나 미리보기의 섹션을 클릭하세요.</p>';return;}
 html+=`<div class="ms-head"><strong>선택한 섹션 편집</strong><span class="ms-tag">${sectionLabel[s.type]}</span></div>`;
 html+=`<div class="ms-prop-panel ms-block-bg-custom"><strong>🎨 블록 전체 배경색</strong><p class="ms-note">이 블록에만 포인트 배경색을 지정합니다. 사진이나 디자인 자체의 색상은 유지됩니다.</p><div class="ms-notice-color-row"><label>색상 직접 선택<input type="color" class="ms-field" data-ms-field="blockFillColor" data-ms-scope="section" value="${/^#[0-9a-f]{6}$/i.test(s.blockFillColor||'')?s.blockFillColor:'#E9F7F2'}"></label><label>HEX 코드<input class="ms-field" type="text" data-ms-block-hex="1" maxlength="7" value="${escapeHtml(s.blockFillColor||'')}" placeholder="#E9F7F2"></label></div><div class="df84-footer"><button type="button" data-ms-section-bg-reset="1">↺ 기본 배경으로</button><small>${s.blockFillColor?'배경색 적용 중':'기본 배경'}</small></div></div>`;
 html+=inputField('섹션 제목','title',s.title);
 if(s.stickerFields&&Object.values(s.stickerFields).some(a=>Array.isArray(a)&&a.length)){
  html+=`<div class="ms-prop-panel"><strong>등록한 이미지 이모티콘</strong><p class="ms-note">제목·설명 옆에 넣은 이모티콘을 삭제할 수 있습니다.</p><div class="ms-sticker-property-list">${Object.entries(s.stickerFields).flatMap(([field,items])=>Array.isArray(items)?items.map((st,i)=>`<span><img src="${escapeHtml(st.src)}" alt="이모티콘"><small>${escapeHtml(field)}</small><button type="button" data-ms-sticker-remove-field="${escapeHtml(field)}" data-ms-sticker-remove-index="${i}" aria-label="이모티콘 제거">×</button></span>`):[]).join('')}</div></div>`;
 }

 if(s.type!=='hero')html+=inputField('부제목 / 설명','desc',s.desc||'','section','textarea');
 html+=`<details class="ms-common-type-settings"><summary>✎ 제목·설명 글자 서식 (글꼴·행간·자간·들여쓰기)</summary>${msGroupStylePanel(s,'title','섹션 제목 서식')}${msGroupStylePanel(s,'desc','섹션 부제목·설명 서식')}</details>`;
 if(s.type==='text'){
  const designs=[['plain','기본 공지','ⓘ','중요 사항을 간단하게'],['shippingSceneGreen','배송 안내 · 민트 배경','🚚','배경 그림형 · 왼쪽 문구'],['shippingScenePeach','배송 안내 · 피치 배경','📦','배경 그림형 · 오른쪽 문구'],['contact','고객센터 안내','☎','전화·이메일 연락처 카드'],['event','이벤트 안내','🎉','기간·참여 방법·혜택'],['benefit','구매 혜택','🎁','사은품·쿠폰·할인 안내']];
  html+=`<div class="ms-notice-choices"><strong>디자인 고르기 · 미리보기</strong><p class="ms-note">선택해도 기존 제목과 문구는 지워지지 않습니다. 배송·이벤트 조건은 실제 정책에 맞게 입력하세요.</p><div class="ms-notice-preset-grid">${designs.map(([id,label,icon,help])=>`<button type="button" data-ms-notice-style="${id}" class="ms-notice-preset ${String(s.noticeStyle||'plain')===id?'selected':''}"><span>${icon}</span><strong>${label}</strong><small>${help}</small></button>`).join('')}</div></div>`;
  if(s.noticeStyle==='contact')html+=`<div class="ms-prop-panel"><strong>고객센터 정보 (예시 데이터)</strong>${inputField('상담 전화번호','contactPhone',s.contactPhone||'전화번호를 입력하세요')}${inputField('상담시간','contactHours',s.contactHours||'')}${inputField('점심시간 / 휴무','contactBreak',s.contactBreak||'')}${inputField('이메일','contactEmail',s.contactEmail||'이메일을 입력하세요')}</div>`;
  if(['shippingFast','shippingWarm','shippingSceneGreen','shippingScenePeach'].includes(s.noticeStyle))html+=`<div class="ms-prop-panel"><strong>배송 디자인 문구 (실제 출고 기준으로 수정)</strong>${inputField('마감 안내','shippingCutoff',s.shippingCutoff||'')}${inputField('주요 강조 문구','shippingHeadline',s.shippingHeadline||'')}${inputField('배송 주의 문구','shippingFinePrint',s.shippingFinePrint||'','section','textarea')}</div>`;
  html+=inputField('안내 아이콘 · 이모티콘','noticeIcon',s.noticeIcon||'ⓘ');
  html+=`<div class="ms-notice-color-row"><label>강조 색상<input type="color" class="ms-field" data-ms-field="noticeAccent" data-ms-scope="section" value="${/^#[0-9a-f]{6}$/i.test(s.noticeAccent||'')?s.noticeAccent:'#187b79'}"></label><label>배경 색상<input type="color" class="ms-field" data-ms-field="noticeBackground" data-ms-scope="section" value="${/^#[0-9a-f]{6}$/i.test(s.noticeBackground||'')?s.noticeBackground:'#f1f7f6'}"></label></div>`;
  container.innerHTML=html;return;
 }
 if(s.type==='video'){
  const ratio=['16:9','9:16','1:1'].includes(s.videoRatio)?s.videoRatio:'16:9';
  html+=`<div class="ms-prop-panel ms-video-upload-panel"><strong>① 내 컴퓨터의 동영상 올리기</strong><p class="ms-note">MP4 · WebM · OGG 영상 선택 (최대 40MB). 프로젝트·HTML에 영상이 포함됩니다.</p><button type="button" class="ms-btn primary" data-ms-video-upload="1">＋ 영상 파일 선택</button>${s.videoFileData?`<div class="ms-video-upload-status"><span>✓ ${escapeHtml(s.videoFilename||'동영상')} 등록됨</span><button type="button" class="ms-btn small" data-ms-video-remove="1">영상 삭제</button></div>`:''}</div>`;
  html+=`<div class="ms-prop-panel"><strong>② 또는 영상 링크 연결</strong>`+inputField('YouTube / Vimeo / 영상 URL','videoUrl',s.videoUrl||'','section','url')+`<p class="ms-note">동영상 파일을 등록하면 파일 영상이 우선 표시됩니다. 영상 파일을 삭제하면 링크가 다시 표시됩니다.</p></div>`;
  html+=`<label class="ms-label" for="msVideoRatio">재생 화면 비율</label><select class="ms-field" id="msVideoRatio" data-ms-field="videoRatio" data-ms-scope="section">${[['16:9','가로형 16:9'],['9:16','세로형 9:16'],['1:1','정사각형 1:1']].map(([v,t])=>`<option value="${v}" ${ratio===v?'selected':''}>${t}</option>`).join('')}</select><p class="ms-note">브라우저에 따라 지원하는 동영상 코덱이 다를 수 있습니다. JPG에서는 영상의 대표 장면이 정지 사진으로 표시됩니다.</p>`;
  container.innerHTML=html;return;
 }
 if(s.type==='sizeGuide'){
  html+=imageUpload('section')+`<div class="ms-image-scale-tools"><strong>사진 크기 · 위치 (프레임 고정)</strong><label>사진 맞춤<select class="ms-field" data-ms-scope="section" data-ms-field="photoFit"><option value="contain" ${s.photoFit!=='cover'?'selected':''}>사진 전체 맞춤</option><option value="cover" ${s.photoFit==='cover'?'selected':''}>영역 꽉 채우기</option></select></label><label>사진 확대 / 축소 (%)<div class="ms-scale-pair"><input type="range" min="25" max="400" step="5" data-ms-guide-zoom value="${Math.max(25,Math.min(400,Number(s.photoZoom)||100))}"><input class="ms-field" type="number" min="25" max="400" data-ms-guide-zoom value="${Math.max(25,Math.min(400,Number(s.photoZoom)||100))}"></div></label><div class="ms-scale-pair"><label>좌우 이동 (%)<input class="ms-field" type="number" min="-250" max="250" data-ms-scope="section" data-ms-field="photoPanX" value="${Number(s.photoPanX)||0}"></label><label>상하 이동 (%)<input class="ms-field" type="number" min="-250" max="250" data-ms-scope="section" data-ms-field="photoPanY" value="${Number(s.photoPanY)||0}"></label></div><button class="ms-btn small" type="button" data-ms-guide-reset>↺ 사진 위치·크기 초기화</button><p class="ms-note">사진을 클릭한 채 끌면 상자 안에서만 움직이고, 오른쪽 아래 ↘ 손잡이를 끌면 사진만 확대·축소됩니다.</p></div>`;
  html+=inputField('측정 방법 / 주의 문구 (사진 아래)','notes',s.notes||'','section','textarea');
  container.innerHTML=html;return;
 }
 if(s.type==='points'){
  html+=imageUpload('section')+`<label class="ms-label">강조 색상</label><input class="ms-field" type="color" data-ms-field="accent" data-ms-scope="section" value="${/^#[0-9a-f]{6}$/i.test(s.accent||'')?s.accent:'#e52529'}">`;
  html+=`<div class="ms-prop-panel"><div class="ms-head"><strong>포인트 항목</strong><button type="button" class="ms-btn small" data-ms-add-item="1">＋ 추가</button></div>${s.items.map((it,i)=>`<div class="ms-point-editor"><b>${i+1}번 포인트</b><button type="button" class="ms-iconbtn" data-ms-item-delete="${it.id}" title="이 항목 삭제">×</button><label class="ms-label">Point 제목</label><input class="ms-field" data-ms-scope="item" data-ms-item-id="${it.id}" data-ms-field="name" value="${escapeHtml(it.name)}"><label class="ms-label">핵심 설명</label><textarea class="ms-field" data-ms-scope="item" data-ms-item-id="${it.id}" data-ms-field="detail">${escapeHtml(it.detail)}</textarea></div>`).join('')}</div>`;
  container.innerHTML=html;return;
 }
 if(s.type==='reviews'){
  html+=`<label class="ms-label">후기 디자인 배치</label><select class="ms-field" data-ms-scope="section" data-ms-field="displayStyle"><option value="floating" ${s.displayStyle==='floating'?'selected':''}>사진 교차형 · 원형 이미지 + 카드</option><option value="grid" ${s.displayStyle!=='floating'?'selected':''}>일반 2열 카드형</option></select><p class="ms-note">처음 보이는 문구는 실제 고객 후기가 아닌 편집용 예시입니다. 실제 구매자의 동의를 받은 후기만 등록하세요.</p><div class="ms-prop-panel"><div class="ms-head"><strong>고객 후기 카드</strong><button type="button" class="ms-btn small" data-ms-add-item="1">＋ 후기 추가</button></div>${s.items.map((it,i)=>`<div class="ms-review-editor"><div class="ms-head"><b>${i+1}번째 후기</b><button type="button" class="ms-iconbtn" data-ms-item-delete="${it.id}">×</button></div><button type="button" class="ms-btn" data-ms-upload="item" data-ms-item-id="${it.id}">＋ 고객 후기 사진 첨부</button><label class="ms-label">후기 제목 / 요약</label><input class="ms-field" data-ms-scope="item" data-ms-item-id="${it.id}" data-ms-field="name" value="${escapeHtml(it.name||'')}"><label class="ms-label">구매자 표시 (선택 · 비식별)</label><input class="ms-field" data-ms-scope="item" data-ms-item-id="${it.id}" data-ms-field="author" value="${escapeHtml(it.author||'')}" placeholder="예: 실제 후기의 마스킹된 닉네임"><label class="ms-label">후기 내용</label><textarea class="ms-field" data-ms-scope="item" data-ms-item-id="${it.id}" data-ms-field="detail">${escapeHtml(it.detail||'')}</textarea><label class="ms-label">실제 별점 (없으면 표시하지 않음)</label><select class="ms-field" data-ms-scope="item" data-ms-item-id="${it.id}" data-ms-field="rating">${[[0,'없음 / 예시'],[1,'★ 1점'],[2,'★★ 2점'],[3,'★★★ 3점'],[4,'★★★★ 4점'],[5,'★★★★★ 5점']].map(([num,label])=>`<option value="${num}" ${Number(it.rating||0)===num?'selected':''}>${label}</option>`).join('')}</select></div>`).join('')}</div>`;container.innerHTML=html;return;
 }
 if(s.type==='table'){html+=`<div class="ms-divider"></div>`+tableEditor(s);container.innerHTML=html;return;}
 if(s.type==='imageLayout'){html+=`<div class="ms-divider"></div>`+imageLayoutEditor(s);container.innerHTML=html;return;}
 if(['products','category','gallery'].includes(s.type)){html+=columnSelector(s);}
 if(s.type==='hero')html+=inputField('상단 작은 문구','kicker',s.kicker||'')+inputField('설명','desc',s.desc||'','section','textarea')+imageUpload('section')+linkField('메인 사진 클릭 링크','link',s.link||'');
 else if(s.type==='cta')html+=inputField('버튼 문구','button',s.button||'상품 자세히 보기')+linkField('버튼 연결 링크','link',s.link||'');
 else if(['products','category','gallery','features','table'].includes(s.type)){
   html+=`<div class="ms-divider"></div><div class="ms-head"><strong>${s.type==='table'?'표 데이터':'카드 / 항목'} 편집</strong><button type="button" class="ms-btn small" data-ms-add-item="1">＋ 항목 추가</button></div>`;
   html+=`<div class="ms-rows">${s.items.map((item,i)=>`<div class="ms-edit-row ${ui.itemId===item.id?'selected':''}"><div class="ms-row-actions"><button type="button" class="ms-iconbtn" data-ms-item-up="${item.id}">↑</button><button type="button" class="ms-iconbtn" data-ms-item-down="${item.id}">↓</button><button type="button" class="ms-iconbtn" data-ms-item-delete="${item.id}">×</button></div><div class="ms-edit-row-body"><div class="ms-muted">${i+1}번 항목</div>${inputField('항목 / 상품명','name',item.name,'item') .replaceAll('data-ms-scope="item"',`data-ms-scope="item" data-ms-item-id="${item.id}"`)}${s.type==='table'?['size','material'].map(k=>inputField(k==='size'?'규격 (가로 × 세로 × 높이)':'재질',k,item[k]||'','item').replaceAll('data-ms-scope="item"',`data-ms-scope="item" data-ms-item-id="${item.id}"`)).join(''):s.type==='features'?inputField('설명','detail',item.detail||'','item','textarea').replaceAll('data-ms-scope="item"',`data-ms-scope="item" data-ms-item-id="${item.id}"`)+inputField('아이콘','icon',item.icon||'✦','item').replaceAll('data-ms-scope="item"',`data-ms-scope="item" data-ms-item-id="${item.id}"`):inputField('상품 설명','detail',item.detail||'','item','textarea').replaceAll('data-ms-scope="item"',`data-ms-scope="item" data-ms-item-id="${item.id}"`)}${s.type!=='features'&&s.type!=='table'?`<button type="button" class="ms-btn small" data-ms-upload="item" data-ms-item-id="${item.id}">＋ 사진 교체</button>`:''}${s.type!=='features'?`<label class="ms-label">상품 링크</label><input class="ms-field" placeholder="https://smartstore.naver.com/..." type="url" data-ms-field="link" data-ms-scope="item" data-ms-item-id="${item.id}" value="${escapeHtml(item.link||'')}"><button class="ms-btn small" type="button" data-ms-test-item="${item.id}">↗ 링크 확인</button>`:''}</div></div>`).join('')}</div>`;
 }
 html+=`<div class="ms-help">✓ <b>정리된 샵의 기본 규칙</b><br>대표 이미지 → 카테고리/상품 → 규격 비교 → 구매 안내 순서를 추천합니다.<br>같은 종류의 이미지 비율, 통일된 여백, 실제 상품에 맞는 정보가 핵심입니다.</div>`;
 container.innerHTML=html;
}
function renderPreviewOnly(){finishInlineTextEditing();activeText.owner=null;activeText.el=null;$ms('msTextTools')?.classList.add('hidden');$ms('msTextToolDockButton')?.classList.add('hidden');toolUi.docked=false;const target=$ms('msPreview');if(!target)return;const viewport=$ms('msPreviewScroll'),top=viewport.scrollTop;
 target.innerHTML=pageMarkup(); viewport.scrollTop=top;
 $ms('msPreviewToggle').textContent=ui.previewMode?'✓ 편집으로 돌아가기':'↗ 링크 테스트';
 $ms('msDevice').textContent=ui.view==='mobile'?'데스크톱 보기':'모바일 보기';
}
function renderAll(){if(!getTab())return;ensure();stageStructure();$ms('editorView').classList.add('myshop-mode');
 renderTemplates();renderSectionList();renderAdd();renderPreviewOnly();renderProperties();
}
const update=()=>{renderSectionList();renderPreviewOnly()};
function chooseSection(id,itemId=null){finishInlineTextEditing();ui.selectedId=id;ui.itemId=itemId;renderAll()}
function deleteSectionById(id){const shop=getShop(),s=shop?.sections.find(x=>x.id===id);if(!s)return false;if(!confirm(`“${s.title}” 블록을 삭제할까요?`))return false;finishInlineTextEditing();shop.sections=shop.sections.filter(x=>x.id!==id);ui.selectedId=shop.sections[0]?.id||null;ui.itemId=null;renderAll();return true}
function handleKeyDelete(e){if(!getTab()||state.mode!=='editor'||ui.previewMode||!['Delete','Backspace'].includes(e.key)||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.isComposing)return false;if(e.target instanceof Element&&(e.target.closest('input,textarea,select,[contenteditable],.ms-text-tools')||e.target.isContentEditable||e.target.closest('.ms-excel-modal')))return false;if(!$ms('msExcelModal')?.classList.contains('hidden'))return false;if(!ui.selectedId)return false;e.preventDefault();deleteSectionById(ui.selectedId);return true}
function addSection(type){const shop=getShop();const s=newSection(type),at=shop.sections.findIndex(x=>x.id===ui.selectedId);shop.sections.splice(at<0?shop.sections.length:at+1,0,s);ui.selectedId=s.id;ui.itemId=null;renderAll()}
function moveId(list,id,diff){const i=list.findIndex(x=>x.id===id),t=i+diff;if(i<0||t<0||t>=list.length)return;const [m]=list.splice(i,1);list.splice(t,0,m)}
function addItem(s){if(!s)return;let item;if(s.type==='table'){ensureTableSchema(s);item={id:sid(),img:art.kraft,link:''};for(const field of s.fields)item[field.key]=field.key==='name'?'새 상품':'';if('size' in item&&!item.size)item.size='규격 입력';}else if(s.type==='imageLayout'){ensureImageLayout(s);item=newImageLayoutItem();addImageRow(s,[item]);ui.itemId=item.id;renderAll();return;}else if(s.type==='points')item={id:sid(),name:`Point ${(s.items||[]).length+1}`,detail:'상품의 장점이나 차별점을 입력하세요.'};else if(s.type==='reviews')item={id:sid(),name:'후기 제목 입력',detail:'실제 구매 후기로 교체해 주세요.',img:'',rating:0,link:''};else if(s.type==='features')item={id:sid(),icon:'✦',name:'새 장점',detail:'장점 설명을 입력해 주세요.'};else item=product('새 상품','상품 설명',art.kraft,'');s.items.push(item);ui.itemId=item.id;renderAll()}
// MY샵 전용 엑셀 업로드: DetailFlow의 검증된 CSV/XLS/XLSX 분석기 사용
const excelAliases={name:['상품명','제품명','품명','모델명','상품','이름'],code:['상품코드','제품코드','품번','품목코드','코드','sku','model','모델번호'],size:['규격','사이즈','크기','제품규격','상자규격','치수','size','외경','외경사이즈','외경규격'],innerSize:['내경','내경사이즈','내경 규격','내측규격','내부사이즈','내부규격'],width:['가로','가로cm','폭','width'],depth:['세로','세로cm','길이','depth'],height:['높이','높이cm','height'],color:['색상','컬러','옵션','옵션색상','색깔','color'],material:['재질','소재','재료','material'],link:['상품링크','상품url','url','링크','판매링크','상세링크'],img:['이미지','이미지url','사진url','이미지링크','사진','image']};
const normalizeColumn=s=>String(s||'').trim().toLowerCase().replace(/[^가-힣a-z0-9]/g,'');
function guessCol(headers,field){const variants=excelAliases[field].map(normalizeColumn);let found=headers.findIndex(h=>variants.includes(normalizeColumn(h)));if(found<0)found=headers.findIndex(h=>variants.some(v=>normalizeColumn(h).startsWith(v)));return found;}
function guessHeader(sheet){let best=0,score=-1;for(let r=0;r<Math.min(20,sheet.rows.length);r++){const row=sheet.rows[r]||[];const hits=Object.keys(excelAliases).filter(f=>guessCol(row,f)>=0).length;if(hits>score){best=r;score=hits}}return best;}
function msInspectExcel(){const x=ui.excel;if(!x)return;const sheet=x.wb.sheets[x.sheet]||x.wb.sheets[0];const headers=(sheet.rows[x.header]||[]).map((v,i)=>String(v||'').trim()||`열 ${i+1}`);const data=sheet.rows.slice(x.header+1).filter(r=>(r||[]).some(c=>String(c||'').trim()));return {headers,data};}
function excelSelectOptions(headers,value){return `<option value="-1">선택 안 함</option>`+headers.map((name,i)=>`<option value="${i}"${value===i?' selected':''}>${escapeHtml(name)}</option>`).join('')}
function renderExcelDialog(resetMap=false){const x=ui.excel,root=$ms('msExcelModal');if(!x||!root)return;const sheet=x.wb.sheets[x.sheet];if(resetMap){x.header=guessHeader(sheet);x.map=null}const {headers,data}=msInspectExcel();if(!x.map)x.map=Object.fromEntries(Object.keys(excelAliases).map(k=>[k,guessCol(headers,k)]));
 root.innerHTML=`<div class="ms-excel-dialog" role="dialog" aria-modal="true" aria-labelledby="msExcelTitle"><div class="ms-excel-top"><div><span class="ms-eyebrow">MY SHOP · G BOX</span><h2 id="msExcelTitle">G형 상자 규격 엑셀 가져오기</h2><p>${escapeHtml(x.wb.name)} · ${data.length}개 데이터 행</p></div><button type="button" class="ms-btn" data-ms-excel-close="1">× 닫기</button></div><div class="ms-excel-options"><label>시트<select data-ms-excel-sheet="1" class="ms-field">${x.wb.sheets.map((sh,i)=>`<option value="${i}" ${i===x.sheet?'selected':''}>${escapeHtml(sh.name)}</option>`).join('')}</select></label><label>제목 행<select data-ms-excel-header="1" class="ms-field">${sheet.rows.slice(0,Math.min(sheet.rows.length,20)).map((_,i)=>`<option value="${i}" ${i===x.header?'selected':''}>${i+1}행</option>`).join('')}</select></label><label>가져오기 방식<select data-ms-excel-mode="1" class="ms-field"><option value="replace" ${x.mode==='replace'?'selected':''}>기존 데이터 교체</option><option value="append" ${x.mode==='append'?'selected':''}>기존 데이터 아래 추가</option></select></label></div><p class="ms-note">엑셀의 열 이름을 자동으로 분석했습니다. 다른 항목으로 연결됐으면 아래에서 직접 바꿔 주세요.</p><div class="ms-excel-mapping">${Object.entries({name:'상품명 (필수)',code:'상품코드',color:'색상',size:'외경/규격 전체',innerSize:'내경 사이즈',width:'가로',depth:'세로',height:'높이',material:'재질',link:'상품 URL',img:'이미지 URL'}).map(([key,label])=>`<label>${label}<select data-ms-excel-map="${key}" class="ms-field">${excelSelectOptions(headers,x.map[key])}</select></label>`).join('')}</div><div class="ms-excel-preview-title">데이터 미리보기 · ${data.length}행 중 5행 표시</div><div class="ms-excel-preview"><table><thead><tr>${headers.map(h=>`<th>${escapeHtml(h)}</th>`).join('')}</tr></thead><tbody>${data.slice(0,5).map(row=>`<tr>${headers.map((_,i)=>`<td>${escapeHtml(row[i]||'')}</td>`).join('')}</tr>`).join('')}</tbody></table></div><div class="ms-excel-foot"><span>빈 행은 제외됩니다. 상품별 사진은 이후 추가로 업로드할 수 있습니다.</span><button type="button" class="ms-btn primary" data-ms-excel-apply="1">${data.length}개 상품 적용하기</button></div></div>`;
}
async function openTableExcel(){const s=selected();if(s?.type!=='table')return;const el=document.createElement('input');el.type='file';el.accept='.xlsx,.xls,.csv';el.onchange=async()=>{const file=el.files?.[0];if(!file)return;const ld=busy('MY샵 엑셀 읽는 중',file.name);try{const wb=await readWorkbook(file);ui.excel={wb,sheet:0,header:0,map:null,mode:'replace',sectionId:s.id};const root=$ms('msExcelModal');root.classList.remove('hidden');renderExcelDialog(true)}catch(e){toast('엑셀 불러오기 실패: '+e.message,'error')}finally{ld.close()}};el.click()}
function applyTableExcel(){const x=ui.excel,s=getShop()?.sections.find(v=>v.id===x?.sectionId);if(!x||!s)return;const {data}=msInspectExcel(),idx=k=>Number(x.map[k]??-1),val=(row,k)=>idx(k)>=0?String(row[idx(k)]??'').trim():'';if(idx('name')<0){toast('상품명에 해당하는 엑셀 열을 선택해 주세요.','error');return}if(data.length>2000){toast('한 번에 최대 2,000개 상품을 가져올 수 있습니다.','error');return}
 ensureTableSchema(s);
 const items=data.map((row,n)=>{const dims=['width','depth','height'].map(k=>val(row,k)).filter(Boolean),full=val(row,'size');const size=full||dims.join(' × ')+(dims.length&&dims.every(v=>!/[a-z가-힣]/i.test(v))?'cm':'');const img=safeImgSrc(val(row,'img'))||'';const base={id:sid(),img,link:safeLink(val(row,'link'))||''};for(const field of s.fields)base[field.key]='';base.name=val(row,'name')||`상품 ${n+1}`;if('code' in base)base.code=val(row,'code');if('color' in base)base.color=val(row,'color');if('size' in base)base.size=size;if('innerSize' in base)base.innerSize=val(row,'innerSize');if('material' in base)base.material=val(row,'material');return base;});
 if(x.mode==='replace')s.items=items;else s.items.push(...items);
 ui.itemId=s.items[0]?.id||null;ui.excel=null;$ms('msExcelModal').classList.add('hidden');renderAll();toast(`${items.length}개 상품 규격을 ${x.mode==='replace'?'교체':'추가'}했습니다.`,'success')}
async function batchTablePhotos(){const s=selected();if(s?.type!=='table')return;const input=document.createElement('input');input.type='file';input.accept='image/png,image/jpeg,image/webp';input.multiple=true;input.onchange=async()=>{const files=Array.from(input.files||[]);if(!files.length)return;const used=new Set(),updates=[];for(const f of files){let i=s.items.findIndex((it,j)=>!used.has(j)&&it.code&&f.name.toLowerCase().includes(String(it.code).toLowerCase()));if(i<0)i=s.items.findIndex((it,j)=>!used.has(j)&&it.name&&f.name.replace(/\.[^.]+$/,'').replace(/\s/g,'').includes(String(it.name).replace(/\s/g,'')));if(i<0)i=s.items.findIndex((_,j)=>!used.has(j));if(i<0)break;used.add(i);updates.push([i,await fileToDataURL(f)])}updates.forEach(([i,src])=>s.items[i].img=src);renderAll();toast(`${updates.length}개 규격의 사진을 연결했습니다.`,'success')};input.click()}
function captureVideoPoster(src){
 return new Promise(resolve=>{
  let completed=false;const finish=v=>{if(completed)return;completed=true;clearTimeout(timeout);try{video.removeAttribute('src');video.load()}catch{}resolve(v||'')};
  const video=document.createElement('video');video.muted=true;video.playsInline=true;video.preload='auto';
  const capture=()=>{try{if(!video.videoWidth||!video.videoHeight)return finish('');const max=1000,ratio=Math.min(1,max/video.videoWidth,max/video.videoHeight),canvas=document.createElement('canvas');canvas.width=Math.round(video.videoWidth*ratio);canvas.height=Math.round(video.videoHeight*ratio);canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height);finish(canvas.toDataURL('image/jpeg',.76))}catch{finish('')}};
  const timeout=setTimeout(()=>finish(''),7000);
  video.addEventListener('error',()=>finish(''),{once:true});
  video.addEventListener('seeked',capture,{once:true});
  video.addEventListener('loadeddata',()=>{try{if(Number.isFinite(video.duration)&&video.duration>.4)video.currentTime=Math.min(.5,video.duration/2);else capture()}catch{capture()}},{once:true});
  video.src=src;video.load();
 });
}
async function uploadMyshopVideo(){
 const section=selected();if(section?.type!=='video')return;
 const id=section.id,inp=document.createElement('input');inp.type='file';inp.accept='.mp4,.webm,.ogv,.ogg,video/mp4,video/webm,video/ogg';
 inp.onchange=async()=>{
  const file=inp.files?.[0];if(!file)return;
  const extension=String(file.name||'').split('.').pop().toLowerCase();
  const mimeMap={mp4:'video/mp4',webm:'video/webm',ogv:'video/ogg',ogg:'video/ogg'};
  if(!mimeMap[extension]){toast('MP4, WebM, OGG 동영상 파일만 업로드할 수 있습니다.','error');return}
  if(file.size>40*1024*1024){toast('동영상은 최대 40MB입니다. 파일을 압축하거나 YouTube 링크를 사용해 주세요.','error');return}
  const loading=busy('동영상 등록 중','영상 파일과 JPG 대표 장면을 준비합니다.');
  try{
   const data=await fileToDataURL(file);
   const poster=await captureVideoPoster(data);
   const sec=getShop()?.sections.find(s=>s.id===id);if(!sec)return;
   sec.videoFileData=`data:${mimeMap[extension]};base64,${String(data).split(',')[1]||''}`;
   sec.videoFilename=file.name;sec.videoPoster=poster;
   renderAll();toast(`“${file.name}” 동영상을 등록했습니다. 프로젝트 파일에 포함됩니다.`,'success');
  }catch(err){toast('동영상 업로드 오류: '+err.message,'error')}finally{loading.close()}
 };
 inp.click();
}
async function upload(scope,itemId){const input=document.createElement('input');input.type='file';input.accept='image/png,image/jpeg,image/webp,image/gif';input.onchange=async()=>{
 const file=input.files?.[0];if(!file)return;const allowed=['image/png','image/jpeg','image/webp','image/gif'];if(!allowed.includes(file.type)){toast('PNG, JPG, WEBP, GIF 이미지만 등록해 주세요.','error');return}
 try{const src=await fileToDataURL(file);const s=selected();if(!s)return;if(scope==='section')s.img=src;else{const item=s.items?.find(i=>i.id===itemId);if(item)item.img=src}renderPreviewOnly();toast('사진을 업데이트했습니다.','success')}catch(e){toast('이미지 읽기 실패: '+e.message,'error')}
 };input.click();}

async function addDroppedImages(section,files,where='new',rowId=null,afterId=null){
 if(!section||section.type!=='imageLayout')return;
 ensureImageLayout(section);
 const valid=files.filter(f=>/^image\/(png|jpeg|webp|gif)/i.test(f.type));
 if(!valid.length)return toast('JPG, PNG, WEBP, GIF 파일을 넣어 주세요.','error');
 const created=[];let currentRow=where==='same'?rowId:null;
 for(const file of valid){
  const item=newImageLayoutItem();item.img=await fileToDataURL(file);item.caption='';
  // Dropped next to a photo: insert into the same row, up to 3 photos.
  if(currentRow&&section.items.filter(v=>v.rowId===currentRow).length<3){addToImageRow(section,currentRow,item,afterId);afterId=item.id;}
  else if(currentRow && section.items.filter(v=>v.rowId===currentRow).length>=3){currentRow=null;addImageRow(section,[item]);}
  else if(where==='new'&&created.length&&section.items.filter(v=>v.rowId===created[created.length-1].rowId).length<3){addToImageRow(section,created[created.length-1].rowId,item,created[created.length-1].id);}
  else addImageRow(section,[item]);
  created.push(item);ui.itemId=item.id;
 }
 ui.selectedId=section.id;renderAll();toast(`사진 ${created.length}장을 추가했습니다. 경계선을 드래그하면 너비가 조절됩니다.`,'success');
}
function requestImageFiles(section,where='new',rowId=null){
 const input=document.createElement('input');input.type='file';input.accept='image/jpeg,image/png,image/webp,image/gif';input.multiple=true;
 input.onchange=async()=>{const files=Array.from(input.files||[]);if(files.length)await addDroppedImages(section,files,where,rowId);};input.click();
}
function onImageDragOver(e){
 const zone=e.target.closest?.('[data-ms-image-layout],.ms-image-slot,.ms-image-drop-root,.ms-image-add-zone,.ms-image-row');
 if(!zone||ui.previewMode)return;
 e.preventDefault();
 e.dataTransfer.dropEffect=e.dataTransfer.types.includes('application/x-myshop-image')?'move':'copy';
 const slot=e.target.closest('.ms-image-slot');
 $ms('msPreview')?.querySelectorAll('.ms-reorder-drop-target').forEach(el=>{if(el!==slot)el.classList.remove('ms-reorder-drop-target')});
 if(e.dataTransfer.types.includes('application/x-myshop-image'))slot?.classList.add('ms-reorder-drop-target');
}
async function onDropFiles(e){
 const zone=e.target.closest?.('[data-ms-image-layout],.ms-image-slot,.ms-image-drop-root,.ms-image-add-zone,.ms-image-row');
 if(!zone||ui.previewMode)return;
 const sectionEl=e.target.closest('[data-ms-section]');
 const section=getShop()?.sections.find(s=>s.id===sectionEl?.dataset.msSection);
 if(!section||section.type!=='imageLayout')return;
 const movingId=e.dataTransfer?.getData('application/x-myshop-image');
 if(movingId){
  e.preventDefault();e.stopPropagation();
  const movingIndex=section.items.findIndex(it=>it.id===movingId);
  if(movingIndex<0)return;
  const slot=e.target.closest('.ms-image-slot');
  const targetIndex=slot?section.items.findIndex(it=>it.id===slot.dataset.msItem):-1;
  const row=e.target.closest('[data-ms-image-row]');
  const destRow=row?.dataset.msImageRow||null;
  // Photo on photo: exchange *places* in either row, including full 3-up rows.
  // The row's width ratio belongs to the slot; the image and its crop/text move together.
  if(targetIndex>=0&&targetIndex!==movingIndex){
   const a=section.items[movingIndex],b=section.items[targetIndex];
   const placeA={rowId:a.rowId,weight:a.weight},placeB={rowId:b.rowId,weight:b.weight};
   section.items[movingIndex]=b;section.items[targetIndex]=a;
   a.rowId=placeB.rowId;a.weight=placeB.weight;
   b.rowId=placeA.rowId;b.weight=placeA.weight;
  }else if(targetIndex<0&&destRow&&destRow!==section.items[movingIndex].rowId){
   const count=section.items.filter(it=>it.rowId===destRow).length;
   if(count>=3){toast('사진 위에 놓으면 기존 사진과 자리를 바꿀 수 있습니다.','error');return;}
   const moving=section.items.splice(movingIndex,1)[0];
   addToImageRow(section,destRow,moving);
  }else if(!destRow&&targetIndex<0){
   // Drop into the bottom add-zone to move this photo onto a fresh row.
   const moving=section.items.splice(movingIndex,1)[0];
   addImageRow(section,[moving]);
  }
  // A moved-from row with no photos is automatically removed by ensureImageLayout.
  ui.selectedId=section.id;ui.itemId=movingId;renderAll();
  return;
 }
 const files=Array.from(e.dataTransfer?.files||[]);
 if(!files.length)return;
 e.preventDefault();e.stopPropagation();
 const slot=e.target.closest('.ms-image-slot');const row=e.target.closest('[data-ms-image-row]');
 const actions=e.target.closest('[data-ms-image-add-zone]');
 const where=actions?.dataset.msImageAddZone|| (slot||row?'same':'new');
 const rowId=actions?.dataset.msRowId||row?.dataset.msImageRow||slot?.closest('[data-ms-image-row]')?.dataset.msImageRow||null;
 await addDroppedImages(section,files,where==='same'?'same':'new',rowId,slot?.dataset.msItem||null);
}
// Clipping-mask photo positioning: the frame is immovable; only the photo changes.
// Store pan in percentage of *frame* width/height to match the JPG canvas renderer.
function startPhotoPanDrag(e){
 if(ui.previewMode||e.button!==0||e.target.closest?.('[data-ms-photo-resize],[data-ms-image-reorder],.ms-image-divider,[data-ms-text],button,[contenteditable="true"]'))return;
 const frame=e.target.closest?.('.ms-image-frame');
 const slot=frame?.closest('.ms-image-slot');
 const layer=frame?.querySelector('.ms-image-photo-layer');
 if(!frame||!slot||!layer||!frame.closest('#msPreview'))return;
 const sectionEl=frame.closest('[data-ms-section]');
 const sec=getShop()?.sections.find(v=>v.id===sectionEl?.dataset.msSection);
 const item=sec?.type==='imageLayout'?sec.items.find(v=>v.id===slot.dataset.msItem):null;
 if(!item)return;
 e.preventDefault();e.stopPropagation();
 finishInlineTextEditing();
 ui.selectedId=sec.id;ui.itemId=item.id;
 const stage=$ms('msPreview');
 stage?.querySelectorAll('.ms-section.selected').forEach(el=>el.classList.remove('selected'));
 stage?.querySelectorAll('.ms-item-card.active-item').forEach(el=>el.classList.remove('active-item'));
 sectionEl.classList.add('selected');slot.classList.add('active-item');
 const resize=frame.querySelector('.ms-photo-resize');
 // A newly selected photo should expose its resize handle immediately.
 if(!resize){const handle=document.createElement('span');handle.className='ms-photo-resize';handle.dataset.msPhotoResize=item.id;handle.title='사진만 확대·축소';handle.textContent='↘';frame.append(handle);}
 const rect=frame.getBoundingClientRect();
 const startX=e.clientX,startY=e.clientY,baseX=Number(item.panX)||0,baseY=Number(item.panY)||0;
 const pointer=layer;
 pointer.setPointerCapture(e.pointerId);
 pointer.classList.add('ms-photo-dragging');
 let changed=false;
 const move=ev=>{
  if(ev.pointerId!==e.pointerId)return;
  const dx=(ev.clientX-startX)*100/Math.max(rect.width,1),dy=(ev.clientY-startY)*100/Math.max(rect.height,1);
  changed=changed||Math.abs(dx)>0.01||Math.abs(dy)>0.01;
  item.panX=Math.round(Math.max(-250,Math.min(250,baseX+dx))*100)/100;
  item.panY=Math.round(Math.max(-250,Math.min(250,baseY+dy))*100)/100;
  layer.style.setProperty('--ms-photo-x',item.panX+'%');
  layer.style.setProperty('--ms-photo-y',item.panY+'%');
 };
 const end=ev=>{
  if(ev.pointerId!==e.pointerId)return;
  pointer.removeEventListener('pointermove',move);
  pointer.removeEventListener('pointerup',end);
  pointer.removeEventListener('pointercancel',end);
  pointer.classList.remove('ms-photo-dragging');
  try{if(pointer.hasPointerCapture(e.pointerId))pointer.releasePointerCapture(e.pointerId)}catch{}
  renderSectionList();renderProperties();
 };
 pointer.addEventListener('pointermove',move);
 pointer.addEventListener('pointerup',end);
 pointer.addEventListener('pointercancel',end);
}
function startPhotoScaleDrag(e){
 const handle=e.target.closest?.('[data-ms-photo-resize]');if(!handle||e.button!==0||ui.previewMode)return;
 const section=getShop()?.sections.find(x=>x.id===handle.closest('[data-ms-section]')?.dataset.msSection);const item=section?.items?.find(x=>x.id===handle.dataset.msPhotoResize);if(!item)return;
 e.preventDefault();e.stopPropagation();
 const startX=e.clientX,startY=e.clientY,startZoom=Number(item.zoom)||100;
 const photo=handle.closest('.ms-image-frame')?.querySelector('.ms-image-photo-layer');
 handle.setPointerCapture(e.pointerId);
 const move=ev=>{const shift=((ev.clientX-startX)+(ev.clientY-startY))/2;item.zoom=Math.max(25,Math.min(400,Math.round(startZoom+shift)));photo?.style.setProperty('--ms-photo-zoom',item.zoom/100);};
 const end=()=>{handle.removeEventListener('pointermove',move);handle.removeEventListener('pointerup',end);handle.removeEventListener('pointercancel',end);renderProperties();};
 handle.addEventListener('pointermove',move);handle.addEventListener('pointerup',end);handle.addEventListener('pointercancel',end);
}
// The size-guide image uses the same clipping-mask interaction as MY샵 image rows.
function startSizeGuidePhotoDrag(e){
 if(e.button!==0||ui.previewMode||e.target.closest?.('[data-ms-size-guide-resize],button,[contenteditable]'))return;
 const frame=e.target.closest?.('.ms-size-guide-photo');
 const layer=frame?.querySelector('.ms-size-guide-photo-layer');
 const section=frame?.closest('[data-ms-section]');
 const guide=getShop()?.sections.find(x=>x.id===section?.dataset.msSection);
 if(!frame||!layer||guide?.type!=='sizeGuide'||!frame.closest('#msPreview'))return;
 e.preventDefault();e.stopPropagation();
 finishInlineTextEditing();ui.selectedId=guide.id;ui.itemId=null;
 $ms('msPreview')?.querySelectorAll('.ms-section.selected').forEach(el=>el.classList.remove('selected'));
 section.classList.add('selected');frame.classList.add('ms-size-guide-selected');
 if(!frame.querySelector('[data-ms-size-guide-resize]')){
  const h=document.createElement('span');h.className='ms-size-guide-resize';h.dataset.msSizeGuideResize='';h.title='사진만 확대·축소';h.textContent='↘';frame.append(h);
 }
 const rect=frame.getBoundingClientRect(),x=e.clientX,y=e.clientY,baseX=Number(guide.photoPanX)||0,baseY=Number(guide.photoPanY)||0;
 layer.setPointerCapture(e.pointerId);layer.classList.add('ms-guide-photo-dragging');
 const move=ev=>{
  if(ev.pointerId!==e.pointerId)return;
  guide.photoPanX=Math.round(Math.max(-250,Math.min(250,baseX+(ev.clientX-x)*100/Math.max(1,rect.width)))*100)/100;
  guide.photoPanY=Math.round(Math.max(-250,Math.min(250,baseY+(ev.clientY-y)*100/Math.max(1,rect.height)))*100)/100;
  layer.style.setProperty('--ms-guide-x',guide.photoPanX+'%');layer.style.setProperty('--ms-guide-y',guide.photoPanY+'%');
 };
 const end=ev=>{
  if(ev.pointerId!==e.pointerId)return;
  layer.removeEventListener('pointermove',move);layer.removeEventListener('pointerup',end);layer.removeEventListener('pointercancel',end);
  layer.classList.remove('ms-guide-photo-dragging');
  try{if(layer.hasPointerCapture(e.pointerId))layer.releasePointerCapture(e.pointerId)}catch{}
  renderSectionList();renderProperties();
 };
 layer.addEventListener('pointermove',move);layer.addEventListener('pointerup',end);layer.addEventListener('pointercancel',end);
}
function startSizeGuideScaleDrag(e){
 const handle=e.target.closest?.('[data-ms-size-guide-resize]');if(!handle||e.button!==0||ui.previewMode)return;
 const guide=getShop()?.sections.find(x=>x.id===handle.closest('[data-ms-section]')?.dataset.msSection);
 if(guide?.type!=='sizeGuide')return;
 e.preventDefault();e.stopPropagation();
 const layer=handle.closest('.ms-size-guide-photo')?.querySelector('.ms-size-guide-photo-layer');
 const startX=e.clientX,startY=e.clientY,startZoom=Number(guide.photoZoom)||100;
 handle.setPointerCapture(e.pointerId);
 const move=ev=>{if(ev.pointerId!==e.pointerId)return;const delta=((ev.clientX-startX)+(ev.clientY-startY))/2;guide.photoZoom=Math.max(25,Math.min(400,Math.round(startZoom+delta)));layer?.style.setProperty('--ms-guide-zoom',guide.photoZoom/100)};
 const end=ev=>{if(ev.pointerId!==e.pointerId)return;handle.removeEventListener('pointermove',move);handle.removeEventListener('pointerup',end);handle.removeEventListener('pointercancel',end);renderProperties()};
 handle.addEventListener('pointermove',move);handle.addEventListener('pointerup',end);handle.addEventListener('pointercancel',end);
}
function startImageDividerDrag(e){
 const handle=e.target.closest?.('[data-ms-divider-row]');if(!handle||e.button!==0||ui.previewMode)return;
 const rowId=handle.dataset.msDividerRow,idx=Number(handle.dataset.msDividerIndex);
 const section=getShop()?.sections.find(s=>s.id===handle.closest('[data-ms-section]')?.dataset.msSection);if(!section)return;
 const row=imageLayoutRows(section).find(r=>r.id===rowId),a=row?.items[idx],b=row?.items[idx+1];
 const rowEl=handle.closest('[data-ms-image-row]');const slots=rowEl?.querySelectorAll('.ms-image-slot');
 if(!a||!b||!slots?.[idx]||!slots[idx+1])return;
 e.preventDefault();e.stopPropagation();
 const first=slots[idx],second=slots[idx+1],startX=e.clientX,startA=first.getBoundingClientRect().width,startB=second.getBoundingClientRect().width,total=startA+startB;
 const weightTotal=(Number(a.weight)||1)+(Number(b.weight)||1);
 handle.setPointerCapture(e.pointerId);handle.classList.add('dragging');
 const move=ev=>{const w=Math.max(total*.12,Math.min(total*.88,startA+(ev.clientX-startX)));a.weight=weightTotal*w/total;b.weight=weightTotal*(total-w)/total;first.style.flex=`${a.weight} 1 0%`;second.style.flex=`${b.weight} 1 0%`;};
 const end=()=>{handle.classList.remove('dragging');handle.removeEventListener('pointermove',move);handle.removeEventListener('pointerup',end);handle.removeEventListener('pointercancel',end);renderProperties();};
 handle.addEventListener('pointermove',move);handle.addEventListener('pointerup',end);handle.addEventListener('pointercancel',end);
}
function onInput(e){const el=e.target,field=el.dataset.msField,scope=el.dataset.msScope;const shop=getShop(),s=selected();if(!shop)return;
 if(el.dataset.msThemeColor){setThemeColor(el.dataset.msThemeColor,el.value);return}
 if(el.dataset.msThemeHex){const valid=msHexColor(el.value);if(valid)setThemeColor(el.dataset.msThemeHex,valid);return}

 if(el.hasAttribute('data-ms-uniform-row-height')&&s?.type==='imageLayout'){
  ensureImageLayout(s);
  const first=imageLayoutRows(s)[0];if(first){const value=Math.max(130,Math.min(850,Number(el.value)||235));const saved=s.imageRows.find(r=>r.id===first.id);if(saved)saved.height=value;else s.imageRows.push({id:first.id,height:value});}renderPreviewOnly();return;
 }
 if(el.dataset.msRowHeight&&s?.type==='imageLayout'){
  const row=s.imageRows.find(r=>r.id===el.dataset.msRowHeight);if(row)row.height=Math.max(130,Math.min(850,Number(el.value)||220));renderPreviewOnly();return;
 }
 if(el.hasAttribute('data-ms-guide-zoom')&&s?.type==='sizeGuide'){
  s.photoZoom=Math.max(25,Math.min(400,Number(el.value)||100));
  $ms('msProperties')?.querySelectorAll('[data-ms-guide-zoom]').forEach(n=>{if(n!==el)n.value=s.photoZoom});
  const layer=$ms('msPreview')?.querySelector('.ms-size-guide-photo-layer');if(layer)layer.style.setProperty('--ms-guide-zoom',s.photoZoom/100);
  return;
 }
 if(el.dataset.msPhotoZoom&&s?.type==='imageLayout'){
  const item=s.items.find(i=>i.id===el.dataset.msPhotoZoom);if(!item)return;
  item.zoom=Math.max(25,Math.min(400,Number(el.value)||100));
  $ms('msProperties')?.querySelectorAll(`[data-ms-photo-zoom="${item.id}"]`).forEach(n=>{if(n!==el)n.value=item.zoom});
  const slot=$ms('msPreview')?.querySelector(`.ms-image-slot[data-ms-item="${item.id}"] .ms-image-photo-layer`);if(slot)slot.style.setProperty('--ms-photo-zoom',item.zoom/100);
  return;
 }
 if(el.dataset.msImageWidth&&s?.type==='imageLayout'){
  const item=s.items.find(i=>i.id===el.dataset.msImageWidth),row=imageLayoutRows(s).find(r=>r.id===item?.rowId);
  if(item&&row?.items.length>1){const wanted=Math.max(12,Math.min(88,Number(el.value)||50));const others=row.items.filter(i=>i!==item),sumOthers=others.reduce((n,i)=>n+(Number(i.weight)||1),0),all=sumOthers+(Number(item.weight)||1);item.weight=all*wanted/100;for(const other of others)other.weight=all*(100-wanted)/100*(Number(other.weight)||1)/sumOthers;renderPreviewOnly();}
  return;
 }
 if(el.dataset.msGroupStyle&&s){
  const group=el.dataset.msGroupStyle,key=el.dataset.msStyleKey;
  if(!s.textStyles)s.textStyles={};const st=s.textStyles[group]||{};
  let value=el.value;
  if(key==='color'){if(!/^#[0-9a-f]{6}$/i.test(value))return;value=value.toUpperCase()}
  else if(['size','weight','lineHeight','letterSpacing','textIndent'].includes(key)){value=Number(value);if(!Number.isFinite(value))return;}
  if(key==='textIndent')value=Math.max(0,Math.min(160,Number(value)||0));st[key]=value;s.textStyles[group]=st;renderPreviewOnly();return;
 }
 if(el.dataset.msTableFieldLabel&&s?.type==='table'){const f=tableFields(s).find(v=>v.key===el.dataset.msTableFieldLabel);if(f)f.label=el.value;renderPreviewOnly();return;}
 if(el.dataset.msBlockHex&&s){const code=String(el.value||'').trim();if(/^#[0-9a-f]{6}$/i.test(code)){s.blockFillColor=code.toUpperCase();renderPreviewOnly();el.style.borderColor='';}else if(code===''){delete s.blockFillColor;renderPreviewOnly();el.style.borderColor='';}else el.style.borderColor='#c44';return;}
 if(field==='blockFillColor'&&!/^#[0-9a-f]{6}$/i.test(el.value))return;
 if(!field||!scope)return;
 if(scope==='shop')shop[field]=el.value;
 else if(scope==='section'){if(s)s[field]=field==='gap'?Math.max(0,Math.min(24,Number(el.value)||0)):field==='rowGap'?Math.max(0,Math.min(140,Number(el.value)||0)):el.value}
 else if(scope==='item'){const item=s?.items?.find(i=>i.id===el.dataset.msItemId);if(item)item[field]=el.value}
 renderPreviewOnly();
}
function onChange(e){if(e.target.matches?.('select[data-ms-field],input[data-ms-field],textarea[data-ms-field]'))onInput(e);const x=ui.excel,ds=e.target.dataset;const s=selected();if(ds.msUniformRowToggle&&s?.type==='imageLayout'){s.uniformRowHeight=!!e.target.checked;renderAll();return;}if(ds.msUniformWidthToggle&&s?.type==='imageLayout'){s.uniformPhotoWidths=!!e.target.checked;renderAll();return;}if(e.target.matches('[data-ms-size-guide-lines]')&&s?.type==='sizeGuide'){s.showGuides=e.target.checked;renderPreviewOnly();return;}if(ds.msTableFieldVisible&&s?.type==='table'){const f=tableFields(s).find(v=>v.key===ds.msTableFieldVisible);if(f)f.visible=!!e.target.checked;renderAll();return;}if(!x)return;if(ds.msExcelSheet){x.sheet=Number(e.target.value)||0;renderExcelDialog(true)}else if(ds.msExcelHeader){x.header=Number(e.target.value)||0;x.map=null;renderExcelDialog()}else if(ds.msExcelMode){x.mode=e.target.value}else if(ds.msExcelMap){x.map[ds.msExcelMap]=Number(e.target.value)}}
function onClick(e){const btn=e.target.closest('button'),link=e.target.closest('a'),root=$ms('myshopWorkspace');if(!root?.contains(e.target))return;
 if(btn?.hasAttribute('data-ms-section-bg-reset')){const s=selected();if(s){delete s.blockFillColor;renderProperties();renderPreviewOnly()}return}
 if(btn?.dataset.msThemePreset){const shop=getShop(),id=btn.dataset.msThemePreset;if(shop&&palette[id]){shop.theme=id;delete shop.themeColors;renderTemplates();renderPreviewOnly();toast('색상만 변경했습니다. 작업 중인 블록과 문구는 유지됩니다.','success')}return}
 if(btn?.hasAttribute('data-ms-theme-reset')){const shop=getShop();if(shop){delete shop.themeColors;renderTemplates();renderPreviewOnly()}return}

 if(e.target.closest('#msFullPreview')){if(btn?.hasAttribute('data-ms-full-close'))closeFullPreview();else if(btn?.hasAttribute('data-ms-full-device')){ui.view=ui.view==='mobile'?'desktop':'mobile';updateFullPreview()}else if(btn?.hasAttribute('data-ms-full-zoom-out'))changeFullZoom(-10);else if(btn?.hasAttribute('data-ms-full-zoom-in'))changeFullZoom(10);return;}
 if(e.target.closest('#msPresetModal')){if(btn?.hasAttribute('data-ms-preset-close'))closePresetGallery();else if(btn?.dataset.msPresetPick)applyPreset(btn.dataset.msPresetPick);return;}
 if(e.target.closest('#msExampleModal')){
  if(btn?.hasAttribute('data-ms-example-close'))closeExampleGallery();
  else if(btn?.dataset.msExampleChoose)previewExampleTemplate(btn.dataset.msExampleChoose);
  else if(btn?.hasAttribute('data-ms-example-apply'))applyExampleTemplate();
  return;
 }
 if(btn?.hasAttribute('data-ms-empty-add')){$ms('msAdd')?.scrollIntoView({behavior:'smooth',block:'center'});$ms('msAdd')?.classList.add('ms-add-focus');setTimeout(()=>$ms('msAdd')?.classList.remove('ms-add-focus'),1200);return}
 if(btn?.hasAttribute('data-ms-open-examples')){showExampleGallery();return}
 if(btn?.dataset.msExamplePreview){showExampleGallery(btn.dataset.msExamplePreview);return}
 const moveStep=e.target.closest?.('[data-ms-order-step]');if(moveStep&&ui.addReorder){const tile=moveStep.closest('[data-ms-add]');const from=ui.addDraft?.indexOf(tile?.dataset.msAdd)||0,to=Math.max(0,Math.min((ui.addDraft?.length||1)-1,from+Number(moveStep.dataset.msOrderStep)));if(from!==to){const [v]=ui.addDraft.splice(from,1);ui.addDraft.splice(to,0,v);renderAdd()}return}
 if(btn?.hasAttribute('data-ms-order-edit')){beginAddOrderEdit();return}
 if(btn?.hasAttribute('data-ms-order-reset')){ui.addDraft=[...defaultAddOrder];renderAdd();return}
 if(btn?.hasAttribute('data-ms-order-cancel')){finishAddOrderEdit(false);return}
 if(btn?.hasAttribute('data-ms-order-apply')){finishAddOrderEdit(true);return}
 if(btn?.hasAttribute('data-ms-video-upload')){uploadMyshopVideo();return}
 if(btn?.hasAttribute('data-ms-video-remove')){const s=selected();if(s?.type==='video'){s.videoFileData='';s.videoFilename='';s.videoPoster='';renderAll();toast('등록한 동영상을 삭제했습니다.','success')}return}
 if(btn?.hasAttribute('data-ms-sticker-remove-field')){const section=selected(),field=btn.dataset.msStickerRemoveField,index=Number(btn.dataset.msStickerRemoveIndex);if(section?.stickerFields?.[field]?.[index]){section.stickerFields[field].splice(index,1);renderAll()}return}
 if(btn?.hasAttribute('data-ms-notice-style')){const s=selected();if(s?.type==='text'){const d=btn.dataset.msNoticeStyle;const wasDefault=s.title==='꼭 확인해 주세요'&&s.desc==='구매 전에 확인해야 할 안내 사항을 입력하세요.';s.noticeStyle=d;s.noticeIcon=({plain:'ⓘ',shippingSceneGreen:'🚚',shippingScenePeach:'📦',shipping:'🚚',shippingFast:'🚚',shippingWarm:'🚛',contact:'☎',event:'🎉',benefit:'🎁'}[d]||'ⓘ');s.noticeAccent=({plain:'#187b79',shippingSceneGreen:'#2a9d8f',shippingScenePeach:'#f08a3e',shipping:'#1972aa',shippingFast:'#159b89',shippingWarm:'#e8792a',contact:'#4c88e6',event:'#da4c5c',benefit:'#a26921'}[d]||'#187b79');s.noticeBackground=({plain:'#f1f7f6',shippingSceneGreen:'#edf7f3',shippingScenePeach:'#fff0e2',shipping:'#edf6fd',shippingFast:'#eaf9f4',shippingWarm:'#f6d19b',contact:'#f6f7fb',event:'#fff1f3',benefit:'#fff7e8'}[d]||'#f1f7f6');if(wasDefault){const pair={plain:['꼭 확인해 주세요','구매 전에 확인해야 할 안내 사항을 입력하세요.'],shippingSceneGreen:['오늘 주문, 빠르게 출고','평일 주문 마감 시각과 배송 안내를 실제 정책에 맞게 수정해 주세요.'],shippingScenePeach:['오늘 구매하면 빠른 배송','당일 발송 기준과 예외 상품 안내를 실제 정책으로 바꿔 주세요.'],shipping:['배송 및 교환 안내','출고 예정일, 배송비, 택배사, 반품 기준을 입력하세요.'],shippingFast:['오늘 주문, 내일 도착','주문 마감 시각과 배송 대상 지역을 실제 정책으로 바꾸세요.'],shippingWarm:['빠른 배송 안내','마감 시간과 배송 조건을 반드시 확인해 주세요.'],contact:['고객센터','상담 전화·이메일 안내'],event:['진행 중인 이벤트','행사 기간과 참여 조건, 실제 혜택 내용을 입력하세요.'],benefit:['구매 고객 혜택','쿠폰·사은품 등 실제 제공하는 혜택을 입력하세요.']}[d];if(pair){s.title=pair[0];s.desc=pair[1]}}
if(d==='shippingSceneGreen'){
 if(!s.shippingCutoff||s.shippingCutoff.includes('(예시)'))s.shippingCutoff='평일 오후 3시까지 주문 시';
 if(!s.shippingHeadline||s.shippingHeadline==='오늘 주문,\n내일 도착!')s.shippingHeadline='오늘 주문,\n빠르게 출고';
 if(!s.shippingFinePrint||s.shippingFinePrint.includes('실제 정책'))s.shippingFinePrint='재고 보유 상품 기준으로 순차 출고됩니다. 도서산간 및 제작 상품은 일정이 달라질 수 있으니 상세 안내를 확인해 주세요.';
}
if(d==='shippingScenePeach'){
 if(!s.shippingCutoff||s.shippingCutoff.includes('(예시)'))s.shippingCutoff='13시 이전 주문 시 당일 발송';
 if(!s.shippingHeadline||s.shippingHeadline==='오늘 주문,\n내일 도착!')s.shippingHeadline='오늘 구매하면\n빠른 배송';
 if(!s.shippingFinePrint||s.shippingFinePrint.includes('실제 정책'))s.shippingFinePrint='배송기간은 택배사 사정에 따라 달라질 수 있으며, 주문제작 · 예약상품은 별도 일정으로 출고됩니다.';
}
renderAll()}return}
 if(btn?.id==='msFullPreviewOpen'){openFullPreview();return}
 if(btn?.id==='msPresetOpen'){showPresetGallery();return}

 // Caption is a single-click text editor. Image dragging and the photo grip
 // are separate interaction targets, so neither is affected.
 if(!ui.previewMode&&e.target.closest('#msPreview .ms-image-caption')){
  if(!e.target.closest('[contenteditable="true"]'))onTextDoubleClick(e);
  return;
 }
 if(e.target.closest('.ms-inline-editing'))return; // Let the browser position the text caret normally.
 if(btn?.dataset.msImageAddZone){
  e.preventDefault();e.stopPropagation();const sectionId=btn.closest('[data-ms-section]')?.dataset.msSection||ui.selectedId;
  const section=getShop()?.sections.find(s=>s.id===sectionId);
  if(section?.type==='imageLayout')requestImageFiles(section,btn.dataset.msImageAddZone,btn.dataset.msRowId||null);
  return;
 }
 if(btn?.dataset.msImageRemoveRow){
  e.preventDefault();e.stopPropagation();const section=getShop()?.sections.find(s=>s.id===btn.closest('[data-ms-section]')?.dataset.msSection)||selected();
  if(section?.type==='imageLayout'){section.items=section.items.filter(i=>i.rowId!==btn.dataset.msImageRemoveRow);ui.itemId=null;renderAll()}
  return;
 }
 if(btn?.hasAttribute('data-ms-guide-reset')){const guide=selected();if(guide?.type==='sizeGuide'){guide.photoZoom=100;guide.photoPanX=0;guide.photoPanY=0;guide.photoFit='contain';renderAll()}return;}
 if(btn?.dataset.msPhotoReset){const section=selected(),item=section?.items?.find(i=>i.id===btn.dataset.msPhotoReset);if(item){item.zoom=100;item.panX=0;item.panY=0;item.fit='contain';renderAll()}return;}
 if(btn?.dataset.msImageDelete){const section=selected();if(section?.type==='imageLayout'){section.items=section.items.filter(i=>i.id!==btn.dataset.msImageDelete);ui.itemId=null;renderAll()}return;}
 if(btn?.dataset.msDelete){e.preventDefault();e.stopPropagation();deleteSectionById(btn.dataset.msDelete);return;}
 if(btn?.id==='msTextToolDockButton'){toolUi.docked=false;positionMyshopTools();$ms('msTextTools')?.classList.remove('hidden');btn.classList.add('hidden');return;}
 if(btn?.closest('#msTextTools')){onTextToolClick(e);return;}
 const entry=e.target.closest('[data-ms-pick]');if(entry&&!btn){chooseSection(entry.dataset.msPick);return;}
 if(e.target.closest('[data-ms-section]')&&!ui.previewMode){e.preventDefault();const section=e.target.closest('[data-ms-section]'),item=e.target.closest('[data-ms-item]');if(section.dataset.msSection!==ui.selectedId||ui.itemId!==(item?.dataset.msItem||null)){ui.selectedId=section.dataset.msSection;ui.itemId=item?.dataset.msItem||null;renderSectionList();renderProperties();$ms('msPreview')?.querySelectorAll('.ms-section.selected').forEach(el=>el.classList.remove('selected'));section.classList.add('selected');$ms('msPreview')?.querySelectorAll('.ms-item-card.active-item').forEach(el=>el.classList.remove('active-item'));if(item)item.classList.add('active-item');if(selected()?.type==='imageLayout')renderPreviewOnly();}return;}
 if(link&&!ui.previewMode){e.preventDefault();return}
 if(!btn)return;
 const d=btn.dataset;
 if(d.msLayout){const sec=selected();if(sec?.type==='table'){sec.layout=d.msLayout;if(sec.layout==='photoSide'&&(!sec.columns||sec.columns>3))sec.columns=2;else if(sec.layout==='photoBelow'&&sec.columns<3)sec.columns=4;renderAll()}return}
 if(d.msColumns){const sec=selected();if(sec){sec.columns=clampColumns(d.msColumns);renderAll()}return}
 if(d.msSelectItem){ui.itemId=d.msSelectItem;renderProperties();renderPreviewOnly();return}
 if(d.msExcelClose){$ms('msExcelModal').classList.add('hidden');ui.excel=null;return}
 if(d.msExcelApply){applyTableExcel();return}
 if(btn.id==='msTableExcel'){openTableExcel();return}
 if(btn.id==='msBatchPhoto'){batchTablePhotos();return}
 if(d.msTemplate){if(d.msTemplate===getShop().theme)return;if(!confirm('템플릿을 변경하면 현재 MY샵 가이드의 구성 내용이 새 샘플로 바뀝니다. 계속할까요?'))return;getTab().myshop=makeShop(d.msTemplate);ui.selectedId=getShop().sections[0]?.id;ui.itemId=null;renderAll();return}
 if(d.msPick){chooseSection(d.msPick);return}
 if(d.msAdd){if(ui.addReorder||ui.addHoldFired){ui.addHoldFired=false;return;}addSection(d.msAdd);return}
 if(d.msUp||d.msDown){moveId(getShop().sections,d.msUp||d.msDown,d.msUp?-1:1);renderAll();return}
 // Delete controls are handled before the preview-section selection branch.
 if(d.msAddItem){addItem(selected());return}
 if(d.msTableFieldAdd){const s=selected();if(s?.type==='table'){addTableField(s);renderAll()}return}
 if(d.msTableFieldDelete){const s=selected();if(s?.type==='table'){if(removeTableField(s,d.msTableFieldDelete))renderAll();else toast('상품명 항목은 삭제할 수 없습니다.','error')}return}
 if(d.msImageSpan){const s=selected();const item=s?.items?.find(i=>i.id===d.msItemId);if(item){item.span=Math.max(1,Math.min(3,Number(d.msImageSpan)||1));renderAll()}return}
 if(d.msItemUp||d.msItemDown){moveId(selected()?.items||[],d.msItemUp||d.msItemDown,d.msItemUp?-1:1);renderAll();return}
 if(d.msItemDelete){const s=selected();s.items=s.items.filter(i=>i.id!==d.msItemDelete);if(ui.itemId===d.msItemDelete)ui.itemId=s.items[0]?.id||null;renderAll();return}
 if(d.msUpload){upload(d.msUpload,d.msItemId);return}
 if(d.msTest||d.msTestItem){const item=d.msTestItem?selected()?.items?.find(i=>i.id===d.msTestItem):selected();const link=safeLink(item?.link);if(link)window.open(link,'_blank','noopener,noreferrer');else toast('올바른 https:// 상품 URL을 먼저 입력해 주세요.','error');return}
 if(btn.id==='msPreviewToggle'){ui.previewMode=!ui.previewMode;renderPreviewOnly();return}
 if(btn.id==='msDevice'){ui.view=ui.view==='mobile'?'desktop':'mobile';renderPreviewOnly();return}
 if(btn.id==='msExportHtml'){exportHtml();return}
 if(btn.id==='msExportJpg'){exportJpg();return}
}

// MY샵 preview direct editing: double click any section/item's editable text.
const activeText={el:null,owner:null,field:'',sectionId:null,itemId:null,styleOwner:null,styleField:''};
function finishInlineTextEditing(){
 if(!activeText.el)return;
 const el=activeText.el,owner=activeText.owner,field=activeText.field;
 if(el.isConnected&&owner&&field){
  const value=(el.innerText??el.textContent??'').replace(/\r/g,'').replace(/\n+$/,'');
  owner[field]=value;
  if(!owner.textRich)owner.textRich={};
  owner.textRich[field]=typeof safeRichMarkup==='function'?safeRichMarkup(el.innerHTML,value):el.innerHTML;
  el.contentEditable='false';el.classList.remove('ms-inline-editing');
  if(field==='caption'&&el.classList.contains('ms-image-caption')&&!value.trim()){
   // The caption row must disappear entirely; the photo reclaims the space.
   el.remove();
   $ms('msTextTools')?.classList.add('hidden');
   $ms('msTextToolDockButton')?.classList.add('hidden');
  }else el.innerHTML=msTextHTML(owner,field,value);
 }
 activeText.el=null;
}
function onTextDoubleClick(e){
 if(ui.previewMode||!getTab())return;
 const el=e.target.closest('[data-ms-text]');if(!el||!$ms('msPreview')?.contains(el))return;
 if(el===activeText.el&&el.isContentEditable)return;
 e.preventDefault();e.stopPropagation();
 const section=el.closest('[data-ms-section]'),sid=section?.dataset.msSection,sectionObj=getShop()?.sections.find(x=>x.id===sid);
 const itemId=el.dataset.msItemId,item=itemId?sectionObj?.items?.find(x=>x.id===itemId):null;
 const headerKey=el.closest('[data-ms-table-head]')?.dataset.msTableHead;
 const headerField=headerKey&&sectionObj?.type==='table'?tableFields(sectionObj).find(v=>v.key===headerKey):null;
 const owner=item||headerField||sectionObj,field=headerField?'label':el.dataset.msText;
 const sharedGroup=headerField?'tableHeader':(sectionObj?.type==='imageLayout'&&['caption','aboveText','overlay'].includes(field)?field:null);
 if(!owner||!field)return;
 finishInlineTextEditing();
 ui.selectedId=sid;ui.itemId=itemId||null;toolUi.range=null;
 renderSectionList();renderProperties();
 $ms('msPreview')?.querySelectorAll('.ms-section.selected').forEach(n=>n.classList.remove('selected'));
 section.classList.add('selected');
 activeText.el=el;activeText.owner=owner;activeText.field=field;activeText.sectionId=sid;activeText.itemId=itemId||null;activeText.styleOwner=sharedGroup?sectionObj:owner;activeText.styleField=sharedGroup||field;
 el.contentEditable='true';el.spellcheck=false;el.classList.add('ms-inline-editing');el.focus({preventScroll:true});
 const sel=window.getSelection(),r=document.createRange();r.selectNodeContents(el);r.collapse(false);sel.removeAllRanges();sel.addRange(r);toolUi.range=r.cloneRange();
 showMyshopTextTools();
}
function onTextFocusOut(e){
 if(e.target!==activeText.el)return;
 // Keep the original highlighted range alive while the floating typography tool receives focus.
 if(toolUi.interacting||e.relatedTarget?.closest?.('#msTextTools'))return;
 const field=activeText.field,owner=activeText.owner,el=activeText.el;
 finishInlineTextEditing();
 // Retain the visible text node as formatting target even after caret focus moves into the palette.
 if(el?.isConnected)activeText.el=el;
 if(owner&&field){renderSectionList();renderProperties();}
}
function onMyshopTextKeydown(e){
 if(e.target!==activeText.el)return;
 e.stopPropagation();
 if(e.key==='Escape'){e.preventDefault();e.target.blur();}
 // Enter inserts a real line break, including product names and table headers.
}
function getTextStyleForActive(){if(!activeText.owner)return null;return msStyle(activeText.styleOwner||activeText.owner,activeText.styleField||activeText.field)}
// Cache the editing caret before interacting with a floating control.
document.addEventListener('selectionchange',()=>{const el=activeText.el;if(!el?.isConnected||!el.isContentEditable||document.activeElement!==el)return;const sel=window.getSelection();if(sel?.rangeCount&&el.contains(sel.getRangeAt(0).commonAncestorContainer))toolUi.range=sel.getRangeAt(0).cloneRange();});
function positionMyshopDock(){const pane=$ms('myshopWorkspace')?.querySelector('.ms-properties')?.getBoundingClientRect();const dock=$ms('msTextToolDockButton');if(!dock)return;dock.style.left=Math.max(5,(pane?.left||window.innerWidth-310)-33)+'px';dock.style.top=Math.max(100,Math.min(window.innerHeight-55,(pane?.top||130)+145))+'px';}
function positionMyshopTools(){const target=$ms('msTextTools');if(!target)return;const pane=$ms('myshopWorkspace')?.querySelector('.ms-properties')?.getBoundingClientRect();const w=target.offsetWidth||298,h=target.offsetHeight||330;
 if(!toolUi.moved){toolUi.x=Math.max(8,(pane?.left||window.innerWidth-320)-w-14);toolUi.y=Math.max(70,Math.min(window.innerHeight-h-8,($ms('myshopWorkspace')?.getBoundingClientRect().top||65)+90));}
 target.style.left=Math.max(5,Math.min(window.innerWidth-w-5,toolUi.x))+'px';target.style.top=Math.max(5,Math.min(window.innerHeight-Math.min(h,window.innerHeight-10)-5,toolUi.y))+'px';}
function getMyshopFontOptions(){
 const sel=document.createElement('select');sel.innerHTML=typeof fontOptions==='function'?fontOptions('default'):'<option value="default">기본 고딕</option><option value="pcfont:Arial">Arial</option>';
 const list=[...sel.options].map(op=>({label:op.textContent,value:op.value}));
 return list.filter((v,i)=>v.value&&list.findIndex(other=>other.value===v.value)===i);
}
function showMyshopTextTools(){
 const target=$ms('msTextTools'),el=activeText.el,st=getTextStyleForActive();if(!target||!st||!el)return;
 const family=st.family||'default',size=st.size||Math.round(parseFloat(getComputedStyle(el).fontSize))||18,weight=st.weight||Math.round(parseFloat(getComputedStyle(el).fontWeight))||600,align=st.align||getComputedStyle(el).textAlign||'left';
 const rawColor=st.color||getComputedStyle(el).color;let color='#283c4e';if(/^#[0-9a-f]{6}$/i.test(rawColor))color=rawColor;else{const parts=String(rawColor).match(/\d+/g);if(parts?.length>=3)color='#'+parts.slice(0,3).map(n=>Number(n).toString(16).padStart(2,'0')).join('')}
 const fonts=getMyshopFontOptions();
 target.innerHTML=`<div class="ms-text-tool-head"><span class="ms-tool-grip">⠿</span><strong>텍스트 글자 서식</strong><span class="ms-tool-drag-hint">드래그 이동</span><button type="button" data-ms-tool-close title="서식창을 오른쪽에 접기">×</button></div><div class="ms-text-tool-body"><label>글꼴 · 미리보기<button type="button" class="ms-text-font-choice" data-ms-tool-font-open><span>${escapeHtml(fonts.find(o=>o.value===family)?.label||family)}</span>⌄</button></label><div class="ms-text-font-panel hidden"><div class="ms-text-font-head"><input class="ms-text-font-search" type="search" placeholder="글꼴 검색" aria-label="글꼴 검색"><button type="button" data-ms-pc-fonts title="PC에 설치된 글꼴 불러오기">PC 글꼴</button></div><div class="ms-text-font-list"></div></div><div class="ms-text-style-row"><label>크기(px)<input type="number" data-ms-tool-size min="8" max="160" value="${size}"></label><label>굵기<select data-ms-tool-weight>${[[100,'Thin'],[200,'ExtraLight'],[300,'Light'],[400,'Regular'],[500,'Medium'],[600,'SemiBold'],[700,'Bold'],[800,'ExtraBold'],[900,'Black']].map(([w,name])=>`<option value="${w}" ${Number(weight)===w?'selected':''}>${name}</option>`).join('')}</select></label></div><div class="ms-text-style-row"><label>행간 (배수)<input type="number" data-ms-tool-line-height min="0.8" max="3" step="0.05" value="${Math.max(.8,Math.min(3,Number(st.lineHeight)||1.4))}"></label><label>자간(px)<input type="number" data-ms-tool-letter-spacing min="-5" max="20" step="0.1" value="${Math.max(-5,Math.min(20,Number(st.letterSpacing)||0))}"></label></div><div class="ms-text-style-row"><label>글자 색<input type="color" data-ms-tool-color value="${color}"></label><button type="button" class="ms-text-underline ${st.underline?'active':''}" data-ms-tool-underline aria-pressed="${!!st.underline}">U̲ 밑줄</button></div><div class="ms-text-align-label">글자 정렬 · 들여쓰기</div><div class="ms-text-align-buttons" role="group" aria-label="글자 정렬">${[['left','왼쪽'],['center','가운데'],['right','오른쪽'],['justify','양쪽 맞춤']].map(([k,v])=>`<button type="button" class="${align===k?'active':''}" data-ms-tool-align="${k}" aria-pressed="${align===k}">${v}</button>`).join('')}</div><label class="ms-text-indent-tool">첫 줄 들여쓰기(px)<input type="number" data-ms-tool-text-indent min="0" max="160" step="1" value="${Math.max(0,Math.min(160,Number(st.textIndent)||0))}"></label><div class="ms-symbol-controls"><button type="button" data-ms-symbol="emoji" title="이모티콘 넣기">☺ 이모티콘</button><button type="button" data-ms-symbol="symbol" title="특수문자 넣기">☆ 특수문자</button><button type="button" data-ms-stickers title="PNG/GIF 이미지 이모티콘">＋ 내 이모티콘</button></div><div class="ms-symbol-picker hidden"><div class="ms-symbol-categories"></div><div class="ms-symbol-items"></div></div><p>선택한 문구에 적용 · 자동 저장</p></div>`;
 target.classList.toggle('hidden',toolUi.docked);$ms('msTextToolDockButton')?.classList.toggle('hidden',!toolUi.docked);
 if(toolUi.docked)positionMyshopDock();else positionMyshopTools();
 const search=target.querySelector('.ms-text-font-search');search.addEventListener('input',()=>renderMyshopFontList(fonts,search.value));renderMyshopFontList(fonts,'');
 target.querySelectorAll('input[data-ms-tool-size],select[data-ms-tool-weight],input[data-ms-tool-color],input[data-ms-tool-line-height],input[data-ms-tool-letter-spacing],input[data-ms-tool-text-indent]').forEach(input=>input.addEventListener('input',()=>{
  const key=input.hasAttribute('data-ms-tool-size')?'size':input.hasAttribute('data-ms-tool-weight')?'weight':input.hasAttribute('data-ms-tool-line-height')?'lineHeight':input.hasAttribute('data-ms-tool-letter-spacing')?'letterSpacing':input.hasAttribute('data-ms-tool-text-indent')?'textIndent':'color';setActiveMyshopStyle(key,input.value);
 }));
}
function renderMyshopSymbols(){
 const target=$ms('msTextTools'),mode=toolUi.charMode,panel=target?.querySelector('.ms-symbol-picker');if(!panel)return;
 panel.classList.toggle('hidden',!mode);target.querySelectorAll('[data-ms-symbol]').forEach(b=>b.classList.toggle('active',b.dataset.msSymbol===mode));if(!mode)return;
 const groups=window.DetailFlowCharGroups?.[mode]||[];
 const categories=[{id:'all',label:'▦ 전체'},...groups.map((g,i)=>({id:String(i),label:g.icon+' '+g.label}))];
 panel.querySelector('.ms-symbol-categories').innerHTML=categories.map(c=>`<button type="button" class="${toolUi.charGroup===c.id?'active':''}" data-ms-symbol-group="${c.id}">${escapeHtml(c.label)}</button>`).join('');
 const shown=toolUi.charGroup==='all'?groups:[groups[Number(toolUi.charGroup)]].filter(Boolean),seen=new Set();
 panel.querySelector('.ms-symbol-items').innerHTML=shown.flatMap(g=>g.chars.split(/\s+/).filter(Boolean)).filter(c=>!seen.has(c)&&seen.add(c)).map(c=>`<button type="button" data-ms-insert-char="${escapeHtml(c)}" title="${escapeHtml(c)} 입력">${escapeHtml(c)}</button>`).join('');
}
function insertMyshopCharacter(char){
 const el=activeText.el;if(!activeText.owner||!el?.isConnected)return;
 if(el.contentEditable!=='true'){el.contentEditable='true';el.classList.add('ms-inline-editing')}
 el.focus({preventScroll:true});const sel=window.getSelection();let range=toolUi.range;
 if(!range||!el.contains(range.commonAncestorContainer)){range=document.createRange();range.selectNodeContents(el);range.collapse(false)}
 else range=range.cloneRange();
 range.deleteContents();const n=document.createTextNode(char);range.insertNode(n);range.setStartAfter(n);range.collapse(true);sel.removeAllRanges();sel.addRange(range);toolUi.range=range.cloneRange();
 activeText.owner[activeText.field]=(el.innerText??el.textContent??'').replace(/\r/g,'');renderSectionList();renderProperties();
}
function renderMyshopFontList(fonts,query){
 const list=$ms('msTextTools')?.querySelector('.ms-text-font-list');if(!list)return;
 const filtered=fonts.filter(f=>f.label.toLowerCase().includes(query.toLowerCase())).slice(0,200);
 list.innerHTML=filtered.map(f=>`<button type="button" data-ms-tool-font="${escapeHtml(f.value)}" style="font-family:${escapeHtml(String(f.value).replace(/^pcfont:/,'').replace(/[;"'<>]/g,''))},sans-serif">${escapeHtml(f.label)} <small>가나다 Aa</small></button>`).join('')||'<p>검색 결과가 없습니다.</p>';
}
function setActiveMyshopStyle(key,value){
 const owner=activeText.styleOwner||activeText.owner,field=activeText.styleField||activeText.field,el=activeText.el;if(!owner||!field)return;
 // A highlighted selection changes only those characters; no selection uses common field styling.
 // The selection is captured before clicking the floating controls (which steals focus).
 if(['family','size','weight','color','underline','lineHeight','letterSpacing'].includes(key)&&el?.isConnected){
  const saved=toolUi.range,live=window.getSelection();let range=saved;
  if((!range||range.collapsed||!el.contains(range.commonAncestorContainer))&&live?.rangeCount){
   const current=live.getRangeAt(0);
   if(!current.collapsed&&el.contains(current.commonAncestorContainer))range=current.cloneRange();
  }
  if(range&&!range.collapsed&&el.contains(range.commonAncestorContainer)){
   if(el.contentEditable!=='true'){el.contentEditable='true';el.classList.add('ms-inline-editing')}
   const span=document.createElement('span');
   if(key==='family')span.style.fontFamily=String(value).replace(/^pcfont:/,'').replace(/[;<>"']/g,'');
   if(key==='size')span.style.fontSize=Math.max(8,Math.min(160,Number(value)||18))+'px';
   if(key==='weight')span.style.fontWeight=String(Math.max(100,Math.min(900,Number(value)||600)));
   if(key==='color'&&/^#[0-9a-f]{6}$/i.test(value))span.style.color=value;
   if(key==='underline')span.style.textDecoration=value?'underline':'none';
   if(key==='lineHeight')span.style.lineHeight=String(Math.max(.8,Math.min(3,Number(value)||1.4)));
   if(key==='letterSpacing')span.style.letterSpacing=Math.max(-5,Math.min(20,Number(value)||0))+'px';
   try{
    span.appendChild(range.extractContents());range.insertNode(span);
    const newRange=document.createRange();newRange.selectNodeContents(span);
    toolUi.range=newRange.cloneRange();
    if(!activeText.owner.textRich)activeText.owner.textRich={};
    const valueNow=(el.innerText??el.textContent??'').replace(/\r/g,'').replace(/\n+$/,'');
    activeText.owner[activeText.field]=valueNow;
    activeText.owner.textRich[activeText.field]=typeof safeRichMarkup==='function'?safeRichMarkup(el.innerHTML,valueNow):el.innerHTML;
    return;
   }catch(err){console.warn('MY샵 선택 영역 서식 오류',err)}
  }
 }
 if(!owner.textStyles||typeof owner.textStyles!=='object')owner.textStyles={};
 const st=owner.textStyles[field]||{};
 if(key==='size'||key==='weight')value=Math.max(key==='size'?8:100,Math.min(key==='size'?160:900,Number(value)||0));
 if(key==='lineHeight')value=Math.max(.8,Math.min(3,Number(value)||1.4));
 if(key==='letterSpacing')value=Math.max(-5,Math.min(20,Number(value)||0));
 if(key==='textIndent')value=Math.max(0,Math.min(160,Number(value)||0));
 st[key]=value;owner.textStyles[field]=st;
 if(el?.isConnected){const css=msCssStyle(owner,field);if(owner===getShop()?.sections.find(v=>v.id===activeText.sectionId)&&['tableHeader','caption','aboveText','overlay'].includes(field)){el.closest('[data-ms-section]')?.querySelectorAll(`[data-ms-text="${field}"]`).forEach(node=>{node.style.cssText=css;});}else el.style.cssText=css;}
 const tools=$ms('msTextTools');
 if(key==='align')tools?.querySelectorAll('[data-ms-tool-align]').forEach(btn=>{btn.classList.toggle('active',btn.dataset.msToolAlign===value);btn.setAttribute('aria-pressed',String(btn.dataset.msToolAlign===value))});
 if(key==='underline'){const btn=tools?.querySelector('[data-ms-tool-underline]');btn?.classList.toggle('active',!!value);btn?.setAttribute('aria-pressed',String(!!value));}
}
function onTextToolClick(e){
 const button=e.target.closest('button');if(!button)return;
 const d=button.dataset,tools=$ms('msTextTools');e.preventDefault();e.stopPropagation();
 if(d.msToolClose!==undefined){toolUi.docked=true;tools.classList.add('hidden');$ms('msTextToolDockButton').classList.remove('hidden');positionMyshopDock();return;}
 if(d.msStickers!==undefined){window.DetailFlowStickers?.open(insertMyshopSticker);return;}
 if(d.msSymbol){toolUi.charMode=toolUi.charMode===d.msSymbol?null:d.msSymbol;toolUi.charGroup='all';renderMyshopSymbols();positionMyshopTools();return;}
 if(d.msSymbolGroup){toolUi.charGroup=d.msSymbolGroup;renderMyshopSymbols();return;}
 if(d.msInsertChar){insertMyshopCharacter(d.msInsertChar);return;}
 if(d.msPcFonts!==undefined){if(typeof requestPcFonts==='function')Promise.resolve(requestPcFonts()).then(ok=>{if(ok){renderMyshopFontList(getMyshopFontOptions(),tools.querySelector('.ms-text-font-search')?.value||'');}});return;}
 if(d.msToolFontOpen!==undefined){tools.querySelector('.ms-text-font-panel')?.classList.toggle('hidden');positionMyshopTools();return;}
 if(d.msToolFont!==undefined){setActiveMyshopStyle('family',d.msToolFont);tools.querySelector('.ms-text-font-choice span').textContent=button.textContent.replace('가나다 Aa','').trim();tools.querySelector('.ms-text-font-panel')?.classList.add('hidden');return;}
 if(d.msToolAlign){setActiveMyshopStyle('align',d.msToolAlign);return;}
 if(d.msToolUnderline!==undefined){setActiveMyshopStyle('underline',button.getAttribute('aria-pressed')!=='true');return;}
}

let draggingId=null;
function onDragStart(e){
 const imageGrip=e.target.closest('[data-ms-image-reorder]');if(imageGrip){e.stopPropagation();e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('application/x-myshop-image',imageGrip.dataset.msImageReorder);const slot=imageGrip.closest('.ms-image-slot');if(slot)slot.classList.add('ms-reorder-source');return;}
 const grip=e.target.closest('[data-ms-preview-reorder]');const entry=e.target.closest('[data-ms-reorder]');if(!grip&&!entry)return;
 draggingId=(grip?.dataset.msPreviewReorder||entry?.dataset.msReorder)||null;
 if(!draggingId)return;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('application/x-myshop-section',draggingId);e.dataTransfer.setData('text/plain',draggingId);
 e.target.closest('.ms-section')?.classList.add('ms-section-dragging');
}
function onDragOver(e){
 if(!draggingId)return;const dest=e.target.closest('[data-ms-reorder],[data-ms-section]');if(!dest)return;
 e.preventDefault();e.dataTransfer.dropEffect='move';
 const section=dest.closest?.('[data-ms-section]');
 $ms('msPreview')?.querySelectorAll('.ms-section-drop-target').forEach(el=>{if(el!==section)el.classList.remove('ms-section-drop-target')});
 section?.classList.add('ms-section-drop-target');
}
function onDrop(e){
 const dest=e.target.closest('[data-ms-reorder],[data-ms-section]');if(!dest||!draggingId)return;
 e.preventDefault();e.stopPropagation();const targetId=dest.dataset.msReorder||dest.dataset.msSection;
 const shop=getShop(),from=shop.sections.findIndex(s=>s.id===draggingId),to=shop.sections.findIndex(s=>s.id===targetId);
 if(from>=0&&to>=0&&from!==to){const [v]=shop.sections.splice(from,1);shop.sections.splice(to,0,v);ui.selectedId=v.id;ui.itemId=null;renderAll()}
 draggingId=null;clearSectionDragStyles();
}
function clearSectionDragStyles(){const root=$ms('msPreview');root?.querySelectorAll('.ms-section-dragging,.ms-section-drop-target').forEach(el=>el.classList.remove('ms-section-dragging','ms-section-drop-target'));}
const inlineGuideCss=String.raw`/* MY샵 꾸미기 — independent editor for seller onboarding guides */
.workspace.myshop-mode{display:block!important;position:relative;min-height:calc(100vh - 149px);height:calc(100vh - 149px);max-height:calc(100vh - 149px);overflow:hidden;background:#eff3f7}
.workspace.myshop-mode > :not(#myshopWorkspace){display:none!important}
#myshopWorkspace{height:100%;min-height:0;display:grid;grid-template-columns:274px minmax(420px,1fr) 322px;background:#edf2f6;color:#233545;font-family:Pretendard,'Noto Sans KR','Malgun Gothic',system-ui,sans-serif}
#myshopWorkspace *{box-sizing:border-box}
.ms-sidebar{background:#fff;border-right:1px solid #dce5ef;overflow:auto;padding:19px 15px}
.ms-properties{background:#fff;border-left:1px solid #dce5ef;overflow:auto;padding:20px 17px}
.ms-stage{display:flex;flex-direction:column;min-width:0;min-height:0}
.ms-top{height:92px;flex-shrink:0;background:#fff;border-bottom:1px solid #dce5ef;display:flex;align-items:center;justify-content:space-between;padding:15px 24px;gap:14px;flex-wrap:wrap}
.ms-top .ms-eyebrow{margin:0 0 5px;color:#17837f;font-size:10px;font-weight:800;letter-spacing:1.7px}
.ms-top h2{font-size:18px;letter-spacing:-.6px;margin:0;color:#223748}
.ms-top p{margin:5px 0 0;font-size:11px;color:#8a9aab}
.ms-top-actions{display:flex;gap:6px;align-items:center}
.ms-btn{border-radius:9px;min-height:35px;line-height:1.2;padding:7px 12px;border:1px solid #d9e4ec;background:#fff;color:#365468;font-size:11px;font-weight:750;cursor:pointer;white-space:nowrap}
.ms-btn:hover{background:#f0f8f8;border-color:#a8cecc}
.ms-btn.primary{background:#166b68;border-color:#166b68;color:#fff}
.ms-btn.primary:hover{background:#0d5450}
.ms-btn.small{padding:6px 8px;min-height:28px;font-size:10px}
.ms-eyebrow{font-size:10px;font-weight:850;letter-spacing:1.3px;color:#6b95a4;text-transform:uppercase}
.ms-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}
.ms-head strong{font-size:13px}
.ms-muted{font-size:10px;color:#8495a4;line-height:1.6}
.ms-divider{height:1px;background:#e8eef2;margin:18px 0}
.ms-template-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.ms-template-card{border:1px solid #dce7ef;border-radius:9px;background:#fff;padding:6px 5px;display:flex;align-items:center;gap:4px;flex-direction:column;cursor:pointer;min-width:0}
.ms-template-card.selected{border:2px solid #258e87;background:#f0faf8}
.ms-template-card span{font-size:9px;font-weight:750;color:#516575;line-height:1.3;text-align:center;word-break:keep-all}
.ms-template-mini{width:100%;height:55px;border-radius:5px;background:var(--t-bg,#f5f1ea);padding:6px;display:flex;flex-direction:column;gap:4px}
.ms-template-mini b{display:block;width:58%;height:9px;background:var(--t-ink,#315f5b);border-radius:2px}
.ms-template-mini i{display:block;width:85%;height:5px;background:#ffffffaa;border-radius:2px}
.ms-template-mini em{display:flex;gap:3px;margin-top:auto}
.ms-template-mini em::before,.ms-template-mini em::after{content:'';height:16px;flex:1;background:var(--t-tile,#dfd6c9);border-radius:3px}
.ms-section-list{display:grid;gap:6px}
.ms-section-entry{display:flex;align-items:center;gap:7px;border:1px solid #dfe7ed;background:#fff;border-radius:10px;padding:8px 7px;cursor:pointer}
.ms-section-entry:hover{background:#f5fbfb}
.ms-section-entry.selected{background:#edf9f7;border-color:#63aaa3}
.ms-section-grip{color:#acc0c8;font-size:13px;cursor:grab}
.ms-section-title{min-width:0;flex:1}
.ms-section-title strong{display:block;font-size:11px;color:#243c4b;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ms-section-title small{display:block;font-size:9px;color:#8299a5;margin-top:3px}
.ms-section-actions{display:flex;gap:2px}
.ms-iconbtn{border:0;background:transparent;cursor:pointer;color:#6d8d96;font-size:14px;padding:3px 5px;border-radius:5px}
.ms-iconbtn:hover{background:#e3f2ee;color:#1b746d}
.ms-add-sections{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:9px}
.ms-add-tile{border:1px dashed #bcd4d4;background:#f9fdfc;color:#41665f;padding:10px 4px;font-size:10px;border-radius:8px;font-weight:750;cursor:pointer}
.ms-add-tile:hover{background:#e9f6f4}
.ms-help{border:1px solid #e3eee8;background:#f5faf7;border-radius:10px;padding:11px;margin-top:13px;color:#577369;font-size:10px;line-height:1.8}
.ms-preview-scroll{min-height:0;overflow:auto;padding:26px 28px 65px;background:radial-gradient(circle at 40% 0,#fafcfe,#eaf0f3 70%);display:flex;align-items:center;flex-direction:column;gap:16px}
.ms-preview-meta{font-size:10px;color:#8b99a4;width:min(100%,860px);display:flex;justify-content:space-between}
.ms-page{width:860px;max-width:none;background:#fff;box-shadow:0 16px 45px #23445320;flex-shrink:0;overflow:hidden;font-family:'Noto Sans KR','Malgun Gothic',sans-serif;color:#263b40}
.ms-page.ms-mobile{width:420px;max-width:420px}
.ms-page *{box-sizing:border-box}
.ms-page .ms-section{position:relative;cursor:pointer;border:2px solid transparent;transition:border-color .12s}
.ms-page .ms-section:hover{border-color:#64a6a044}
.ms-page .ms-section.selected{border-color:#15948e}
.ms-section-flag{display:none;position:absolute;z-index:4;left:8px;top:8px;background:#13776e;color:#fff;padding:5px 9px;font-size:10px;font-weight:700;border-radius:6px;pointer-events:none}
.ms-page.edit-mode .ms-section:hover .ms-section-flag,.ms-page.edit-mode .ms-section.selected .ms-section-flag{display:block}
.ms-page .ms-linktag{font-size:10px;display:inline-flex;align-items:center;gap:5px;color:#117f76;text-decoration:underline;cursor:pointer}
.ms-page .ms-linktag:after{content:'↗';font-size:12px}
.ms-page .ms-linktag.invalid{color:#9dabb0;text-decoration:none;cursor:default}
.ms-hero{min-height:425px;padding:70px 55px;display:flex;align-items:center;gap:26px;background:linear-gradient(120deg,var(--brand-bg),#fff)}
.ms-hero-text{width:54%;position:relative;z-index:1}
.ms-hero .ms-kicker{display:inline-block;letter-spacing:2px;color:var(--accent);font-size:12px;font-weight:900}
.ms-hero h1{font-size:45px;line-height:1.25;margin:17px 0;color:var(--dark);letter-spacing:-2.5px;font-weight:850;word-break:keep-all}
.ms-hero p{white-space:pre-wrap;font-size:15px;line-height:1.8;color:#68807c}
.ms-hero-photo{width:46%;height:300px;border-radius:20px;overflow:hidden;display:grid;place-items:center;box-shadow:0 15px 35px #655a4530;background:#e8dfd2}
.ms-hero-photo img{width:100%;height:100%;object-fit:cover}
.ms-page .ms-section-content{padding:47px 50px 58px}
.ms-page .ms-section-h{font-size:30px;font-weight:820;letter-spacing:-1.2px;color:var(--dark);text-align:center;margin:0 0 11px}
.ms-page .ms-section-desc{font-size:13px;line-height:1.75;color:#849191;text-align:center;white-space:pre-wrap;margin:0 auto 30px;max-width:680px}
.ms-page .ms-section-h::after{content:'';display:block;width:35px;height:3px;background:var(--accent);border-radius:3px;margin:14px auto 0}
.ms-card-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.ms-product-card{border:1px solid #e7ece9;border-radius:12px;overflow:hidden;background:white;text-decoration:none;color:inherit;display:flex;flex-direction:column;min-width:0;transition:box-shadow .12s}
.ms-product-card:hover{box-shadow:0 9px 22px #173d2a16}
.ms-product-card.active-item{outline:2px solid var(--accent);outline-offset:2px}
.ms-product-img{width:100%;aspect-ratio:1/1;background:#f6f6f3;display:grid;place-items:center;overflow:hidden}
.ms-product-img img{width:100%;height:100%;object-fit:cover}
.ms-product-info{padding:17px 15px 20px}
.ms-product-info strong{display:block;color:var(--dark);font-size:15px;line-height:1.55;letter-spacing:-.3px}
.ms-product-info p{font-size:11px;color:#869998;margin:7px 0 13px;white-space:pre-wrap;line-height:1.5}
.ms-features-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.ms-feature{background:#f7faf7;border-radius:15px;text-align:center;padding:27px 17px}
.ms-feature .ms-feature-icon{margin:auto auto 14px;background:var(--brand-bg);width:54px;height:54px;display:grid;place-items:center;border-radius:17px;color:var(--accent);font-size:26px}
.ms-feature strong{font-size:16px;display:block;margin:5px 0 10px}
.ms-feature p{font-size:11px;line-height:1.7;color:#768f89;white-space:pre-wrap}
.ms-spec{width:100%;border-collapse:collapse;text-align:center;font-size:13px}
.ms-spec th{background:#e7eee9;color:#3f5750;padding:16px 10px;border-bottom:2px solid #a8c8c2;font-weight:850}
.ms-spec td{padding:16px 10px;border-bottom:1px solid #e7ede9;color:#4d625f}
.ms-spec tbody tr:hover{background:#eef9f4}
.ms-spec tr.active-item{outline:2px solid var(--accent);outline-offset:-2px}
.ms-spec a{color:var(--accent);text-decoration:underline;font-size:11px;font-weight:780}
.ms-photo-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}
.ms-photo-card{display:block;text-decoration:none;color:inherit;background:#f6f7f5;border-radius:12px;overflow:hidden}
.ms-photo-card .ms-product-img{aspect-ratio:4/3}
.ms-photo-card strong{display:block;text-align:center;padding:15px 10px;font-size:13px}
.ms-text-content{font-size:16px;text-align:center;white-space:pre-wrap;line-height:2;color:#5c736f}
.ms-cta{padding:53px 40px;background:var(--brand-bg);text-align:center}
.ms-cta h2{font-size:29px;color:var(--dark);letter-spacing:-1px;margin:0 0 13px}
.ms-cta p{font-size:13px;color:#6e8a83;margin-bottom:24px}
.ms-cta a,.ms-cta .ms-cta-action{display:inline-block;background:var(--accent);color:white;padding:13px 25px;border-radius:7px;text-decoration:none;font-size:13px;font-weight:750}
.ms-section-dark{background:#fbfaf8}
.ms-footer{padding:24px;text-align:center;font-size:10px;color:#9aacaa;background:#fafbfa}
.ms-field{display:block;width:100%;border:1px solid #d7e4e4;border-radius:8px;padding:9px 10px;background:#fff;color:#234047;font-size:12px;min-height:36px;margin:5px 0 10px;outline:none}
.ms-field:focus{border-color:#2d9188;box-shadow:0 0 0 3px #2d91881d}
textarea.ms-field{resize:vertical;min-height:75px;line-height:1.55}
.ms-label{display:block;font-size:10px;font-weight:800;color:#627f7c;margin:10px 0 4px}
.ms-prop-title{font-size:17px;letter-spacing:-.5px;color:#243d43;margin:6px 0 12px}
.ms-note{font-size:10px;color:#8ba09b;line-height:1.65;margin:7px 0 12px}
.ms-linkfield{display:flex;gap:5px;align-items:stretch}
.ms-linkfield .ms-field{min-width:0;flex:1}
.ms-linkfield .ms-btn{margin-top:5px}
.ms-rows{border:1px solid #e4ebea;border-radius:10px;overflow:hidden;margin-bottom:10px}
.ms-edit-row{padding:10px;border-bottom:1px solid #e5efeb;display:flex;gap:8px}
.ms-edit-row:last-child{border-bottom:0}
.ms-edit-row.selected{background:#edf9f6}
.ms-edit-row-body{flex:1;min-width:0}
.ms-row-actions{display:flex;flex-direction:column;gap:3px;align-items:center}
.ms-row-mini{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}
.ms-row-mini .ms-field{margin:0 0 4px}
.ms-preview-legend{font-size:11px;color:#7b948c;background:#fff;border:1px solid #dce9e5;border-radius:8px;padding:9px 14px;max-width:860px;width:100%;line-height:1.7}
.ms-tag{background:#eaf5ef;color:#1b7971;padding:3px 6px;border-radius:5px;font-size:10px;font-weight:750}
.ms-item-card{position:relative}
@media(max-width:1250px){#myshopWorkspace{grid-template-columns:230px minmax(360px,1fr) 290px}.ms-sidebar{padding:16px 10px}.ms-properties{padding:16px 10px}.ms-preview-scroll{padding:16px 12px 50px}.ms-top{height:auto;min-height:82px;padding:12px 16px}}
@media(max-width:920px){#myshopWorkspace{grid-template-columns:205px minmax(360px,1fr) 260px;min-width:830px}.ms-page{width:720px}.ms-hero{padding:42px 30px;min-height:350px}.ms-hero h1{font-size:35px}.ms-page .ms-section-content{padding:35px 30px}}
.workspace.myshop-mode.hidden{display:none!important}
.ms-page.ms-mobile .ms-hero{display:block;padding:30px 22px;min-height:0}
.ms-page.ms-mobile .ms-hero-text,.ms-page.ms-mobile .ms-hero-photo{width:100%}
.ms-page.ms-mobile .ms-hero-photo{margin-top:24px;height:260px}
.ms-page.ms-mobile .ms-hero h1{font-size:34px}
.ms-page.ms-mobile .ms-section-content{padding:34px 22px}
.ms-page.ms-mobile .ms-card-grid{grid-template-columns:repeat(2,1fr)}
.ms-page.ms-mobile .ms-features-grid{grid-template-columns:1fr}
.ms-page.ms-mobile .ms-photo-grid{grid-template-columns:1fr}
.ms-page.ms-mobile .ms-section-h{font-size:24px}
.ms-page.ms-mobile .ms-spec{font-size:10px}
.ms-page.ms-mobile .ms-spec th,.ms-page.ms-mobile .ms-spec td{padding:9px 4px}
.workspace:not(.myshop-mode) #myshopWorkspace{display:none!important}

.ms-page .ms-spec td a{display:block;width:100%;height:100%;padding:3px 0;color:var(--accent);font-weight:750;text-decoration:none}.ms-page .ms-spec td a:hover{text-decoration:underline}
/* DetailFlow v1.6.5.50 — MY샵 규격표 레이아웃 / 추천상품 5열 */
.ms-card-grid,.ms-photo-grid{grid-template-columns:repeat(var(--ms-cols,5),minmax(0,1fr));gap:10px}
.ms-page .ms-product-card{border-radius:8px}
.ms-page .ms-product-info{padding:10px 8px 12px}
.ms-page .ms-product-info strong{font-size:12px;line-height:1.45;word-break:keep-all}
.ms-page .ms-product-info p{font-size:10px;line-height:1.5;margin:5px 0 8px}
.ms-page .ms-linktag{font-size:9px;line-height:1.4}
.ms-page .ms-photo-card strong{font-size:11px;padding:9px 6px}
.ms-size-grid{display:grid;grid-template-columns:repeat(var(--ms-cols,4),minmax(0,1fr));gap:12px;align-items:stretch}
.ms-size-card{border:1px solid #e4ebe9;border-radius:10px;overflow:hidden;color:#3f5752;text-decoration:none;display:flex;min-width:0;background:#fff;box-shadow:0 2px 8px rgba(30,55,45,.04);transition:box-shadow .15s}
.ms-size-card:hover{box-shadow:0 6px 18px rgba(30,55,45,.11)}
.ms-size-card.active-item{outline:2px solid var(--accent);outline-offset:1px}
.ms-size-below{flex-direction:column}
.ms-size-side{flex-direction:row;min-height:162px}
.ms-size-photo{background:#f2f5f4;min-width:0;display:grid;place-items:center;overflow:hidden}
.ms-size-below .ms-size-photo{width:100%;aspect-ratio:1/1}
.ms-size-side .ms-size-photo{width:40%;flex:none;min-height:152px}
.ms-size-photo img{width:100%;height:100%;object-fit:cover}
.ms-size-photo-empty{font-size:11px;color:#94a5a2;text-align:center;font-weight:700;padding:8px}
.ms-size-copy{flex:1;min-width:0;padding:10px 9px 12px}
.ms-size-copy strong{display:block;font-size:12px;line-height:1.4;color:var(--dark);word-break:keep-all}
.ms-size-side .ms-size-copy{padding:11px}
.ms-size-code{font-size:9px;color:#a2afad;display:block;margin-top:3px}
.ms-size-spec{font-size:10px;color:#81958f;margin-top:8px;line-height:1.5}
.ms-size-spec b{font-size:11px;color:#435a52;display:block;word-break:break-word}
.ms-size-meta{font-size:10px;line-height:1.4;color:#82938e;margin-top:5px;word-break:keep-all}
.ms-size-link{display:block;font-size:9px;color:var(--accent);margin-top:9px}
.ms-spec-wrap{overflow:auto;max-width:100%}
.ms-prop-panel{padding:12px;border:1px solid #dfebea;border-radius:11px;background:#fcfefd;margin:13px 0}
.ms-prop-panel strong{font-size:12px}
.ms-layout-choices{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-top:10px}
.ms-layout-choice{padding:9px 2px;background:#fff;border:1px solid #dae5e4;border-radius:9px;font-size:10px;color:#516c65;cursor:pointer;display:flex;align-items:center;gap:6px;flex-direction:column;font-weight:700;word-break:keep-all}
.ms-layout-choice.selected{background:#eaf7f3;color:#146e63;border:2px solid #26938a}
.ms-layout-icon{font-size:25px;display:block;color:#539e93}
.ms-column-selector{display:flex;flex-wrap:wrap;gap:5px;margin-top:9px}
.ms-column-selector .ms-btn{flex:1;padding:7px 6px;min-width:38px}
.ms-import-button{display:block;width:100%;white-space:normal;margin-top:10px;text-align:center}
.ms-compact-rows{max-height:250px;overflow:auto;border:1px solid #e3edeb;border-radius:8px;margin:10px 0}
.ms-compact-entry{display:flex;gap:2px;align-items:center;border-bottom:1px solid #e6edeb;padding:4px}
.ms-compact-entry:last-child{border-bottom:0}
.ms-compact-entry.selected{background:#edf9f5}
.ms-compact-entry>div{white-space:nowrap}
.ms-row-pick{border:0;background:transparent;text-align:left;cursor:pointer;min-width:0;flex:1;font-size:11px;font-weight:700;color:#3a5650;padding:6px 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ms-row-pick small{display:block;color:#92a29e;font-size:9px;overflow:hidden;text-overflow:ellipsis}
.ms-active-photo{width:110px;height:110px;border-radius:8px;background:#f4f6f5;margin:10px 0;overflow:hidden}
.ms-active-photo img{width:100%;height:100%;object-fit:cover}
.ms-excel-modal{position:fixed;inset:0;background:rgba(18,37,44,.48);z-index:100000;display:flex;align-items:center;justify-content:center;padding:22px}
.ms-excel-modal.hidden{display:none!important}
.ms-excel-dialog{background:#fff;border-radius:18px;padding:24px;box-shadow:0 22px 65px #193b3938;width:min(1040px,96vw);max-height:90vh;overflow:auto;color:#2a4042}
.ms-excel-top{display:flex;align-items:start;justify-content:space-between;gap:15px}
.ms-excel-top h2{margin:3px 0 5px;font-size:21px}
.ms-excel-top p{color:#778c86;font-size:12px;margin:0}
.ms-excel-options{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:15px 0}
.ms-excel-options label,.ms-excel-mapping label{font-size:11px;font-weight:700;color:#5a7772}
.ms-excel-mapping{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:9px}
.ms-excel-preview-title{font-size:12px;font-weight:800;margin:17px 0 8px}
.ms-excel-preview{max-height:220px;overflow:auto;border:1px solid #dce7e5;border-radius:8px}
.ms-excel-preview table{width:100%;border-collapse:collapse;white-space:nowrap;font-size:11px}
.ms-excel-preview th{background:#eaf2ef;position:sticky;top:0;color:#39615a}
.ms-excel-preview th,.ms-excel-preview td{padding:9px 12px;border:1px solid #e4ece9}
.ms-excel-foot{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:15px;font-size:11px;color:#82918d}
.ms-excel-foot button{font-size:12px;padding:10px 15px}
.ms-page.ms-mobile .ms-size-grid,.ms-page.ms-mobile .ms-card-grid,.ms-page.ms-mobile .ms-photo-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}
.ms-page.ms-mobile .ms-size-grid.side-layout{grid-template-columns:1fr!important}
@media(max-width:800px){.ms-excel-mapping{grid-template-columns:repeat(2,1fr)}.ms-excel-options{grid-template-columns:1fr}.ms-excel-dialog{max-height:95vh}}
.ms-size-lines{display:grid;gap:4px;margin-top:8px}.ms-size-line{display:grid;gap:2px}.ms-size-line-label{font-size:10px;color:#81958f}.ms-size-line b{font-size:11px;color:#435a52;line-height:1.45;word-break:break-word}.ms-field-topic-list{display:grid;gap:7px;margin-top:10px}.ms-field-topic-row{display:grid;grid-template-columns:26px minmax(0,1fr) auto auto;gap:6px;align-items:center}.ms-field-topic-index{font-size:11px;color:#80948d;text-align:center}.ms-field-topic-check{font-size:11px;color:#5b746d;display:flex;gap:4px;align-items:center;white-space:nowrap}.ms-image-layout{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--ms-image-gap,6px)}.ms-image-slot{background:#fff;border:1px dashed #dce8e5;border-radius:6px;overflow:hidden}.ms-image-slot.active-item{outline:2px solid var(--accent)}.ms-image-frame{position:relative;background:#eef2f1;min-height:170px}.ms-image-frame img,.ms-image-frame>a{display:block;width:100%;height:100%}.ms-image-frame img{object-fit:cover;aspect-ratio:1/1}.ms-image-overlay{position:absolute;left:0;right:0;bottom:0;padding:12px 14px;color:#fff;background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.55))}.ms-image-caption{padding:8px 2px 2px;font-size:12px;color:#516662;line-height:1.5}.ms-image-empty{display:flex;align-items:center;justify-content:center;min-height:170px;padding:14px;color:#90a19d;font-size:12px;text-align:center}.ms-image-empty.small{min-height:100%;height:100%}.ms-span-buttons{display:flex;gap:6px;margin-bottom:10px}.ms-span-buttons .ms-btn{flex:1}.ms-page.ms-mobile .ms-image-layout{grid-template-columns:repeat(2,minmax(0,1fr))!important}

`;
const myshopVideoExportCss=`.ms-video-frame{background:#19242c;width:100%;max-width:750px;margin:auto;overflow:hidden;border-radius:13px;display:flex;align-items:center;justify-content:center}.ms-video-frame iframe,.ms-video-frame video{width:100%;height:100%;border:0;object-fit:contain}.ms-video-section{text-align:center}.ms-video-fallback{color:#ecf6f9;text-align:center;padding:28px 12px}.ms-video-play{display:block;font-size:54px;color:#fff}.ms-video-fallback a,.ms-video-url a{color:#168a86;font-weight:700}.ms-video-url{margin:10px 0 0;font-size:12px}.ms-video-fallback p{font-size:13px}.ms-page .ms-video-frame{min-height:250px}`;
const myshopExtraExportCss=`.ms-image-layout{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--ms-image-gap,6px)}.ms-image-slot{background:#fff;border:0;border-radius:0;overflow:hidden}.ms-image-frame{position:relative;background:#eef2f1;min-height:170px}.ms-image-frame img,.ms-image-frame a{display:block;width:100%;height:100%}.ms-image-frame img{object-fit:cover;aspect-ratio:1/1}.ms-image-empty{display:flex;align-items:center;justify-content:center;height:100%;min-height:170px;color:#90a19d;font-size:12px;padding:14px;text-align:center}.ms-image-overlay{position:absolute;left:0;right:0;bottom:0;padding:12px 14px;color:#fff;background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.55))}.ms-image-caption{padding:8px 2px 2px;font-size:12px;color:#516662;line-height:1.5}.ms-size-lines{display:grid;gap:4px;margin-top:8px}.ms-size-line{display:grid;gap:2px}.ms-size-line-label{font-size:10px;color:#81958f}.ms-size-line b{font-size:11px;color:#435a52;line-height:1.45;word-break:break-word}`;
const myshopImageRowExportCss=`

.ms-section-content.ms-image-section{padding:18px 24px 30px!important}
.ms-image-section .ms-section-h:first-child{margin-top:5px}
.ms-image-layout{display:flex!important;flex-direction:column;gap:var(--ms-image-row-gap,26px);width:100%;min-width:0}
.ms-image-row-wrap{position:relative;min-width:0}
.ms-page .ms-image-reserved-slot{min-width:0;min-height:0;height:100%;border:1px dashed #c2d8d0;border-radius:0;background:#f7faf9;color:#749b8e;font-size:12px;display:flex;align-items:center;justify-content:center;padding:6px;cursor:pointer}
.ms-page .ms-image-reserved-slot.empty{background:#fff;border-color:transparent;pointer-events:none}
.ms-page.edit-mode .ms-image-reserved-slot:hover{background:#e8f7f1;border-color:#68ad93}
.ms-page.edit-mode .ms-image-reorder{position:absolute;top:6px;left:6px;z-index:20;display:flex;align-items:center;gap:3px;min-width:50px;height:26px;padding:4px 6px;background:#0b7770;color:#fff;border-radius:6px;cursor:grab;user-select:none;opacity:.94}.ms-page.edit-mode .ms-image-reorder small{font-size:9px;color:#fff;font-weight:700}.ms-page.edit-mode .ms-image-slot.ms-reorder-drop-target{outline:4px solid #ffb02e!important;outline-offset:-4px!important}.ms-page.edit-mode .ms-image-slot.ms-reorder-source{opacity:.6}
.ms-image-row{display:flex;width:100%;min-width:0;gap:0;align-items:stretch}
.ms-image-slot{position:relative;flex:1 1 0%;min-width:0!important;max-width:none!important;overflow:hidden;border:none!important;border-radius:0!important;background:#f2f4f5}
.ms-image-slot.active-item{outline:2px solid var(--accent);outline-offset:-2px}
.ms-image-frame{position:relative;width:100%;height:100%;min-height:0!important;overflow:hidden}
.ms-image-frame img,.ms-image-frame>a{display:block;width:100%;height:100%!important;min-height:0;aspect-ratio:auto!important;object-fit:cover}
.ms-image-frame>a img{width:100%;height:100%}
.ms-image-caption{position:absolute;bottom:0;left:0;right:0;max-width:100%;padding:4px 8px!important;background:#ffffffe0;font-size:11px;pointer-events:none}
.ms-image-overlay{bottom:24px;pointer-events:auto}
.ms-image-gap{flex:0 0 var(--ms-image-gap,6px);width:var(--ms-image-gap,6px)}
.ms-image-divider{flex:0 0 var(--ms-image-gap,6px);min-width:6px;cursor:col-resize;position:relative;background:#fff;display:flex;align-items:center;justify-content:center;touch-action:none;z-index:5}
.ms-image-divider:before{content:'';position:absolute;inset:0 -5px;z-index:1}
.ms-image-divider span{position:relative;z-index:2;display:block;font-size:18px;line-height:25px;padding:3px 0;background:#2c8c82;color:white;border-radius:10px;opacity:.0;pointer-events:none}
.ms-image-row:hover .ms-image-divider span,.ms-image-divider.dragging span{opacity:1}
.ms-image-divider.dragging{background:#c9e5dd}
.ms-image-empty{height:100%!important;min-height:120px;display:flex;align-items:center;justify-content:center;text-align:center;background:#f1f5f3;color:#657e77;padding:15px;font-size:13px;border:1px dashed #adc9c1}
.ms-image-drop-root{border:2px dashed #7ab6a8;border-radius:10px;background:#f1faf7;color:#267e6b;text-align:center;min-height:88px;padding:19px 12px;display:flex;flex-direction:column;justify-content:center;font-size:13px;font-weight:750;cursor:pointer}
.ms-image-drop-root small{font-size:10px;color:#74958b;margin-top:7px}
.ms-image-row-actions{display:flex;gap:5px;justify-content:flex-end;margin-top:5px}
.ms-image-row-actions button{border:1px solid #d8e7e1;background:#fff;color:#4c7c72;border-radius:6px;font-size:10px;padding:5px 7px;cursor:pointer}
.ms-image-row-actions button:disabled{opacity:.4;cursor:default}
.ms-image-prop-row{border-bottom:1px solid #e7efeb;padding:9px 0}
.ms-image-mini-items{display:flex;gap:4px;margin:6px 0}
.ms-image-mini-items button{border:1px solid #d4e2dc;border-radius:6px;width:51px;height:50px;overflow:hidden;background:#f6f8f7;cursor:pointer;padding:0}
.ms-image-mini-items button.active{border:2px solid #1b8a78}
.ms-image-mini-items img{width:100%;height:100%;object-fit:cover}





.ms-page .ms-section-content.ms-image-section{display:block!important;width:100%!important;max-width:100%!important;padding:18px 24px 30px!important;min-width:0!important}
.ms-page .ms-image-layout,.ms-page .ms-image-row-wrap,.ms-page .ms-image-row{width:100%!important;max-width:100%!important;min-width:0!important}
.ms-page .ms-image-row{box-sizing:border-box;overflow:hidden}
.ms-page .ms-image-slot{display:flex!important;flex-direction:column;min-width:0!important;max-width:none!important}
.ms-page .ms-image-frame{flex:1 1 0%;height:100%;min-height:0!important;overflow:hidden;position:relative}
.ms-page .ms-image-photo-link{position:absolute;inset:0;display:block;width:100%;height:100%}
.ms-page .ms-image-photo-layer{position:absolute;inset:0;overflow:hidden;display:block;width:100%;height:100%}
.ms-page .ms-image-photo-layer img{display:block!important;width:100%!important;height:100%!important;object-fit:var(--ms-photo-fit,contain)!important;transform:translate(var(--ms-photo-x,0%),var(--ms-photo-y,0%)) scale(var(--ms-photo-zoom,1))!important;transform-origin:center center;max-width:none;max-height:none;pointer-events:none}
.ms-page .ms-image-text-above{flex:0 0 auto;background:#fff;color:#304b48;padding:7px 9px;text-align:center;white-space:pre-wrap;font-weight:600;font-size:14px}
.ms-page .ms-image-caption{position:static!important;bottom:auto!important;left:auto!important;right:auto!important;flex:0 0 auto;background:#fff!important;padding:7px 8px!important;font-size:12px!important;color:#445c56!important}
.ms-page .ms-photo-resize{position:absolute;right:8px;bottom:8px;z-index:12;width:27px;height:27px;border-radius:7px;display:grid;place-items:center;background:#117e71;box-shadow:0 1px 5px #0003;color:#fff;font-weight:900;font-size:19px;cursor:nwse-resize;user-select:none;touch-action:none}
.ms-image-scale-tools{margin:12px 0;background:#f5faf8;padding:10px;border:1px solid #dbe9e3;border-radius:8px;display:grid;gap:9px}
.ms-image-scale-tools>strong{font-size:12px}
.ms-image-scale-tools label{font-size:10px;color:#55726b;display:grid;gap:4px;min-width:0}
.ms-scale-pair{display:flex;gap:7px;align-items:center;min-width:0}
.ms-scale-pair>label{flex:1;min-width:0}
.ms-scale-pair input[type=range]{flex:1;min-width:0}
.ms-scale-pair input[type=number]{flex:0 0 65px;max-width:65px}
`;
const myshopPresetExportCss=`.ms-points-showcase{position:relative;background:#fff;min-height:570px;padding:62px 65px 75px;overflow:hidden}.ms-points-photo{position:absolute;inset:0;opacity:.15}.ms-points-photo img{height:100%;width:100%;object-fit:cover}.ms-points-content{position:relative;z-index:1}.ms-points-content h2{text-align:center;font-size:36px;font-weight:900;color:#1a272b;line-height:1.35;margin:0 0 10px}.ms-points-content>p{text-align:center;font-size:14px;color:#546a71;white-space:pre-wrap;margin:0 0 29px}.ms-points-list{display:grid;gap:17px}.ms-point-item{border:3px solid var(--point-accent,#eb2b34);border-radius:999px;padding:23px 25px;background:#ffffffee;display:flex;gap:14px;align-items:center;min-height:78px}.ms-point-item strong{color:var(--point-accent,#eb2b34);font-size:20px;min-width:100px}.ms-point-item span{color:#1b3039;font-size:18px;font-weight:750;overflow-wrap:anywhere}.ms-review-disclaimer{font-size:11px;color:#ae7868;text-align:center;margin:0 0 19px}.ms-review-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.ms-review-card{background:#f7faf9;border:1px solid #e1ebeb;border-radius:12px;padding:18px;min-width:0}.ms-review-card strong{display:block;font-size:17px;color:#2a4346;margin-bottom:10px}.ms-review-card p{font-size:13px;line-height:1.75;white-space:pre-wrap;color:#647c7c}.ms-review-photo{height:140px;margin-bottom:12px}.ms-review-photo img{width:100%;height:100%;object-fit:cover;border-radius:8px}.ms-size-guide-photo{position:relative;width:min(100%,570px);height:345px;background:#f3f5f4;margin:20px auto 30px;overflow:hidden;display:grid;place-items:center;border:1px solid #e0e7e7}.ms-size-guide-photo img{height:100%;width:100%;object-fit:contain}.ms-size-guide-placeholder{color:#829597;font-size:13px;text-align:center;padding:18px}.ms-guide-line{position:absolute;color:#111;font-size:13px;font-weight:900;text-shadow:0 0 4px white;background:#ffffff99;padding:3px 5px}.ms-guide-width{bottom:15px;left:43%}.ms-guide-depth{bottom:60px;right:13%}.ms-guide-height{top:40%;right:10%}.ms-size-guide-notes{font-size:14px;text-align:center;white-space:pre-wrap;line-height:1.9;color:#455965;max-width:700px;margin:0 auto}.ms-page.ms-mobile .ms-points-showcase{padding:38px 18px 44px}.ms-page.ms-mobile .ms-points-content h2{font-size:25px}.ms-page.ms-mobile .ms-point-item{border-width:2px;border-radius:26px;padding:16px 12px;gap:6px}.ms-page.ms-mobile .ms-point-item strong{font-size:14px;min-width:70px}.ms-page.ms-mobile .ms-point-item span{font-size:13px}.ms-page.ms-mobile .ms-review-grid{grid-template-columns:1fr}.ms-page.ms-mobile .ms-size-guide-photo{height:225px}`;
const myshopEditorialExportCss=`
/* Editorial customer review layout included in self-contained HTML output */
.ms-reviews-floating{background:#f2f1ef;padding:45px 42px 62px!important}
.ms-review-headline{text-align:center}.ms-review-headline>span{font-size:10px;font-weight:800;letter-spacing:3px;color:#947e69}
.ms-review-headline .ms-section-h{font-size:34px;color:#343230;margin:6px auto 10px}
.ms-review-headline .ms-section-desc{font-size:14px;color:#827d77}
.ms-review-stories{display:grid;gap:24px;margin:24px auto 0;max-width:760px}
.ms-review-story{min-height:202px;position:relative;display:flex;align-items:center;justify-content:flex-end;padding:12px 7px 12px 138px;gap:0}
.ms-review-story.reverse{justify-content:flex-start;padding:12px 138px 12px 7px}
.ms-review-round-photo{position:absolute;left:0;top:50%;transform:translateY(-50%);width:158px;height:158px;border-radius:50%;border:5px solid #faf9f6;background:#e0ddd8;overflow:hidden;box-shadow:0 6px 20px #171a1b16;z-index:2;display:grid;place-items:center;color:#9a8b81;font-size:12px}
.ms-review-story.reverse .ms-review-round-photo{left:auto;right:0}
.ms-review-round-photo img{width:100%;height:100%;object-fit:cover}
.ms-review-floating-card{background:white;min-height:170px;width:100%;padding:19px 24px 16px;box-shadow:7px 8px 0 #a2a7b44d,0 3px 18px #272e3116;position:relative;max-width:565px;border-radius:4px}
.ms-review-floating-card .ms-review-stars{font-size:17px;letter-spacing:1px;color:#e6b54b;margin-bottom:8px}.ms-review-stars small{color:#b1a7a1;font-size:10px;letter-spacing:0}
.ms-review-floating-card strong{display:block;font-size:19px;line-height:1.4;color:#282d2b;margin:0 0 9px;font-weight:850}
.ms-review-floating-card p{font-size:13px;line-height:1.8;white-space:pre-wrap;color:#5b625f;margin:0 0 12px}
.ms-review-placeholder{font-size:10px;color:#ba8b7b;border-top:1px solid #eee8e2;padding-top:9px;display:block}
@media(max-width:600px){.ms-reviews-floating{padding:32px 20px 45px!important}.ms-review-story,.ms-review-story.reverse{padding:70px 4px 10px;justify-content:center}.ms-review-round-photo,.ms-review-story.reverse .ms-review-round-photo{left:50%;top:0;right:auto;transform:translateX(-50%);width:115px;height:115px}.ms-review-floating-card{padding:62px 16px 14px;min-height:170px}.ms-review-floating-card strong{font-size:15px}.ms-review-floating-card p{font-size:12px}}
`;
const myshopSizeGuideClippingCss=`.ms-page .ms-size-guide-photo{position:relative;width:min(100%,570px);height:345px;margin:20px auto 30px;display:block;overflow:hidden;background:#f3f5f4;touch-action:none}.ms-page .ms-size-guide-photo-layer{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab}.ms-page .ms-size-guide-photo-layer img{display:block;width:100%!important;height:100%!important;max-width:none;max-height:none;object-fit:var(--ms-guide-fit,contain)!important;transform:translate(var(--ms-guide-x,0%),var(--ms-guide-y,0%)) scale(var(--ms-guide-zoom,1))!important;transform-origin:center center;pointer-events:none;user-select:none}.ms-page .ms-size-guide-photo-layer.ms-guide-photo-dragging{cursor:grabbing}.ms-page .ms-size-guide-photo.ms-size-guide-selected{outline:2px solid #178c82;outline-offset:2px}.ms-page .ms-size-guide-resize{position:absolute;right:7px;bottom:7px;z-index:12;width:29px;height:29px;display:grid;place-items:center;border-radius:7px;background:#117e71;color:#fff;font-size:20px;font-weight:900;cursor:nwse-resize;touch-action:none;user-select:none;box-shadow:0 2px 7px #0003}.ms-page.ms-mobile .ms-size-guide-photo{height:225px}`;
const myshopTableLinkExportCss=`.ms-spec-linked-row{cursor:pointer}.ms-page .ms-spec tr.ms-spec-linked-row td{padding:0!important}.ms-page .ms-spec td a.ms-spec-row-anchor{display:flex;align-items:center;justify-content:center;width:100%;min-height:54px;padding:16px 10px;color:inherit!important;font-size:inherit!important;font-weight:inherit!important;text-decoration:none!important;line-height:inherit}.ms-page .ms-spec td a.ms-spec-row-anchor:hover{text-decoration:none!important}.ms-spec-linked-row:hover{background:#eef9f4}.ms-page.ms-mobile .ms-spec td a.ms-spec-row-anchor{min-height:36px;padding:9px 4px}`;
const myshopDf61Css=String.raw`
/* v61: simple notice card, editable component ordering and custom media stickers */
.ms-notice-content{padding-top:22px!important;padding-bottom:30px!important}
.ms-notice-design{background:var(--notice-bg,#f1f7f6);border-left:5px solid var(--notice-accent,#187b79);border-radius:12px;padding:23px 25px;display:flex;gap:16px;align-items:flex-start;min-height:125px}
.ms-notice-icon{font-size:31px;line-height:1.2}.ms-notice-copy{flex:1;min-width:0}.ms-notice-copy h2{margin:0 0 8px;color:var(--notice-accent,#187b79);font-size:22px;line-height:1.4}.ms-notice-copy p{margin:0;color:#476168;font-size:14px;line-height:1.8;white-space:pre-wrap;overflow-wrap:anywhere}
.ms-notice-preset-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:10px 0}
.ms-notice-preset{min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:12px;text-align:left;border:1px solid #dce8ed;background:#fff;border-radius:9px;cursor:pointer;color:#38546a}.ms-notice-preset>span{font-size:20px}.ms-notice-preset strong{font-size:12px}.ms-notice-preset small{font-size:10px;color:#90a1a8}.ms-notice-preset.selected{border:2px solid #148d83;background:#eef9f5}.ms-notice-choices>strong{font-size:12px}.ms-notice-color-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.ms-notice-color-row label{font-size:11px}.ms-notice-color-row input{height:39px}
.ms-add-reorder-controls{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:8px;background:#eff8f6;border:1px solid #b4dad1;border-radius:8px;margin-bottom:8px}.ms-add-reorder-controls.hidden{display:none!important}.ms-add-reorder-controls span{font-size:10px;color:#426a69;flex:1 1 100%}
.ms-add-tile{min-width:0!important;max-width:100%;white-space:normal;overflow:hidden;display:flex;align-items:center;text-align:left;gap:7px}.ms-add-tile .ms-tile-icon{flex:0 0 19px}.ms-tile-info{display:flex;flex-direction:column;min-width:0;flex:1}.ms-tile-info strong{font-size:11px;line-height:1.35;white-space:normal}.ms-tile-info small{font-size:9px;color:#7c9793;line-height:1.3;white-space:normal}.ms-tile-grip{font-size:17px;color:#177b70}.ms-add-jiggle .ms-add-tile{animation:msAddJiggle .21s ease-in-out infinite alternate;cursor:grab;border:1px dashed #298d88}.ms-add-jiggle .ms-add-tile:nth-child(even){animation-delay:-.13s}.ms-add-jiggle .ms-add-tile:active{cursor:grabbing;background:#ddf5ed}
@keyframes msAddJiggle{from{transform:rotate(-1.1deg)}to{transform:rotate(1.1deg)}}
.df-inline-sticker-images{display:inline-flex;vertical-align:middle;gap:4px;margin-left:6px;align-items:center}.df-inline-sticker-images img{width:42px!important;height:42px!important;object-fit:contain!important;max-height:none!important;max-width:none!important}.ms-symbol-controls{flex-wrap:wrap}.ms-symbol-controls [data-ms-stickers]{flex:1 1 100%;background:#e9f6fd;color:#235b83}
`;
const myshopDf62Css=`
/* v62: editable multiline copy + customer center / shipping illustrated presets */
.ms-page [data-ms-text]{white-space:pre-wrap;overflow-wrap:anywhere}
.ms-multiline-field{resize:vertical;min-height:44px;line-height:1.5;white-space:pre-wrap}
.ms-contact-section{text-align:center;padding:38px 65px 48px!important;background:#fff}
.ms-contact-section>h2{font-size:37px;color:#151515;margin:4px 0 40px;line-height:1.4;font-weight:800}
.ms-contact-section>h3{font-size:25px;color:#222;margin:0 0 18px;font-weight:650}
.ms-contact-card{background:#f6f7fb;border-radius:19px;min-height:168px;margin-bottom:40px;padding:30px 35px;display:flex;align-items:center;justify-content:space-between;gap:18px;text-align:left}
.ms-contact-card>div{min-width:0;flex:1}.ms-contact-card strong{display:block;color:#4d88e3;font-size:28px;line-height:1.4;overflow-wrap:anywhere}.ms-contact-card p{font-size:15px;line-height:1.7;color:#74777e;margin:5px 0 0}.ms-contact-art{font-size:69px;color:#4d88e3;font-weight:300;line-height:1;flex-shrink:0}
.ms-ship-design{margin:0!important;padding:28px 45px!important;min-height:340px;display:flex;align-items:center;justify-content:space-between;gap:10px;background:var(--notice-bg,#e9f8f3);position:relative;overflow:hidden}
.ms-ship-left{position:relative;z-index:2;min-width:0;flex:1}.ms-ship-pill{border-radius:24px;background:var(--notice-accent,#159b89);color:#fff;display:inline-block;padding:10px 17px;font-size:17px;font-weight:800;margin-bottom:16px}
.ms-ship-design h2{font-size:48px;line-height:1.17;color:#142f2d;font-weight:900;letter-spacing:-1.4px;margin:0 0 15px;white-space:pre-wrap}.ms-ship-design p{font-size:13px;line-height:1.6;margin:0;color:#456560;max-width:520px;white-space:pre-wrap}
.ms-ship-art{position:relative;flex:0 0 220px;height:200px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#b4e5d7,#d6f7e9);border-radius:36% 52% 28% 42%}
.ms-ship-truck{font-size:114px;position:relative;z-index:1;filter:drop-shadow(2px 6px 0 #00000016)}.ms-ship-cloud{position:absolute;right:8px;top:0;color:#fff;font-size:38px}.ms-ship-clock{position:absolute;right:0;top:17px;z-index:2;border:3px solid var(--notice-accent);width:53px;height:53px;display:grid;place-items:center;color:var(--notice-accent);border-radius:50%;background:white;font-size:45px}.ms-ship-box{position:absolute;bottom:6px;left:9px;color:#b49065;font-size:28px}
.ms-ship-orange{--notice-accent:#c86831;background:#f1ca94}.ms-ship-orange .ms-ship-art{background:linear-gradient(145deg,#ffdca7,#f7b55f)}.ms-ship-orange h2{color:#96390d}.ms-ship-orange p{color:#71401e}
@media(max-width:520px){.ms-contact-section{padding:25px 20px!important}.ms-contact-card{padding:19px;min-height:130px}.ms-contact-card strong{font-size:19px}.ms-contact-art{font-size:44px}.ms-ship-design{padding:23px!important;min-height:290px;gap:4px}.ms-ship-pill{font-size:12px}.ms-ship-design h2{font-size:29px}.ms-ship-art{flex:0 0 105px;height:150px}.ms-ship-truck{font-size:54px}.ms-ship-clock{width:28px;height:28px;font-size:24px}}
`;
const myshopBlockBackgroundCss='.ms-section[data-ms-block-bg="1"]>.ms-hero,.ms-section[data-ms-block-bg="1"]>.ms-section-content:not(.ms-ship-scene){background:var(--ms-block-bg)!important;}';
function exportCss(){return myshopBlockBackgroundCss+'\n'+myshopDf62Css+'\n'+myshopDf61Css+'\n'+inlineGuideCss+'\n'+myshopVideoExportCss+'\n'+myshopExtraExportCss+'\n'+myshopImageRowExportCss+'\n'+myshopPresetExportCss+'\n'+myshopEditorialExportCss+'\n'+myshopSizeGuideClippingCss+'\n'+myshopTableLinkExportCss;}
function exportHtml(){const shop=getShop();if(!shop)return;const css=exportCss();const content=pageMarkup(true).replace('class="ms-page ','class="ms-page ');
 const html=`<!DOCTYPE html><html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(shop.shopName)} | 샵 꾸미기 예시</title><style>html,body{margin:0;padding:0;background:#eaf0f0}body{font-family:'Noto Sans KR','Malgun Gothic',sans-serif}.ms-page{margin:35px auto;width:860px;max-width:100%}.ms-section{border:0!important;cursor:auto!important}.ms-section-flag{display:none!important}@media(max-width:600px){.ms-page .ms-hero{padding:30px;display:block}.ms-hero-text,.ms-hero-photo{width:100%}.ms-page .ms-card-grid{grid-template-columns:repeat(2,1fr)}.ms-page .ms-section-content{padding:25px 18px}.ms-page .ms-features-grid{grid-template-columns:1fr}.ms-page .ms-photo-grid{grid-template-columns:1fr}}</style><style>${css}</style></head><body>${content}</body></html>`;
 downloadBlob(new Blob([html],{type:'text/html;charset=utf-8'}),`${safeFilename(shop.shopName)}_MY샵_가이드.html`);toast('상품 링크가 작동하는 HTML 파일을 저장했습니다.','success')}
function rounded(ctx,x,y,w,h,r,color){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=color;ctx.fill()}
function textWrap(ctx,value,x,y,maxWidth,lineH,maxLines=20){
 lineH=ctx.dfLineHeight?lineH*ctx.dfLineHeight/1.4:lineH;
 const str=String(value||'');let used=0;
 for(const paragraph of str.split('\n')){
  const words=paragraph.split(/\s+/);let line='';let firstLine=true;
  const paint=(txt,wrapped)=>{
   if(ctx.dfAlign==='justify'&&wrapped){const blanks=[...txt].filter(ch=>ch===' ').length;const extra=blanks?(maxWidth-ctx.measureText(txt).width)/blanks:0;
    if(blanks&&extra>0){ctx.save();ctx.textAlign='left';let xx=x;for(const ch of [...txt]){ctx.fillText(ch,xx,y);xx+=ctx.measureText(ch).width+(ch===' '?extra:0)}ctx.restore();firstLine=false;return;}}
   const xx=firstLine&&(ctx.dfAlign==='left'||ctx.textAlign==='left'||ctx.dfAlign==='justify')?x+(ctx.dfTextIndent||0):x;ctx.fillText(txt,xx,y);firstLine=false;
  };
  for(const word of words){const next=line?line+' '+word:word;
   if(ctx.measureText(next).width>maxWidth&&line){paint(line,true);y+=lineH;used++;line=word;if(used>=maxLines)return y;}else line=next;}
  paint(line,false);y+=lineH;used++;if(used>=maxLines)return y;
 }return y;
}
function imageFitZoom(ctx,img,x,y,w,h,item){
 const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;if(!iw||!ih)return;
 const cover=item.fit==='cover',fit=(cover?Math.max:Math.min)(w/iw,h/ih),zoom=Math.max(.25,Math.min(4,Number(item.zoom||100)/100));
 const width=iw*fit*zoom,height=ih*fit*zoom;
 const dx=(Number(item.panX)||0)/100*w,dy=(Number(item.panY)||0)/100*h;
 ctx.drawImage(img,x+(w-width)/2+dx,y+(h-height)/2+dy,width,height);
}
function imageCover(ctx,img,x,y,w,h){if(!img)return;const srcW=img.naturalWidth||img.width,srcH=img.naturalHeight||img.height;if(!srcW||!srcH)return;const sc=Math.max(w/srcW,h/srcH);ctx.drawImage(img,x+(w-srcW*sc)/2,y+(h-srcH*sc)/2,srcW*sc,srcH*sc)}
async function loadOne(src){return new Promise(res=>{if(!src)return res(null);const img=new Image();img.onload=()=>res(img);img.onerror=()=>res(null);img.src=src})}
function sectionHeight(s){const n=(s.items||[]).length;switch(s.type){case 'hero':return 440;case 'features':return 355;case 'products':case 'category':case 'gallery':return 220+Math.max(1,Math.ceil(n/clampColumns(s.columns)))*258;case 'imageLayout':{const rows=imageLayoutRows(s);const rowGap=Math.max(0,Math.min(140,Number(s.rowGap)||0));return (s.title||s.desc?180:50)+rows.reduce((sum,row)=>sum+imageRowHeight(s,row),0)+Math.max(0,rows.length-1)*rowGap;}case 'table':if(['photoBelow','photoSide'].includes(s.layout)){const side=s.layout==='photoSide',cols=clampColumns(s.columns,side?2:4);return 225+Math.max(1,Math.ceil(n/cols))*(side?220:278);}return 260+Math.max(1,n)*63;case 'text':return s.noticeStyle==='contact'?630:['shippingFast','shippingWarm','shippingSceneGreen','shippingScenePeach'].includes(s.noticeStyle)?350:Math.max(205,150+Math.max(0,String(s.desc||'').split('\n').length-2)*24);case 'video':return 690;case 'points':return Math.max(625,255+Math.max(3,n)*116);case 'reviews':return s.displayStyle==='floating'?205+Math.max(1,n)*225:240+Math.ceil(Math.max(1,n)/2)*260;case 'sizeGuide':return 760;case 'cta':return 240;default:return 330}}

function msDrawRichCanvas(ctx,owner,field,value,x,y,maxWidth,lineHeight,maxLines=20){
 const rich=owner?.textRich?.[field];
 if(!rich||typeof parseRichRuns!=='function')return textWrap(ctx,value,x,y,maxWidth,lineHeight,maxLines);
 // Ignore stale inline formatting if the seller rewrote the wording in properties.
 if(!msRichPlainMatches(rich,value))return textWrap(ctx,value,x,y,maxWidth,lineHeight,maxLines);
 const f=String(ctx.font).match(/(\d+(?:\.\d+)?)px\s+(.+)$/),baseSize=f?Number(f[1]):16;
 const baseFamily=f?f[2]:'sans-serif';
 const baseWeight=/bold|700|800|900/i.test(ctx.font)?700:400;
 const st=msStyle(owner,field);
 const parsed=parseRichRuns({richHtml:rich,content:String(value||''),fontSize:Number(st.size)||baseSize,fontFamily:st.family||baseFamily,fontWeight:Number(st.weight)||baseWeight,textColor:st.color||ctx.fillStyle,underline:!!st.underline});
 if(!parsed.length)return textWrap(ctx,value,x,y,maxWidth,lineHeight,maxLines);
 const lines=[];let current=[],width=0,first=true;
 const push=()=>{lines.push({runs:current,width});current=[];width=0;first=false};
 ctx.save();if('letterSpacing' in ctx)ctx.letterSpacing='0px';
 for(const run of parsed){
  const size=Math.max(8,Math.min(160,Number(run.size)||baseSize)),weight=Number(run.weight)||baseWeight;
  const font=`${weight} ${size}px ${String(run.family||baseFamily).replace(/[;<>]/g,'')}`;
  ctx.font=font;
  for(const ch of String(run.text||'')){
   if(ch==='\r')continue;
   if(ch==='\n'){push();if(lines.length>=maxLines)break;continue}
   const advance=ctx.measureText(ch).width+Math.max(-5,Math.min(20,Number(run.letterSpacing)||0));
   if(width+advance>maxWidth&&current.length){push();if(lines.length>=maxLines)break}
   current.push({ch,size,font,advance,color:run.color||st.color||ctx.fillStyle,underline:run.underline});width+=advance;
  }
  if(lines.length>=maxLines)break;
 }
 if((current.length||!lines.length)&&lines.length<maxLines)push();
 const align=st.align||ctx.dfAlign||ctx.textAlign||'left';let yy=y;
 for(const line of lines){
  let xx=align==='center'?x-line.width/2:align==='right'?x-line.width:x;
  for(const char of line.runs){ctx.font=char.font;ctx.textAlign='left';ctx.fillStyle=char.color;ctx.fillText(char.ch,xx,yy);
   if(char.underline){ctx.beginPath();ctx.strokeStyle=char.color;ctx.lineWidth=Math.max(1,char.size*.045);ctx.moveTo(xx,yy+3);ctx.lineTo(xx+char.advance,yy+3);ctx.stroke()}
   xx+=char.advance;
  }
  yy+=lineHeight;
 }
 ctx.restore();return yy;
}
function msCanvasTypography(ctx,owner,field){
 const t=msStyle(owner,field);
 const match=String(ctx.font).match(/^(.*?)\s*(\d+(?:\.\d+)?)px\s+(.+)$/);
 if(match&&(t.family||t.size||t.weight)){
  const family=t.family?String(t.family).replace(/^pcfont:/,'').replace(/[;<>"'\\]/g,''):(match[3]);
  const weight=Number(t.weight)||(/bold/i.test(match[1])?700:(Number(match[1])||400));
  const size=Math.max(8,Math.min(160,Number(t.size)||Number(match[2])));
  ctx.font=`${weight} ${size}px ${family.includes(' ')&&!family.includes('"')?`"${family}"`:family}`;
 }
 if(/^#[0-9a-f]{6}$/i.test(t.color||''))ctx.fillStyle=t.color;
 if(typeof ctx.letterSpacing!=='undefined')ctx.letterSpacing=Number.isFinite(Number(t.letterSpacing))&&t.letterSpacing!==undefined?Math.max(-5,Math.min(20,Number(t.letterSpacing)))+'px':'0px';
 ctx.dfLineHeight=Number(t.lineHeight)>0?Math.max(.8,Math.min(3,Number(t.lineHeight))):null;
 ctx.dfTextIndent=Math.max(0,Math.min(160,Number(t.textIndent)||0));
 ctx.dfAlign=['left','center','right','justify'].includes(t.align)?t.align:null;
 if(['left','center','right'].includes(t.align))ctx.textAlign=t.align;
 else if(t.align==='justify')ctx.textAlign='left';
}
function msCanvasAnchor(owner,field,defaultX,leftX,rightX){
 const align=msStyle(owner,field).align;
 return align==='left'||align==='justify'?leftX:align==='right'?rightX:defaultX;
}
function sectionTitleCanvas(ctx,s,y,dark,accent){ctx.textAlign='center';ctx.fillStyle=dark;ctx.font='bold 32px "Malgun Gothic", sans-serif';msCanvasTypography(ctx,s,'title');if(s.textRich?.title)msDrawRichCanvas(ctx,s,'title',s.title,msCanvasAnchor(s,'title',430,50,810),y+63,760,37,2);else ctx.fillText(s.title,msCanvasAnchor(s,'title',430,50,810),y+63);rounded(ctx,409,y+81,42,4,2,accent);ctx.font='14px "Malgun Gothic", sans-serif';ctx.fillStyle='#869996';ctx.textAlign='center';msCanvasTypography(ctx,s,'desc');if(s.type!=='text')msDrawRichCanvas(ctx,s,'desc',s.desc||'',msCanvasAnchor(s,'desc',430,50,810),y+116,740,25,2)}
async function exportJpg(){const shop=getShop();if(!shop)return;const loader=busy('MY샵 가이드 JPG 생성 중','섹션과 상품 사진을 고화질로 합치는 중입니다.');
 try{const W=860,H=shop.sections.reduce((sum,s)=>sum+sectionHeight(s),0)+66;if(H>16000)throw new Error('전체 페이지 높이가 16,000px을 초과합니다. 섹션을 나누어 주세요.');const canvas=makeCanvas(W,H),ctx=canvas.getContext('2d');const t=theme();ctx.fillStyle=t.page||'#ffffff';ctx.fillRect(0,0,W,H);let y=0;
 const imgCache=new Map();async function getImg(src){if(!imgCache.has(src))imgCache.set(src,await loadOne(src));return imgCache.get(src)}
 for(const s of shop.sections){const h=sectionHeight(s);ctx.save();ctx.dfAlign=null;ctx.fillStyle=s.blockFillColor||'#fff';ctx.fillRect(0,y,W,h);
 if(s.type==='hero'){ctx.fillStyle=s.blockFillColor||t.light;ctx.fillRect(0,y,W,h);ctx.textAlign='left';ctx.fillStyle=t.accent;ctx.font='bold 15px Arial';msCanvasTypography(ctx,s,'kicker');ctx.fillText(s.kicker||'PACKAGING COLLECTION',msCanvasAnchor(s,'kicker',54,54,450),y+112);ctx.fillStyle=t.dark;ctx.font='bold 44px "Malgun Gothic",sans-serif';msCanvasTypography(ctx,s,'title');msDrawRichCanvas(ctx,s,'title',s.title,msCanvasAnchor(s,'title',52,52,450),y+165,400,56,3);ctx.font='16px "Malgun Gothic",sans-serif';ctx.fillStyle='#69817c';ctx.textAlign='left';msCanvasTypography(ctx,s,'desc');msDrawRichCanvas(ctx,s,'desc',s.desc,msCanvasAnchor(s,'desc',54,54,450),y+298,390,28,3);rounded(ctx,485,y+65,330,330,22,'#e7ddcf');const img=await getImg(s.img||art.kraft);if(img){ctx.save();ctx.beginPath();ctx.roundRect(485,y+65,330,330,22);ctx.clip();imageCover(ctx,img,485,y+65,330,330);ctx.restore()}}
 else if(s.type==='cta'){ctx.fillStyle=s.blockFillColor||t.light;ctx.fillRect(0,y,W,h);ctx.textAlign='center';ctx.font='bold 32px "Malgun Gothic",sans-serif';ctx.fillStyle=t.dark;msCanvasTypography(ctx,s,'title');ctx.fillText(s.title,msCanvasAnchor(s,'title',430,50,810),y+67);ctx.font='14px "Malgun Gothic",sans-serif';ctx.fillStyle='#708880';ctx.textAlign='center';msCanvasTypography(ctx,s,'desc');msDrawRichCanvas(ctx,s,'desc',s.desc,msCanvasAnchor(s,'desc',430,70,790),y+105,710,25,2);rounded(ctx,313,y+149,234,49,8,t.accent);ctx.fillStyle='#fff';ctx.font='bold 15px "Malgun Gothic",sans-serif';msCanvasTypography(ctx,s,'button');ctx.fillText((s.button||'상품 자세히 보기')+' ↗',msCanvasAnchor(s,'button',430,320,540),y+180)}
 else{if(s.type!=='text'&&(s.type!=='imageLayout'||s.title||s.desc))sectionTitleCanvas(ctx,s,y,t.dark,t.accent);const contentY=s.type==='text'?y+27:(s.type==='imageLayout'&&!(s.title||s.desc)?y+20:y+174);
 if(s.type==='points'){
  const accent=/^#[0-9a-f]{6}$/i.test(s.accent||'')?s.accent:'#e52529';ctx.fillStyle=s.blockFillColor||'#fff';ctx.fillRect(0,y,W,h);const img=await getImg(s.img||art.white);if(img){ctx.save();ctx.globalAlpha=.23;imageCover(ctx,img,0,y,W,h);ctx.restore()}
  ctx.textAlign='center';ctx.fillStyle=t.dark;ctx.font='bold 35px "Malgun Gothic",sans-serif';msCanvasTypography(ctx,s,'title');ctx.fillText(s.title,430,y+95);ctx.fillStyle='#596b68';ctx.font='15px "Malgun Gothic",sans-serif';textWrap(ctx,s.desc,430,y+143,750,25,2);
  for(let i=0;i<(s.items||[]).length;i++){const it=s.items[i],top=y+188+i*116;if(top>y+h-94)break;rounded(ctx,70,top,720,95,44,'#ffffff');ctx.strokeStyle=accent;ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(70,top,720,95,44);ctx.stroke();ctx.textAlign='left';ctx.fillStyle=accent;ctx.font='bold 22px "Malgun Gothic",sans-serif';msCanvasTypography(ctx,it,'name');ctx.fillText(it.name||'Point',92,top+57);ctx.fillStyle='#253b39';ctx.font='18px "Malgun Gothic",sans-serif';msCanvasTypography(ctx,it,'detail');msDrawRichCanvas(ctx,it,'detail',it.detail||'',260,top+54,505,22,2)}
 }
 else if(s.type==='reviews'){
  if(s.displayStyle==='floating'){
   ctx.fillStyle=s.blockFillColor||'#f4f3f2';ctx.fillRect(0,y,W,h);
   ctx.textAlign='center';ctx.fillStyle='#8d705b';ctx.font='bold 13px Arial';ctx.fillText('REVIEW LAYOUT',430,y+34);
   ctx.fillStyle=t.dark;ctx.font='bold 29px "Malgun Gothic",sans-serif';msCanvasTypography(ctx,s,'title');ctx.fillText(s.title,430,y+76);
   ctx.font='12px "Malgun Gothic",sans-serif';ctx.fillStyle='#8b827b';textWrap(ctx,s.desc||'',430,y+107,720,20,2);
   ctx.fillStyle='#a47b58';ctx.font='11px "Malgun Gothic",sans-serif';ctx.fillText('디자인 예시 · 실제 후기 및 사진으로 교체 필요',430,y+152);
   for(const [i,it] of (s.items||[]).entries()){
    const top=y+176+i*225,reverse=i%2===1;
    const cardX=reverse?60:280,roundX=reverse?594:152;
    rounded(ctx,cardX+7,top+9,520,173,9,'#d5d4d3');rounded(ctx,cardX,top,520,173,9,'#fff');
    const im=await getImg(safeImgSrc(it.img)||'');const r=78;
    ctx.save();ctx.beginPath();ctx.arc(roundX+70,top+83,r,0,Math.PI*2);ctx.clip();if(im)imageCover(ctx,im,roundX+70-r,top+83-r,r*2,r*2);else{ctx.fillStyle='#e2ddd6';ctx.fillRect(roundX+70-r,top+83-r,r*2,r*2)}ctx.restore();
    const tx=cardX+22;ctx.textAlign='left';ctx.fillStyle='#d3a13c';ctx.font='15px Arial';ctx.fillText((Number(it.rating)>0?'★'.repeat(Math.min(5,Number(it.rating))):'☆☆☆☆☆')+(it.author?'  · '+String(it.author).slice(0,24):''),tx,top+29);
    ctx.fillStyle='#33403c';ctx.font='bold 18px "Malgun Gothic",sans-serif';msCanvasTypography(ctx,it,'name');textWrap(ctx,it.name||'후기 제목 입력',tx,top+61,470,24,2);
    ctx.fillStyle='#64716d';ctx.font='13px "Malgun Gothic",sans-serif';msCanvasTypography(ctx,it,'detail');textWrap(ctx,it.detail||'실제 후기 내용을 입력하세요',tx,top+94,475,22,3);
    ctx.fillStyle='#a88b7e';ctx.font='10px "Malgun Gothic",sans-serif';ctx.fillText('구매 후기로 교체 필요',tx,top+156);
   }
  }else{
   ctx.fillStyle=s.blockFillColor||'#fff';ctx.fillRect(0,y,W,h);sectionTitleCanvas(ctx,s,y,t.dark,t.accent);ctx.textAlign='center';ctx.fillStyle='#bd826c';ctx.font='12px "Malgun Gothic"';ctx.fillText('예시 후기 양식 · 실제 구매 후기 확인 후 게시',430,y+153);
   const items=s.items||[];for(let i=0;i<items.length;i++){const it=items[i],col=i%2,row=Math.floor(i/2),x=48+col*390,yy=y+181+row*260;rounded(ctx,x,yy,374,245,12,'#f7f9f7');const im=safeImgSrc(it.img)?await getImg(it.img):null;if(im)imageCover(ctx,im,x+12,yy+10,350,116);ctx.textAlign='left';ctx.fillStyle=t.dark;ctx.font='bold 18px "Malgun Gothic"';msCanvasTypography(ctx,it,'name');ctx.fillText(it.name||'',x+16,yy+(im?152:74));ctx.font='14px "Malgun Gothic"';ctx.fillStyle='#607674';msCanvasTypography(ctx,it,'detail');textWrap(ctx,it.detail||'',x+16,yy+(im?186:116),338,23,4)}
  }
 }
 else if(s.type==='sizeGuide'){
  ctx.fillStyle=s.blockFillColor||'#fff';ctx.fillRect(0,y,W,h);sectionTitleCanvas(ctx,s,y,t.dark,t.accent);
  const x=145,yy=y+190,pw=570,ph=345;
  rounded(ctx,x,yy,pw,ph,0,'#f5f7f6');
  const img=safeImgSrc(s.img)?await getImg(s.img):null;
  if(img){ctx.save();ctx.beginPath();ctx.rect(x,yy,pw,ph);ctx.clip();imageFitZoom(ctx,img,x,yy,pw,ph,{fit:s.photoFit||'contain',zoom:s.photoZoom||100,panX:s.photoPanX||0,panY:s.photoPanY||0});ctx.restore()}
  else{ctx.textAlign='center';ctx.fillStyle='#869a95';ctx.font='bold 17px "Malgun Gothic"';ctx.fillText('＋ 사이즈 측정 사진 첨부',430,yy+ph/2)}
  if(s.notes){ctx.textAlign='center';ctx.fillStyle='#556960';ctx.font='15px "Malgun Gothic"';textWrap(ctx,s.notes||'',430,y+593,760,28,5)}
 }
 else if(s.type==='table'){
  if(['photoBelow','photoSide'].includes(s.layout)){
   const side=s.layout==='photoSide',cols=clampColumns(s.columns,side?2:4),gap=12,cell=(760-(cols-1)*gap)/cols,rowHeight=side?206:252;
   for(let i=0;i<s.items.length;i++){
    const it=s.items[i],col=i%cols,row=Math.floor(i/cols),x=50+col*(cell+gap),yy=contentY+row*rowHeight;
    rounded(ctx,x,yy,cell,rowHeight-13,8,'#f7f9f8');
    if(side){const pic=Math.min(135,cell*.39);rounded(ctx,x+5,yy+8,pic,147,6,'#e9edec');const img=it.img?await getImg(it.img):null;if(img)imageCover(ctx,img,x+5,yy+8,pic,147);else{ctx.fillStyle='#99a8aa';ctx.font='11px "Malgun Gothic"';ctx.textAlign='center';ctx.fillText('사진 첨부',x+pic/2+5,yy+87)}const tx=x+pic+13,tw=cell-pic-20;ctx.textAlign='left';ctx.fillStyle=t.dark;ctx.font='bold 13px "Malgun Gothic"';msCanvasTypography(ctx,it,'name');textWrap(ctx,it.name,msCanvasAnchor(it,'name',tx,tx,tx+tw),yy+27,tw,19,2);ctx.font='11px "Malgun Gothic"';ctx.fillStyle='#66807a';ctx.textAlign='left';msCanvasTypography(ctx,it,'size');textWrap(ctx,it.size,msCanvasAnchor(it,'size',tx,tx,tx+tw),yy+81,tw,17,3);textWrap(ctx,[it.color,it.material].filter(Boolean).join(' · '),tx,yy+143,tw,15,2)}
    else{const picH=137;rounded(ctx,x+5,yy+5,cell-10,picH,6,'#e9edec');const img=it.img?await getImg(it.img):null;if(img)imageCover(ctx,img,x+5,yy+5,cell-10,picH);else{ctx.fillStyle='#99a8aa';ctx.font='11px "Malgun Gothic"';ctx.textAlign='center';ctx.fillText('＋ 사진 첨부',x+cell/2,yy+77)}ctx.textAlign='center';ctx.fillStyle=t.dark;ctx.font='bold 12px "Malgun Gothic"';msCanvasTypography(ctx,it,'name');textWrap(ctx,it.name,msCanvasAnchor(it,'name',x+cell/2,x+6,x+cell-6),yy+159,cell-12,18,2);ctx.font='11px "Malgun Gothic"';ctx.fillStyle='#5d7772';ctx.textAlign='center';msCanvasTypography(ctx,it,'size');textWrap(ctx,it.size,msCanvasAnchor(it,'size',x+cell/2,x+6,x+cell-6),yy+196,cell-12,16,2);ctx.fillStyle='#87968e';ctx.font='10px "Malgun Gothic"';ctx.textAlign='center';msCanvasTypography(ctx,it,'color');textWrap(ctx,[it.color,it.material].filter(Boolean).join(' · '),msCanvasAnchor(it,'color',x+cell/2,x+5,x+cell-5),yy+227,cell-10,14,1)}
   }
  }else{
   const rowH=62,left=40,fields=visibleTableFields(s),cellW=780/Math.max(1,fields.length);
   ctx.fillStyle=t.light;ctx.fillRect(left,contentY,780,53);
   fields.forEach((field,i)=>{
    const x=left+i*cellW;
    ctx.save();ctx.beginPath();ctx.rect(x+2,contentY+1,cellW-4,51);ctx.clip();
    ctx.fillStyle=t.dark;ctx.textAlign='center';ctx.font='bold 13px "Malgun Gothic",sans-serif';
    msCanvasTypography(ctx,s,'tableHeader');
    textWrap(ctx,field.label,msCanvasAnchor(s,'tableHeader',x+cellW/2,x+8,x+cellW-8),contentY+23,cellW-13,17,2);ctx.restore();
   });
   for(const [i,it] of s.items.entries()){
    const yy=contentY+53+i*rowH;
    ctx.fillStyle=i%2?'#fafaf8':'#fff';ctx.fillRect(left,yy,780,rowH);
    ctx.fillStyle='#e5ebe7';ctx.fillRect(left,yy+rowH-1,780,1);
    fields.forEach((field,j)=>{
     const x=left+j*cellW;
     ctx.save();ctx.beginPath();ctx.rect(x+2,yy+1,cellW-4,rowH-3);ctx.clip();
     ctx.fillStyle='#50645e';ctx.textAlign='center';ctx.font='13px "Malgun Gothic",sans-serif';
     msCanvasTypography(ctx,it,field.key);
     textWrap(ctx,String(tableValue(it,field.key)),msCanvasAnchor(it,field.key,x+cellW/2,x+8,x+cellW-8),yy+26,cellW-15,19,2);
     ctx.restore();
    });
   }
  }
 }
 else if(s.type==='imageLayout'){
  ensureImageLayout(s);const rows=imageLayoutRows(s),gap=Math.max(0,Math.min(24,Number(s.gap)||6)),rowGap=Math.max(0,Math.min(140,Number(s.rowGap)||0));let yy=contentY;
  for(const row of rows){
   const rowHeight=imageRowHeight(s,row),fixed=false,spec=imageSlotSpec(s),widths=imageWidths(row),usableWidth=808-gap*Math.max(0,row.items.length-1);let x=26;
   for(let j=0;j<row.items.length;j++){
    const it=row.items[j],wCell=fixed?usableWidth*(widths[j]||widths[0]||100)/100:(j===row.items.length-1?834-x:usableWidth*widths[j]/100);
    const img=await getImg(safeImgSrc(it.img)||'');ctx.fillStyle='#f4f7f6';ctx.fillRect(x,yy,wCell,rowHeight);const topTextH=it.aboveText?29:0,bottomTextH=String(it.caption||'').trim()?25:0;const photoY=yy+topTextH,photoH=rowHeight-topTextH-bottomTextH;
    if(img){ctx.save();ctx.beginPath();ctx.rect(x,photoY,wCell,photoH);ctx.clip();imageFitZoom(ctx,img,x,photoY,wCell,photoH,it);ctx.restore();}
    if(it.aboveText){ctx.fillStyle='rgba(255,255,255,.9)';ctx.fillRect(x,yy,wCell,29);ctx.textAlign='center';ctx.fillStyle='#304d4d';ctx.font='bold 15px "Malgun Gothic",sans-serif';msCanvasTypography(ctx,s,'aboveText');msDrawRichCanvas(ctx,it,'aboveText',it.aboveText,x+wCell/2,yy+21,wCell-12,17,1)}
    if(it.overlay){ctx.fillStyle='rgba(0,0,0,.52)';ctx.fillRect(x,yy+rowHeight-52,wCell,52);ctx.textAlign='left';ctx.fillStyle='#fff';ctx.font='bold 18px "Malgun Gothic",sans-serif';msCanvasTypography(ctx,s,'overlay');msDrawRichCanvas(ctx,it,'overlay',it.overlay,x+12,yy+rowHeight-23,wCell-24,19,2)}
    if(String(it.caption||'').trim()){ctx.fillStyle='rgba(255,255,255,.88)';ctx.fillRect(x,yy+rowHeight-25,wCell,25);ctx.textAlign='left';ctx.fillStyle='#4c5b56';ctx.font='11px "Malgun Gothic",sans-serif';msCanvasTypography(ctx,s,'caption');msDrawRichCanvas(ctx,it,'caption',it.caption,x+8,yy+rowHeight-8,wCell-16,14,1)}
    x+=wCell+gap;
   }
   yy+=rowHeight+rowGap;
  }
 }
 else if(s.type==='video'){
  const info=videoInfo(s.videoUrl),ratio=['16:9','9:16','1:1'].includes(s.videoRatio)?s.videoRatio:'16:9';
  const rw=710,rh=ratio==='9:16'?450:ratio==='1:1'?425:400,rx=(860-rw)/2,ry=contentY;
  rounded(ctx,rx,ry,rw,rh,14,'#1c2830');
  const poster=s.videoFileData&&s.videoPoster?await getImg(s.videoPoster):null;
  if(poster){ctx.save();ctx.beginPath();ctx.roundRect(rx,ry,rw,rh,14);ctx.clip();imageCover(ctx,poster,rx,ry,rw,rh);ctx.restore();ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(rx,ry,rw,rh)}
  ctx.textAlign='center';ctx.fillStyle='#fff';ctx.font='bold 66px Arial';ctx.fillText('▶',430,ry+rh/2+24);
  ctx.font='bold 17px "Malgun Gothic",sans-serif';ctx.fillText(s.videoFileData?'업로드한 상품 소개 영상':info.provider?`${info.provider} 동영상`:'동영상 링크',430,ry+rh-58);
  ctx.font='12px "Malgun Gothic",sans-serif';ctx.fillStyle='#bbd0dd';textWrap(ctx,(s.videoFilename||info.link||'동영상 링크 또는 파일을 등록하세요').slice(0,85),430,ry+rh-31,660,19,2);
 }
 else if(s.type==='text'&&s.noticeStyle==='contact'){
  ctx.textAlign='center';ctx.fillStyle='#131313';ctx.font='bold 38px "Malgun Gothic"';textWrap(ctx,s.title||'고객센터',430,y+57,650,42,2);
  for(const [i,[label,value,detail1,detail2,icon]] of [['상담전화',s.contactPhone||'전화번호 입력',s.contactHours||'',s.contactBreak||'','☎'],['이메일',s.contactEmail||'이메일 입력','','','✉']].entries()){
   const yTop=y+90+i*260;ctx.fillStyle='#252525';ctx.font='bold 25px "Malgun Gothic"';ctx.textAlign='center';ctx.fillText(label,430,yTop+24);
   rounded(ctx,92,yTop+43,676,160,16,'#f6f7fb');ctx.fillStyle='#4c88e6';ctx.font='bold 25px "Malgun Gothic"';ctx.textAlign='left';msDrawRichCanvas(ctx,s,i===0?'contactPhone':'contactEmail',value,132,yTop+111,490,31,2);ctx.font='16px "Malgun Gothic"';ctx.fillStyle='#6c6e76';const extraLines=Math.max(0,Math.min(2,String(value||'').split('\n').length-1));textWrap(ctx,[detail1,detail2].filter(Boolean).join('\n'),132,yTop+141+extraLines*31,490,22,2);
   ctx.fillStyle='#6596e6';ctx.font='56px Arial';ctx.textAlign='center';ctx.fillText(icon,693,yTop+131);
  }
 }
 else if(s.type==='text'&&['shippingFast','shippingWarm','shippingSceneGreen','shippingScenePeach'].includes(s.noticeStyle)){
  if(['shippingSceneGreen','shippingScenePeach'].includes(s.noticeStyle)){
   const isPeach=s.noticeStyle==='shippingScenePeach';
   const img=await getImg(isPeach?'assets/shipping_bg_peach.png':'assets/shipping_bg_green.png');
   if(img){ctx.drawImage(img,0,y,860,350)}else{rounded(ctx,0,y,860,350,0,isPeach?'#fff0e2':'#edf7f3');}
   ctx.fillStyle=isPeach?'rgba(255,245,235,.76)':'rgba(255,255,255,.78)';
   if(isPeach){ctx.fillRect(410,y+20,410,310);} else {ctx.fillRect(28,y+22,420,306);}
   const bx=isPeach?430:55, bw=isPeach?350:365;
   ctx.fillStyle=isPeach?'#ef8a3d':'#2a9d8f';rounded(ctx,bx,y+42,bw,46,23,ctx.fillStyle);
   ctx.fillStyle='#ffffff';ctx.font='bold 19px "Malgun Gothic"';ctx.textAlign='center';msDrawRichCanvas(ctx,s,'shippingCutoff',s.shippingCutoff||'주문 마감 시간 입력',bx+bw/2,y+73,bw-22,24,2);
   ctx.textAlign=isPeach?'right':'left';ctx.font='bold 50px "Malgun Gothic"';ctx.fillStyle=isPeach?'#f47f22':'#173632';msDrawRichCanvas(ctx,s,'shippingHeadline',s.shippingHeadline||'배송 안내',isPeach?bx+bw:bx,y+148,bw,60,3);
   ctx.font='14px "Malgun Gothic"';ctx.fillStyle=isPeach?'#6f5642':'#456560';ctx.textAlign=isPeach?'right':'left';msDrawRichCanvas(ctx,s,'shippingFinePrint',s.shippingFinePrint||'',isPeach?bx+bw:bx,y+263,bw,22,3);
  }else{
   const warm=s.noticeStyle==='shippingWarm',bg=warm?'#f0c78d':'#e9f8f3',accent=warm?'#c95a21':'#128c80';
   rounded(ctx,40,y+20,780,290,0,bg);ctx.fillStyle=accent;rounded(ctx,70,y+47,380,45,22,accent);
   ctx.fillStyle='#ffffff';ctx.font='bold 19px "Malgun Gothic"';ctx.textAlign='center';msDrawRichCanvas(ctx,s,'shippingCutoff',s.shippingCutoff||'주문 마감 시간 입력',260,y+78,360,25,2);
   ctx.textAlign='left';ctx.font='bold 51px "Malgun Gothic"';ctx.fillStyle=warm?'#a82e11':'#122c2a';msDrawRichCanvas(ctx,s,'shippingHeadline',s.shippingHeadline||'오늘 주문, 내일 도착!',70,y+147,520,62,3);
   ctx.font='80px Arial';ctx.fillStyle=accent;ctx.textAlign='center';ctx.fillText('🚚',682,y+165);
   ctx.font='14px "Malgun Gothic"';ctx.fillStyle=warm?'#ffffff':'#375854';ctx.textAlign='left';msDrawRichCanvas(ctx,s,'shippingFinePrint',s.shippingFinePrint||'',70,y+267,700,22,2);
  }
 }
 else if(s.type==='text'){
  const pal={plain:['#f1f7f6','#187b79'],shipping:['#edf6fd','#1972aa'],event:['#fff1f3','#da4c5c'],benefit:['#fff7e8','#a26921']}[s.noticeStyle||'plain']||['#f1f7f6','#187b79'];
  const bg=/^#[0-9a-f]{6}$/i.test(s.noticeBackground||'')?s.noticeBackground:pal[0],ac=/^#[0-9a-f]{6}$/i.test(s.noticeAccent||'')?s.noticeAccent:pal[1];
  rounded(ctx,52,contentY,756,132,12,bg);ctx.fillStyle=ac;ctx.fillRect(52,contentY,5,132);
  ctx.textAlign='left';ctx.font='bold 23px "Malgun Gothic",sans-serif';ctx.fillStyle=ac;
  msCanvasTypography(ctx,s,'title');msDrawRichCanvas(ctx,s,'title',(s.noticeIcon||'ⓘ')+' '+(s.title||'안내 사항'),80,contentY+38,690,29,1);
  ctx.font='15px "Malgun Gothic",sans-serif';ctx.fillStyle='#4b6367';msCanvasTypography(ctx,s,'desc');msDrawRichCanvas(ctx,s,'desc',s.desc||'',80,contentY+76,685,22,3);
 }
 else if(s.type==='features'){const cards=s.items.slice(0,3),gap=15,cell=(760-2*gap)/3;for(let i=0;i<cards.length;i++){const it=cards[i],x=50+i*(cell+gap);rounded(ctx,x,contentY,cell,145,14,'#f5f9f6');ctx.fillStyle=t.accent;ctx.textAlign='center';ctx.font='32px "Malgun Gothic",sans-serif';msCanvasTypography(ctx,it,'icon');ctx.fillText(it.icon||'✦',msCanvasAnchor(it,'icon',x+cell/2,x+8,x+cell-8),contentY+47);ctx.font='bold 17px "Malgun Gothic",sans-serif';ctx.fillStyle=t.dark;ctx.textAlign='center';msCanvasTypography(ctx,it,'name');ctx.fillText(it.name,msCanvasAnchor(it,'name',x+cell/2,x+8,x+cell-8),contentY+78);ctx.font='12px "Malgun Gothic",sans-serif';ctx.fillStyle='#718a82';ctx.textAlign='center';msCanvasTypography(ctx,it,'detail');textWrap(ctx,it.detail||'',msCanvasAnchor(it,'detail',x+cell/2,x+12,x+cell-12),contentY+104,cell-25,19,2)}}
 else{const items=s.items||[],cols=clampColumns(s.columns),gap=12,cell=(760-(cols-1)*gap)/cols,rowHeight=258,imgH=cell,compact=cols>=5;
  for(let i=0;i<items.length;i++){
   const it=items[i],x=50+(i%cols)*(cell+gap),yy=contentY+Math.floor(i/cols)*rowHeight;
   rounded(ctx,x,yy,cell,rowHeight-15,8,'#f7f9f8');const img=await getImg(it.img||art.kraft);ctx.save();ctx.beginPath();ctx.roundRect(x,yy,cell,imgH,8);ctx.clip();if(img)imageCover(ctx,img,x,yy,cell,imgH);ctx.restore();
   ctx.textAlign='center';ctx.font=`bold ${compact?12:16}px "Malgun Gothic",sans-serif`;ctx.fillStyle=t.dark;msCanvasTypography(ctx,it,'name');textWrap(ctx,it.name,msCanvasAnchor(it,'name',x+cell/2,x+5,x+cell-5),yy+imgH+20,cell-10,compact?17:20,2);
   ctx.font=`${compact?10:12}px "Malgun Gothic",sans-serif`;ctx.fillStyle='#82948f';ctx.textAlign='center';msCanvasTypography(ctx,it,'detail');textWrap(ctx,it.detail||'',msCanvasAnchor(it,'detail',x+cell/2,x+5,x+cell-5),yy+imgH+(compact?60:66),cell-10,compact?15:18,2);
  }
 }
 }
 // Image emoticons remain visible in JPG; animated GIFs use a single still frame.
 // In HTML preview/export they remain animated IMG elements.
 if(s.stickerFields){
  const items=[...(s.stickerFields.title||[]),...(s.stickerFields.desc||[])].slice(0,6);
  let xi=s.type==='text'?690:Math.max(62,795-items.length*45),yi=s.type==='text'?y+56:y+45;
  for(const sticker of items){const img=await getImg(safeImgSrc(sticker.src)||'');if(img){const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height,ratio=Math.min(40/Math.max(1,iw),40/Math.max(1,ih));ctx.drawImage(img,xi,yi,iw*ratio,ih*ratio)}xi+=44}
 }
 ctx.restore();y+=h;
 }
 ctx.fillStyle='#f8faf9';ctx.fillRect(0,y,W,66);ctx.fillStyle='#91a49b';ctx.font='12px Arial';ctx.textAlign='center';ctx.fillText(`${shop.shopName} · ${shop.subtitle}`,430,y+37);
 const blob=await new Promise((res,rej)=>canvas.toBlob(b=>b?res(b):rej(new Error('JPG 변환 실패')),'image/jpeg',.92));downloadBlob(blob,`${safeFilename(shop.shopName)}_MY샵_가이드.jpg`);toast('MY샵 가이드 JPG를 저장했습니다. JPG에는 클릭 링크가 포함되지 않습니다.','success')
 }catch(e){console.error(e);toast('JPG 출력 실패: '+e.message,'error')}finally{loader.close()}
}
// Bind only after the last existing DetailFlow plugins have loaded.
function install(){
 tabTypes.myshop={title:'MY샵 꾸미기',hint:'G형 상자 샵 가이드 · 템플릿 · 링크형 상품 카드·규격표 · HTML/JPG 저장'};
 stageStructure();
 const previousRender=render;
 window.render=function(){previousRender();const shop=getTab();$ms('editorView')?.classList.toggle('myshop-mode',!!shop);if(shop){ensure();renderAll()}else{ui.tabId=null}};
 const previousExport=exportSingle;
 window.exportSingle=async function(){if(getTab())return exportJpg();return previousExport()};
 const button=$ms('btnExport');if(button){button.onclick=()=>state.mode==='bulk'?bulkDownload(false):state.mode==='final'?exportMerged():exportSingle()}
 // Change top global export label when entering a MY샵 tab.
 const previousActivate=activateTab;
 window.activateTab=function(id){previousActivate(id);if(getTab()&&$ms('btnExport'))$ms('btnExport').textContent='⇩ MY샵 JPG 저장'};
 // Re-render when tabs are moved while remaining in a MY샵 workspace.
 const prevTabs=renderTabs;
 window.renderTabs=function(){prevTabs();if(getTab()&&$ms('btnExport'))$ms('btnExport').textContent='⇩ MY샵 JPG 저장'};
 document.addEventListener('keydown',e=>handleKeyDelete(e));
 // Project save and restore uses the existing tab serialization: tab.myshop is preserved.
 window.MyShopGuide={exportHtml,exportJpg,makeShop,render:renderAll};
}
install();
})();
