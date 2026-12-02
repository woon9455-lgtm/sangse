/*
 * DetailFlow Legacy XLS Reader v1.1
 * Offline, dependency-free reader for standard Excel 97-2003 BIFF8 .xls
 * files stored in OLE Compound File Binary (CFB) containers.
 * Only worksheet cell values are imported. Macros are never executed.
 */
(function (global) {
  'use strict';
  const END = 0xfffffffe, FREE = 0xffffffff;
  const dec16 = new TextDecoder('utf-16le');
  let decKorean;
  try { decKorean = new TextDecoder('euc-kr'); } catch { decKorean = new TextDecoder('windows-1252'); }
  const fail = message => { throw new Error(message); };
  const u16 = (a,p) => a[p] | (a[p+1]<<8);
  const u32 = (a,p) => (a[p] | (a[p+1]<<8) | (a[p+2]<<16) | (a[p+3]<<24)) >>> 0;
  const f64 = (a,p) => new DataView(a.buffer,a.byteOffset+p,8).getFloat64(0,true);
  function bounds(a,pos,size){ if(pos<0||size<0||pos+size>a.length) fail('손상되었거나 올바르지 않은 XLS 파일입니다.'); }
  function cfbStream(bytes) {
    if (bytes.length < 512 || [0xd0,0xcf,0x11,0xe0,0xa1,0xb1,0x1a,0xe1].some((v,i)=>bytes[i]!==v)) fail('Excel 97-2003 XLS 형식이 아닙니다.');
    const shift=u16(bytes,30), sectorSize=1<<shift, miniSize=1<<u16(bytes,32);
    if(![512,4096].includes(sectorSize)||miniSize!==64) fail('지원하지 않는 XLS 저장 방식입니다.');
    const numFat=u32(bytes,44), firstDir=u32(bytes,48), cutoff=u32(bytes,56), firstMiniFat=u32(bytes,60), miniFatCount=u32(bytes,64), firstDifat=u32(bytes,68), difatCount=u32(bytes,72);
    if(numFat>50000 || miniFatCount>50000 || difatCount>50000) fail('XLS 파일이 너무 큽니다.');
    const sectors=Math.floor(bytes.length/sectorSize)-1;
    function sector(sid){ if(sid>=sectors||sid===FREE||sid===END)fail('XLS 섹터 정보를 확인할 수 없습니다.');const p=(sid+1)*sectorSize;bounds(bytes,p,sectorSize);return bytes.subarray(p,p+sectorSize); }
    const difat=[];
    for(let i=0;i<109;i++){let n=u32(bytes,76+i*4);if(n!==FREE)difat.push(n);}
    let next=firstDifat;
    for(let i=0;i<difatCount&&next!==END&&next!==FREE;i++){
      const data=sector(next);for(let j=0;j<sectorSize/4-1;j++){let n=u32(data,j*4);if(n!==FREE)difat.push(n);}
      next=u32(data,sectorSize-4);
    }
    if(difat.length<numFat)fail('XLS 파일의 FAT 정보를 읽지 못했습니다.');
    const fat=[];
    for(let i=0;i<numFat;i++){const data=sector(difat[i]);for(let j=0;j<sectorSize/4;j++)fat.push(u32(data,j*4));}
    function chain(start, entries, sizeLimit) {
      if(start===END||start===FREE)return [];
      const ids=[],seen=new Set();let s=start;
      while(s!==END && s!==FREE){
        if(!Number.isInteger(s)||s>=entries.length||seen.has(s)||ids.length>sizeLimit)fail('XLS 파일 내부 연결 정보가 손상되었습니다.');
        seen.add(s);ids.push(s);s=entries[s];
      }
      return ids;
    }
    function readRegular(start,size){
      const ids=chain(start,fat,Math.ceil(size/sectorSize)+8);const out=new Uint8Array(Math.min(size,ids.length*sectorSize));
      let at=0;for(const sid of ids){if(at>=out.length)break;const part=sector(sid);const n=Math.min(part.length,out.length-at);out.set(part.subarray(0,n),at);at+=n;}
      return out;
    }
    const dirs=readRegular(firstDir,Math.min(bytes.length,50*1024*1024));const entries=[];
    for(let p=0;p+128<=dirs.length;p+=128){const len=u16(dirs,p+64);if(len<2||len>64)continue;const name=dec16.decode(dirs.subarray(p,p+len-2));entries.push({name,type:dirs[p+66],start:u32(dirs,p+116),size:u32(dirs,p+120)});}
    const wb=entries.find(x=>x.type===2&&/^(Workbook|Book)$/i.test(x.name));
    const root=entries.find(x=>x.type===5);
    if(!wb||!root)fail('XLS 통합 문서를 찾지 못했습니다.');
    if(wb.size>100*1024*1024)fail('XLS 파일이 너무 큽니다 (최대 100MB).');
    if(wb.size>=cutoff)return readRegular(wb.start,wb.size);
    if(!miniFatCount)fail('XLS 미니 스트림 정보를 찾지 못했습니다.');
    const miniF=readRegular(firstMiniFat,miniFatCount*sectorSize),miniFat=[];
    for(let p=0;p+4<=miniF.length;p+=4)miniFat.push(u32(miniF,p));
    const rootData=readRegular(root.start,root.size);
    const ids=chain(wb.start,miniFat,Math.ceil(wb.size/miniSize)+8),out=new Uint8Array(wb.size);let at=0;
    for(const id of ids){if(at>=wb.size)break;const start=id*miniSize,n=Math.min(miniSize,wb.size-at);bounds(rootData,start,n);out.set(rootData.subarray(start,start+n),at);at+=n;}
    if(at<wb.size)fail('XLS 미니 스트림이 완전하지 않습니다.');
    return out;
  }
  function records(bytes,start,end){
    const out=[];let p=start;
    while(p+4<=end&&p+4<=bytes.length){const id=u16(bytes,p),len=u16(bytes,p+2);p+=4;if(p+len>bytes.length)fail('XLS 레코드가 손상되었습니다.');out.push({id,data:bytes.subarray(p,p+len),start:p-4});p+=len;if(out.length>2500000)fail('XLS 데이터가 너무 많습니다.');}
    return out;
  }
  function stringsSST(chunks){
    if(!chunks.length)return [];
    let chunk=0,pos=0;
    function ready(){while(chunk<chunks.length&&pos>=chunks[chunk].length){chunk++;pos=0;}if(chunk>=chunks.length)fail('공유 문자열 레코드가 불완전합니다.');}
    function take(n){const out=new Uint8Array(n);let i=0;while(i<n){ready();const size=Math.min(n-i,chunks[chunk].length-pos);out.set(chunks[chunk].subarray(pos,pos+size),i);pos+=size;i+=size;}return out;}
    const B=()=>take(1)[0], S=()=>{const a=take(2);return u16(a,0)}, I=()=>{const a=take(4);return u32(a,0)};
    I();const unique=I();if(unique>1000000)fail('엑셀 문자열이 너무 많습니다.');
    const results=[];
    for(let n=0;n<unique;n++){
      const length=S(),flags=B();let rich=flags&8?S():0,ext=flags&4?I():0,high=!!(flags&1),s='';
      let remaining=length;
      while(remaining>0){
        // A CONTINUE record begins with an encoding flag whenever the character
        // bytes of the current shared string carry on into that record.  This
        // also applies when the header / ext-info *ends exactly at* the prior
        // record boundary (common in supplier-generated Korean XLS files).
        // Do not use ready() here: it skips the boundary without eating flag.
        if(pos>=chunks[chunk].length){
          chunk++;pos=0;
          if(chunk>=chunks.length)fail('SST 문자열 이어쓰기 오류');
          high=!!(B()&1);
        }
        const bytesPerChar=high?2:1;
        const count=Math.min(remaining,Math.floor((chunks[chunk].length-pos)/bytesPerChar));
        if(!count){
          // Never interpret an orphaned UTF-16 byte as the next string header.
          // In valid BIFF8 this space is padding at the end of the record.
          pos=chunks[chunk].length;continue;
        }
        const raw=chunks[chunk].subarray(pos,pos+count*bytesPerChar);
        s+=high?dec16.decode(raw):new TextDecoder('windows-1252').decode(raw);
        pos+=count*bytesPerChar;remaining-=count;
      }
      if(rich)take(rich*4);if(ext)take(ext);
      results.push(s);
    }
    return results;
  }
  function unicodeText(data,offset,codepage){
    if(offset+3>data.length)return '';
    const n=u16(data,offset),flag=data[offset+2],start=offset+3,wide=!!(flag&1),len=n*(wide?2:1);
    if(start+len>data.length)return '';
    return wide?dec16.decode(data.subarray(start,start+len)):(codepage===949?decKorean:new TextDecoder('windows-1252')).decode(data.subarray(start,start+len));
  }
  function parseBIFF(bytes){
    const rs=records(bytes,0,bytes.length);
    if(!rs.length||rs[0].id!==0x0809)fail('지원하지 않는 이전 버전의 XLS 형식입니다.');
    const version=u16(rs[0].data,0);if(version!==0x0600)fail('Excel 97-2003 BIFF8 형식만 지원합니다.');
    let codepage=949,shared=[],boundsheets=[];
    for(let i=0;i<rs.length;i++){
      const r=rs[i];
      if(r.id===0x002f)fail('암호화된 XLS는 지원하지 않습니다. 암호를 해제한 후 열어 주세요.');
      if(r.id===0x0042&&r.data.length>=2)codepage=u16(r.data,0);
      if(r.id===0x0085&&r.data.length>=8){
        const d=r.data,wide=!!(d[7]&1),len=d[6],start=8,count=len*(wide?2:1);
        let name=wide?dec16.decode(d.subarray(start,start+count)):(codepage===949?decKorean:new TextDecoder('windows-1252')).decode(d.subarray(start,start+count));
        boundsheets.push({offset:u32(d,0),name:name||`Sheet${boundsheets.length+1}`,kind:d[5]});
      }
      if(r.id===0x00fc){
        const chunks=[r.data];while(rs[i+1]?.id===0x003c)chunks.push(rs[++i].data);
        shared=stringsSST(chunks);
      }
      if(r.id===0x000a)break;
    }
    const worksheets=boundsheets.filter(x=>x.kind===0);if(!worksheets.length)fail('XLS 워크시트를 찾지 못했습니다.');
    const sheets=[];
    for(const info of worksheets){
      const rows=[],sheetRs=records(bytes,info.offset,bytes.length);
      let nextString=null;
      function set(row,col,value){if(row>200000||col>200)return;if(!rows[row])rows[row]=[];rows[row][col]=String(value??'');}
      for(let i=0;i<sheetRs.length;i++){
        const {id,data:d}=sheetRs[i];
        if(id===0x000a)break;
        if(id===0x002f)fail('암호화된 XLS는 지원하지 않습니다.');
        if(id===0x00fd&&d.length>=10)set(u16(d,0),u16(d,2),shared[u32(d,6)]??'');
        else if(id===0x0203&&d.length>=14)set(u16(d,0),u16(d,2),String(f64(d,6)));
        else if(id===0x027e&&d.length>=10)set(u16(d,0),u16(d,2),rkValue(d,6));
        else if(id===0x00bd&&d.length>=12){const row=u16(d,0),first=u16(d,2),last=u16(d,d.length-2);for(let col=first;col<=last;col++){const pos=4+(col-first)*6;if(pos+6>d.length-2)break;set(row,col,rkValue(d,pos+2));}}
        else if(id===0x0205&&d.length>=8)set(u16(d,0),u16(d,2),d[7]===0?String(!!d[6]):'');
        else if(id===0x0204&&d.length>=9)set(u16(d,0),u16(d,2),unicodeText(d,6,codepage));
        else if(id===0x0006&&d.length>=14){
          const row=u16(d,0),col=u16(d,2);
          if(u16(d,12)===0xffff){const typ=d[6];if(typ===0)nextString={row,col};else if(typ===1)set(row,col,String(!!d[8]));}
          else set(row,col,String(f64(d,6)));
        }
        else if(id===0x0207 && nextString){set(nextString.row,nextString.col,unicodeText(d,0,codepage));nextString=null;}
      }
      const cols=Math.max(1,...rows.slice(0,10000).map(r=>r?.length||0));
      sheets.push({name:info.name,rows:Array.from({length:rows.length},(_,i)=>Array.from({length:Math.min(cols,100)},(_,j)=>rows[i]?.[j]??''))});
    }
    return {sheets};
  }
  function rkValue(d,p){const a=u32(d,p),isInt=!!(a&2),divide=!!(a&1);let n;if(isInt)n=(a>>2);else {const bytes=new ArrayBuffer(8),v=new DataView(bytes);v.setUint32(0,0,true);v.setUint32(4,a&0xfffffffc,true);n=v.getFloat64(0,true);}return String(divide?n/100:n);}
  global.LegacyXlsReader={parse(arraybuffer,filename){
    const bytes=new Uint8Array(arraybuffer);if(bytes.byteLength>120*1024*1024)fail('XLS 파일은 최대 120MB까지 지원합니다.');
    const content=cfbStream(bytes);const book=parseBIFF(content);
    return {name:filename||'legacy.xls',sheets:book.sheets};
  }};
})(typeof window!=='undefined'?window:globalThis);
