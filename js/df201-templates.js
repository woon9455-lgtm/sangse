/* DetailFlow v2.0.1 — truly editable, multi-section storefront/detail-page samples.
   Every item is a native DesignCanvas / Table block. No flattened reference-page images. */
(()=>{
'use strict';
const M=window.DF201_MEDIA||{};
const uidT=()=>`tpl${Math.random().toString(36).slice(2,10)}`;
const presets={
 'beauty-minimal':{headline:'피부에 편안한 하루',tag:'NATURAL SKINCARE',subtitle:'자연의 균형에서 찾은 데일리 케어',main:'skincareA',alt:'skincareB',detail:'creamJar',color:'#4F6340',ink:'#2C3228',pale:'#F4F0E8',soft:'#E9EFE3',product:'데일리 보습 세럼',features:['촉촉한 보습','편안한 사용감','심플한 루틴'],section:'자연에서 찾은 촉촉함',intro:'필요한 순간마다 가볍고 산뜻하게.\n매일의 피부 관리에 편안함을 더하세요.'},
 'beauty-editorial':{headline:'나를 위한 느린 루틴',tag:'SLOW BEAUTY · EDITORIAL',subtitle:'매일 조금 더 편안한 피부 이야기',main:'skincareB',alt:'serumDetail',detail:'skincareA',color:'#84694E',ink:'#322820',pale:'#F8F2E9',soft:'#EEE6DD',product:'보태니컬 에센스',features:['편안함','가벼운 마무리','데일리 케어'],section:'빛과 자연의 만남',intro:'공간을 채우는 온기처럼\n피부 위에도 편안한 리듬을 더하세요.'},
 'beauty-grid':{headline:'매일을 빛내는 케어',tag:'BEAUTY STUDIO',subtitle:'간결한 셀렉션으로 구성하는 데일리 루틴',main:'skincareB',alt:'skincareA',detail:'creamJar',color:'#52685B',ink:'#24362D',pale:'#F4F7F3',soft:'#E5EFEA',product:'스킨케어 컬렉션',features:['세럼','크림','클렌징'],section:'좋은 제품을 더 쉽게',intro:'기본에 충실한 제품을\n지금 바로 만나 보세요.'},
 'tea-nature':{headline:'차 한 잔의 여유',tag:'TEA FOR A BRIGHTER DAY',subtitle:'바쁜 일상 속에서 만나는 따뜻한 쉼',main:'teaB',alt:'teaA',detail:'teaDetail',color:'#687A46',ink:'#283D2D',pale:'#F5F1E8',soft:'#ECF0E4',product:'내추럴 블렌드 티',features:['자연의 향','간편한 준비','선물용 구성'],section:'좋은 찻잎이 주는 깊이',intro:'작은 휴식의 순간이\n하루의 분위기를 바꿉니다.'},
 'food-mobile':{headline:'정성스러운 티 선물',tag:'FOOD · GIFT · DETAIL',subtitle:'한 포마다 간직한 향긋한 시간',main:'teaA',alt:'teaB',detail:'teaDetail',color:'#90613D',ink:'#45362D',pale:'#FFF5EA',soft:'#F6E8D6',product:'선물용 티 기프트 세트',features:['간편한 티타임','가벼운 선물','정돈된 패키지'],section:'티타임을 특별하게',intro:'매일의 소중한 순간을\n조금 더 다정하게 채워 주세요.'},
 'clean-home':{headline:'일상을 더 산뜻하게',tag:'CLEAN HOME · SIMPLE LIFE',subtitle:'정돈된 공간을 위한 심플한 선택',main:'skincareA',alt:'skincareB',detail:'serumDetail',color:'#2F654B',ink:'#263B33',pale:'#F0F8F3',soft:'#DDEFE4',product:'그린 라이프 컬렉션',features:['깔끔한 구성','편리한 사용','데일리 루틴'],section:'가볍게 정돈되는 일상',intro:'복잡한 설명 대신\n쓰임새에 맞는 제품의 장점을 소개하세요.'},
 'soap-natural':{headline:'자연의 작은 선물',tag:'NATURAL SOAP COLLECTION',subtitle:'따뜻한 질감과 내추럴 감성',main:'skincareA',alt:'creamJar',detail:'serumDetail',color:'#7C7452',ink:'#38362D',pale:'#F8F3EA',soft:'#F2EADC',product:'보태니컬 케어 선물 세트',features:['감각적인 패키지','선물 추천','따뜻한 디자인'],section:'마음에 남는 작은 선물',intro:'손으로 고른 듯 정성스럽게\n매일의 순간에 특별함을 더해 보세요.'},
 'catalog-simple':{headline:'가장 필요한 선택',tag:'EVERYDAY SELECTION',subtitle:'한눈에 비교하고 고르기 쉬운 컬렉션',main:'mugHero',alt:'mugOptions',detail:'mugLifestyle',color:'#704735',ink:'#30231D',pale:'#F7F1EB',soft:'#EFDCCD',product:'세라믹 머그 컬렉션',features:['데일리 디자인','다양한 컬러','간편한 관리'],section:'매일 쓰는 좋은 디자인',intro:'취향에 맞는 옵션과 크기를\n보기 쉽게 정리해 소개하세요.'},
 'soft-editorial':{headline:'오늘의 작은 여유',tag:'SOFT LIVING · COLLECTION',subtitle:'밝은 공간에 자연스럽게 스며드는 라이프스타일',main:'mugLifestyle',alt:'mugHero',detail:'mugOptions',color:'#A47759',ink:'#362922',pale:'#FCF6ED',soft:'#F3E6DB',product:'데일리 머그',features:['따뜻한 텍스처','감성 컬러','데일리 루틴'],section:'작은 차이가 만드는 공간',intro:'매일 쓰는 아이템도\n나만의 취향으로 채워 보세요.'},
 'blank-clean':{headline:'',tag:'',subtitle:'',main:'',alt:'',detail:'',color:'#3069B2',ink:'#243A52',pale:'#FFFFFF',soft:'#FFFFFF',product:'',features:[],section:'',intro:''}
};
function photo(key,name,x,y,w,h){return {id:uidT(),type:'image',name,src:M[key]||'',x,y,w,h,rotation:0,opacity:100,cropZoom:100,cropX:0,cropY:0,cropRotation:0};}
function txt(name,text,x,y,w,h,size=30,color='#242424',weight=500,align='left',line=1.25){return {id:uidT(),type:'text',name,text,x,y,w,h,fontFamily:'default',fontSize:size,fontWeight:weight,color,align,lineHeight:line,letterSpacing:0,underline:false,textIndent:0,richHtml:''};}
function shape(name,kind,x,y,w,h,color,strokeWidth=0){return {id:uidT(),type:'shape',name,shape:kind,text:'',x,y,w,h,rotation:0,fill:color,noFill:false,stroke:color,strokeWidth,padding:0,fontFamily:'default',fontSize:24,fontWeight:600,color:'#1f262e',align:'center',lineHeight:1.25,letterSpacing:0,underline:false,textIndent:0,richHtml:''};}
function canvas(name,height,bg,layers){return {id:uidT(),type:'designCanvas',name,canvasHeight:height,background:bg,layers,selectedLayerId:null};}
function accentBand(p,text){return canvas('포인트 문구',140,p.color,[txt('포인트 텍스트',text,54,38,750,66,30,'#ffffff',650,'center')]);}
function hero(p,id){
 const photoLeft=['food-mobile','soft-editorial'].includes(id);
 const imgX=photoLeft?0:354;const textX=photoLeft?465:62;
 const mainPhoto=photo(p.main,'메인 상품 사진 · 더블클릭해 교체/구도 조절',imgX,0,photoLeft?410:506,624);
 const title=txt('메인 카피 · 수정 가능',p.headline,textX,162,photoLeft?348:285,180,59,p.ink,750,'left',1.18);
 const sub=txt('서브 문구',p.subtitle,textX,392,photoLeft?348:285,92,23,p.ink,400,'left',1.55);
 return canvas('01 · 메인 비주얼',624,p.pale,[mainPhoto,
  shape('텍스트 배경 카드','rect',textX-32,0,photoLeft?435:377,624,p.pale),
  txt('브랜드/카테고리',p.tag,textX,105,photoLeft?348:290,54,18,p.color,750,'left'),title,sub,
  shape('강조 띠','rect',textX,518,224,54,p.color),txt('버튼 문구','상품 자세히 보기  →',textX+15,530,195,40,20,'#ffffff',650,'center')]);
}
function benefit(p){
 const layers=[txt('혜택 섹션 제목','WHY YOU WILL LOVE IT',54,30,750,46,19,p.color,750,'center')];
 for(let i=0;i<3;i++){
  const x=50+i*270;
  layers.push(shape(`혜택 ${i+1} 카드`,'rounded',x,98,220,176,p.pale));
  layers.push(shape(`혜택 ${i+1} 원형 포인트`,'circle',x+88,115,44,44,p.soft));
  layers.push(txt(`혜택 ${i+1} 번호`,String(i+1).padStart(2,'0'),x+94,124,34,34,18,p.color,800,'center'));
  layers.push(txt(`혜택 ${i+1} 제목`,p.features[i],x+15,178,190,42,25,p.ink,700,'center'));
  layers.push(txt(`혜택 ${i+1} 설명`,'선택하신 상품에 맞게\n설명을 바꿔 주세요.',x+15,223,190,46,16,p.ink,400,'center'));
 }
 return canvas('02 · 장점 3가지',312,'#ffffff',layers);
}
function story(p,id){
 const reverse=['beauty-editorial','clean-home','catalog-simple'].includes(id);const photoX=reverse?430:0;const textX=reverse?48:463;
 return canvas('03 · 제품 스토리',492,p.pale,[
  photo(p.alt,'스토리 사진',photoX,0,430,492),
  txt('섹션 번호','01  /  PRODUCT STORY',textX,92,365,38,18,p.color,750),
  txt('스토리 제목',p.section,textX,151,355,112,43,p.ink,720,'left',1.22),
  txt('설명 문구',p.intro,textX,286,330,132,22,p.ink,400,'left',1.55),
  shape('간결한 구분선','rect',textX,430,260,3,p.color)
 ]);
}
function photoGrid(p){
 const imgs=[p.main,p.alt,p.detail],l=[txt('사진 섹션 제목','PRODUCT DETAILS',52,26,755,54,22,p.color,750,'center')];
 for(let i=0;i<3;i++){
  const x=42+i*270;
  l.push(photo(imgs[i],`디테일 ${i+1} 사진`,x,105,236,275));
  l.push(txt(`사진 ${i+1} 설명`,['메인 상품','소재와 구성','디테일 확인'][i],x,392,236,36,23,p.ink,700,'center'));
 }
 return canvas('04 · 상품 사진 3열',460,'#FFFFFF',l);
}
function quote(p){
 const layers=[shape('리뷰 카드','rounded',42,60,776,248,'#FFFFFF'),
  txt('리뷰 안내 상단','REAL REVIEW',76,82,700,42,19,p.color,750,'center'),
  txt('리뷰 문구','“상품의 장점과 고객 경험을\n여기에 입력해 주세요.”',104,132,650,110,31,p.ink,600,'center',1.4),
  txt('리뷰 출처','※ 후기 예시는 실제 후기와 교체해 주세요.',105,260,650,38,16,p.color,450,'center')];
 return canvas('05 · 고객 후기 (편집용)',376,p.soft,layers);
}
function detailedTable(p){
 return {id:uidT(),type:'table',name:'제품 정보 · 옵션 표',columns:['구분','상세 내용','비고'],rows:[['상품명',p.product,'수정 가능'],['구성','제품 구성 내용을 입력','제품에 맞게 변경'],['옵션','색상 / 사이즈 등','옵션 입력'],['배송','상품 배송 안내','판매 조건 확인']],style:'minimal',fontSize:22,pad:13,columnWidths:[130,400,150],headerEdgeWidth:2,bottomEdgeWidth:2,footnote:'※ 표의 모든 셀과 문구, 컬러를 직접 수정할 수 있습니다.',tableWidth:0};
}
function closing(p){
 return canvas('07 · 마무리 안내',270,p.pale,[
  txt('마무리 카피','당신의 일상에 꼭 맞는 선택',55,48,750,76,38,p.ink,700,'center'),
  txt('마무리 설명','궁금한 점은 판매자 문의를 이용해 주세요.\n실제 판매 조건에 맞게 바꿔 주세요.',98,132,666,84,20,p.ink,400,'center',1.55),
  shape('하단 포인트선','rect',260,236,340,4,p.color)
 ]);
}
function build(id){
 if(id==='blank-clean')return [];
 const p=presets[id]||presets['beauty-minimal'];
 const blocks=[hero(p,id),benefit(p),story(p,id),photoGrid(p),quote(p),detailedTable(p),closing(p)];
 if(id==='food-mobile')blocks.splice(2,0,accentBand(p,'좋은 제품의 이야기를 한눈에 전하세요'));
 if(id==='clean-home')blocks.splice(2,0,accentBand(p,'CLEAN · SIMPLE · EVERYDAY'));
 return blocks;
}
window.df201BuildTemplate=build;
window.df201TemplateInfo=presets;
})();
