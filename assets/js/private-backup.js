/* LifeMoment v309: local-only encrypted backup. No network access, no account/session data. */
(() => {
'use strict';
const KEYS=[
 ['lifemoment.sanctuary.journal.v1','Reflection journal','묵상 일기'],
 ['lifemoment.sanctuary.gratitude.v1','Gratitude journal','감사 일기'],
 ['lifemoment.spiritualGrowth.v1','Spiritual growth records','개인 신앙 성장 기록'],
 ['lifemoment.favoriteReferences.v1','Saved Scripture references','저장한 말씀'],
 ['lifemoment.readingProgress.v1','Bible reading progress','성경 읽기 진행'],
 ['lifemoment.bibleLearning.v1','Bible learning progress','성경 학습 진행'],
 ['lifemoment.missionCenter.v1','Mission checklists and totals','선교 점검 및 활동 합계'],
 ['lifemoment.missions.visitedGrid.v1','Outreach map area marks','전도 지도 표시'],
 ['lifemoment.readingSize.v1','Reading size preference','말씀 글자 크기']
];
const ITERATIONS=600000,MAX=8*1024*1024,AAD=new TextEncoder().encode('LifeMoment-private-backup:v1');
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const str=x=>typeof x==='string',integer=x=>Number.isSafeInteger(x)&&x>=0;
const date=x=>str(x)&&/^\d{4}-\d{2}-\d{2}$/.test(x);
const stringArray=x=>Array.isArray(x)&&x.every(v=>str(v)&&v.length<=256);
const intArray=x=>Array.isArray(x)&&x.every(integer);
const map=(x,p)=>obj(x)&&Object.entries(x).every(([k,v])=>p(k,v));
function safeTree(x,depth=0){
 if(depth>12)return false;
 if(x===null||str(x)||typeof x==='boolean'||(typeof x==='number'&&Number.isFinite(x)))return true;
 if(Array.isArray(x))return x.every(v=>safeTree(v,depth+1));
 return obj(x)&&Object.entries(x).every(([k,v])=>!['__proto__','constructor','prototype'].includes(k)&&safeTree(v,depth+1));
}
function validValue(key,raw){
 if(!str(raw)||raw.length>MAX)return false;
 if(key===KEYS[8][0])return ['standard','large','extra'].includes(raw);
 let v;try{v=JSON.parse(raw)}catch(_){return false}
 if(!safeTree(v))return false;
 switch(key){
 case KEYS[0][0]:case KEYS[1][0]:return map(v,(k,x)=>date(k)&&str(x));
 case KEYS[2][0]:
  return obj(v)&&map(v.days,(d,a)=>date(d)&&stringArray(a)&&a.every(x=>['reading','meditation','memory','prayer'].includes(x)))&&
   Array.isArray(v.prayers)&&v.prayers.every(p=>obj(p)&&['id','title','detail','answer'].every(k=>str(p[k]))&&date(p.created)&&(p.answered===null||date(p.answered)))&&
   obj(v.goals)&&['reading','meditation','memory','prayer'].every(k=>integer(v.goals[k])&&v.goals[k]<=7)&&
   map(v.reviews,(d,r)=>date(d)&&obj(r)&&['gratitude','challenge','next'].every(k=>str(r[k])));
 case KEYS[3][0]:return stringArray(v);
 case KEYS[4][0]:return obj(v)&&map(v.chapters,(_,a)=>intArray(a)&&a.every(n=>n>=1&&n<=150))&&map(v.plans,(_,a)=>intArray(a)&&a.every(n=>n>=1&&n<=366))&&integer(v.book)&&v.book<66&&str(v.plan)&&['chapters','plans'].includes(v.tab);
 case KEYS[5][0]:return obj(v)&&Array.isArray(v.scores)&&v.scores.every(r=>obj(r)&&integer(r.score)&&integer(r.total)&&r.total>0&&r.total<=10&&r.score<=r.total&&date(r.date)&&str(r.level)&&str(r.category))&&intArray(v.memory)&&intArray(v.lessons);
 case KEYS[6][0]:return obj(v)&&map(v.prep,(d,a)=>date(d)&&stringArray(a))&&map(v.reports,(d,r)=>date(d)&&obj(r)&&['visits','conversations','materials','minutes'].every(k=>integer(r[k])&&r[k]<=10000));
 case KEYS[7][0]:return Array.isArray(v)&&v.every(x=>str(x)&&/^\d{1,2}:\d{1,2}$/.test(x)&&Number(x.split(':')[0])<44&&Number(x.split(':')[1])<49);
 default:return false;
 }
}
function validatePayload(p){
 if(!obj(p)||p.version!==1||!str(p.created)||!Number.isFinite(Date.parse(p.created))||!obj(p.records))throw Error('format');
 const entries=Object.entries(p.records);
 if(!entries.length||entries.length>KEYS.length||!entries.every(([k,v])=>KEYS.some(a=>a[0]===k)&&validValue(k,v)))throw Error('records');
 if(new TextEncoder().encode(JSON.stringify(p)).length>MAX)throw Error('size');
 return p.records;
}
function snapshot(storage){
 const records=Object.create(null);
 for(const [key] of KEYS){const v=storage.getItem(key);if(v!==null)records[key]=v}
 return records;
}
function bytesToBase64(bytes){let out='';for(let i=0;i<bytes.length;i+=8192)out+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(out)}
function base64ToBytes(s,max){
 if(!str(s)||s.length>Math.ceil(max/3)*4||!/^[A-Za-z0-9+/]*={0,2}$/.test(s)||s.length%4!==0)throw Error('format');
 const a=Uint8Array.from(atob(s),c=>c.charCodeAt(0));if(a.length>max)throw Error('size');return a;
}
async function derive(password,salt){
 if(!str(password)||password.length<1||password.length>256)throw Error('password');
 const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:ITERATIONS},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
async function encrypt(records,password,created=new Date().toISOString()){
 if(password.length<12||password.length>256)throw Error('password');
 const payload={version:1,created,records};validatePayload(payload);
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),key=await derive(password,salt);
 const ciphertext=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:AAD,tagLength:128},key,new TextEncoder().encode(JSON.stringify(payload))));
 return JSON.stringify({format:'LifeMoment-private-backup',version:1,kdf:'PBKDF2-SHA256',iterations:ITERATIONS,cipher:'AES-256-GCM',salt:bytesToBase64(salt),iv:bytesToBase64(iv),data:bytesToBase64(ciphertext)});
}
async function decrypt(text,password){
 if(!str(text)||text.length>Math.ceil((MAX+16)/3)*4+1024)throw Error('size');
 const o=JSON.parse(text);
 if(!obj(o)||o.format!=='LifeMoment-private-backup'||o.version!==1||o.kdf!=='PBKDF2-SHA256'||o.iterations!==ITERATIONS||o.cipher!=='AES-256-GCM')throw Error('format');
 const salt=base64ToBytes(o.salt,16),iv=base64ToBytes(o.iv,12),bytes=base64ToBytes(o.data,MAX+16);
 if(salt.length!==16||iv.length!==12||bytes.length<16)throw Error('format');
 const key=await derive(password,salt);
 const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:AAD,tagLength:128},key,bytes);
 const payload=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(plain));
 validatePayload(payload);return payload;
}
// Restore only included allowlisted values; keep all other localStorage keys unchanged.
function restore(storage,payload,expected){
 const records=validatePayload(payload),keys=Object.keys(records),previous=new Map();
 for(const k of keys){
  const old=storage.getItem(k);if(old!==(Object.hasOwn(expected,k)?expected[k]:null))throw Error('changed');
  previous.set(k,old);
 }
 const applied=[];
 try{for(const k of keys){storage.setItem(k,records[k]);applied.push(k)}}
 catch(_){
  let failed=false;
  for(const k of applied){try{storage.removeItem(k)}catch(_){failed=true}}
  for(const k of applied){const old=previous.get(k);if(old!==null)try{storage.setItem(k,old)}catch(_){failed=true}}
  throw Error(failed?'rollback':'storage');
 }
 return keys.length;
}
const ko=document.documentElement.lang==='ko',t=(en,kr)=>ko?kr:en,$=id=>document.getElementById(id);
let pending=null,busy=false;
const say=(text,error=false)=>{$('backup-status').textContent=text;$('backup-status').classList.toggle('error',error)};
const controls=()=>[$('backup-download'),$('backup-preview'),$('backup-apply'),$('backup-cancel'),$('backup-file')];
function lock(v){busy=v;controls().forEach(b=>b.disabled=v);$('backup-apply').disabled=v||!pending||!$('backup-confirm').checked}
function discard(){pending=null;$('backup-preview-box').hidden=true;$('backup-confirm').checked=false;$('backup-apply').disabled=true; $('restore-password').value=''}
function list(el,records){el.replaceChildren();for(const [key,en,kr] of KEYS)if(Object.hasOwn(records,key)){const li=document.createElement('li');li.textContent=t(en,kr);el.append(li)}}
function refresh(){try{const records=snapshot(localStorage);list($('backup-current'),records);$('backup-empty').hidden=Object.keys(records).length!==0;}catch(_){say(t('Browser storage could not be read.','브라우저 저장 공간을 읽을 수 없습니다.'),true)}}
function download(text){const url=URL.createObjectURL(new Blob([text],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='LifeMoment-private-'+new Date().toISOString().slice(0,10)+'.lmbackup';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$('backup-download').addEventListener('click',async()=>{
 if(busy)return;discard();const pass=$('backup-password').value,repeat=$('backup-repeat').value;
 if(pass.length<12||pass!==repeat){say(t('Use at least 12 characters and enter the same password twice.','12자 이상 비밀번호를 두 번 동일하게 입력하세요.'),true);return;}
 lock(true);say(t('Encrypting…','암호화 중…'));
 try{const records=snapshot(localStorage);if(!Object.keys(records).length)throw Error('empty');const file=await encrypt(records,pass);download(file);$('backup-password').value=$('backup-repeat').value='';say(t('Encrypted backup download started. Keep the file and password separately.','암호화 백업 다운로드를 시작했습니다. 파일과 비밀번호를 따로 보관하세요.'));}
 catch(e){say(e.message==='empty'?t('No saved records in this browser.','이 브라우저에 저장된 기록이 없습니다.'):t('Backup could not be created. Check storage, saved records and browser compatibility.','백업을 만들지 못했습니다. 저장 기록과 브라우저 환경을 확인하세요.'),true)}
 finally{lock(false)}
});
$('backup-file').addEventListener('change',discard);
$('backup-preview').addEventListener('click',async()=>{
 if(busy)return;const pass=$('restore-password').value,file=$('backup-file').files[0];discard();
 if(!file||!pass){say(t('Choose a backup file and enter its password.','백업 파일을 선택하고 해당 비밀번호를 입력하세요.'),true);return}
 lock(true);say(t('Validating and decrypting…','검증 및 복호화 중…'));
 try{
  if(file.size>Math.ceil((MAX+16)/3)*4+1024)throw Error('size');
  const payload=await decrypt(await file.text(),pass),expected=snapshot(localStorage);
  pending={payload,expected};list($('backup-incoming'),payload.records);
  $('backup-date').textContent=new Date(payload.created).toLocaleString();$('backup-preview-box').hidden=false;
  say(t('File verified. No records have been changed.','파일을 확인했습니다. 아직 어떤 기록도 변경하지 않았습니다.'));
 }catch(_){say(t('Cannot open the backup. Check the password and file; nothing was changed.','백업을 열 수 없습니다. 비밀번호와 파일을 확인하세요. 기록은 변경되지 않았습니다.'),true)}
 finally{lock(false)}
});
$('backup-confirm').addEventListener('change',()=>{ $('backup-apply').disabled=busy||!pending||!$('backup-confirm').checked });
$('backup-cancel').addEventListener('click',()=>{discard();say(t('Restore cancelled.','복원을 취소했습니다.'))});
$('backup-apply').addEventListener('click',()=>{
 if(busy||!pending||!$('backup-confirm').checked)return;
 if(!confirm(t('Replace the included record groups in this browser? Other groups will not be changed.','이 파일에 포함된 기록 종류를 현재 브라우저에서 덮어쓸까요? 다른 기록 종류는 유지됩니다.')))return;
 lock(true);
 try{const n=restore(localStorage,pending.payload,pending.expected);discard();refresh();say(t('Restored '+n+' record groups. Reload other LifeMoment pages.','기록 '+n+'종류를 복원했습니다. 다른 LifeMoment 페이지를 새로고침하세요.'))}
 catch(e){discard();say(e.message==='changed'?t('Records changed since preview. Please preview again.','미리보기 이후 기록이 변경되었습니다. 다시 확인하세요.'):e.message==='rollback'?t('Storage error: rollback could not be guaranteed. Use your earlier backup.','저장 오류: 이전 기록 복구를 보장할 수 없습니다. 이전 백업 파일을 사용하세요.'):t('Restore failed. Previous records were kept or rolled back.','복원에 실패했습니다. 기존 기록은 유지 또는 되돌려졌습니다.'),true)}
 finally{lock(false)}
});
refresh();
if(!window.isSecureContext||!window.crypto?.subtle){lock(true);say(t('Open the official HTTPS website in a modern browser to use encryption.','최신 브라우저에서 공식 HTTPS 홈페이지를 열어 암호화를 사용하세요.'),true)}
})();
