/* LifeMoment Phase 1: reference search and private device-only reading tools. */
(() => {
'use strict';
const books = [
['Genesis','창세기','Gen,Ge,창',50],['Exodus','출애굽기','Exod,Ex,출',40],['Leviticus','레위기','Lev,Le,레',27],['Numbers','민수기','Num,Nu,민',36],['Deuteronomy','신명기','Deut,Dt,신',34],['Joshua','여호수아','Josh,Jos,수',24],['Judges','사사기','Judg,Jdg,삿',21],['Ruth','룻기','Ru,룻',4],['1 Samuel','사무엘상','1 Sam,1 Sa,삼상',31],['2 Samuel','사무엘하','2 Sam,2 Sa,삼하',24],['1 Kings','열왕기상','1 Kgs,1 Ki,왕상',22],['2 Kings','열왕기하','2 Kgs,2 Ki,왕하',25],['1 Chronicles','역대상','1 Chr,1 Ch,대상',29],['2 Chronicles','역대하','2 Chr,2 Ch,대하',36],['Ezra','에스라','Ezr,스',10],['Nehemiah','느헤미야','Neh,Ne,느',13],['Esther','에스더','Est,에',10],['Job','욥기','Jb,욥',42],['Psalm','시편','Psalms,Ps,Psa,시',150],['Proverbs','잠언','Prov,Pr,잠',31],['Ecclesiastes','전도서','Eccl,Ecc,전',12],['Song of Solomon','아가','Song of Songs,Song,Sos,아',8],['Isaiah','이사야','Isa,Is,사',66],['Jeremiah','예레미야','Jer,Je,렘',52],['Lamentations','예레미야애가','Lam,애',5],['Ezekiel','에스겔','Ezek,Eze,겔',48],['Daniel','다니엘','Dan,Da,단',12],['Hosea','호세아','Hos,호',14],['Joel','요엘','Joe,욜',3],['Amos','아모스','Am,암',9],['Obadiah','오바댜','Obad,Ob,옵',1],['Jonah','요나','Jon,욘',4],['Micah','미가','Mic,미',7],['Nahum','나훔','Nah,나',3],['Habakkuk','하박국','Hab,합',3],['Zephaniah','스바냐','Zeph,습',3],['Haggai','학개','Hag,학',2],['Zechariah','스가랴','Zech,슥',14],['Malachi','말라기','Mal,말',4],['Matthew','마태복음','Matt,Mt,마',28],['Mark','마가복음','Mk,Mrk,막',16],['Luke','누가복음','Lk,Luk,눅',24],['John','요한복음','Jn,Jhn,요',21],['Acts','사도행전','Ac,행',28],['Romans','로마서','Rom,Ro,롬',16],['1 Corinthians','고린도전서','1 Cor,1 Co,고전',16],['2 Corinthians','고린도후서','2 Cor,2 Co,고후',13],['Galatians','갈라디아서','Gal,갈',6],['Ephesians','에베소서','Eph,엡',6],['Philippians','빌립보서','Phil,Php,빌',4],['Colossians','골로새서','Col,골',4],['1 Thessalonians','데살로니가전서','1 Thess,1 Th,살전',5],['2 Thessalonians','데살로니가후서','2 Thess,2 Th,살후',3],['1 Timothy','디모데전서','1 Tim,1 Ti,딤전',6],['2 Timothy','디모데후서','2 Tim,2 Ti,딤후',4],['Titus','디도서','Tit,딛',3],['Philemon','빌레몬서','Phlm,Phm,몬',1],['Hebrews','히브리서','Heb,히',13],['James','야고보서','Jas,Jm,약',5],['1 Peter','베드로전서','1 Pet,1 Pe,벧전',5],['2 Peter','베드로후서','2 Pet,2 Pe,벧후',3],['1 John','요한일서','1 Jn,1 Jhn,요일',5],['2 John','요한이서','2 Jn,2 Jhn,요이',1],['3 John','요한삼서','3 Jn,3 Jhn,요삼',1],['Jude','유다서','Jud,유',1],['Revelation','요한계시록','Rev,Re,계',22]];
// Verse counts from the existing KJV 1769 audit dataset; 66 books, 1,189 chapters.
const verseCounts=[[31,25,24,26,32,22,24,22,29,32,32,20,18,24,21,16,27,33,38,18,34,24,20,67,34,35,46,22,35,43,55,32,20,31,29,43,36,30,23,23,57,38,34,34,28,34,31,22,33,26],[22,25,22,31,23,30,25,32,35,29,10,51,22,31,27,36,16,27,25,26,36,31,33,18,40,37,21,43,46,38,18,35,23,35,35,38,29,31,43,38],[17,16,17,35,19,30,38,36,24,20,47,8,59,57,33,34,16,30,37,27,24,33,44,23,55,46,34],[54,34,51,49,31,27,89,26,23,36,35,16,33,45,41,50,13,32,22,29,35,41,30,25,18,65,23,31,40,16,54,42,56,29,34,13],[46,37,29,49,33,25,26,20,29,22,32,32,18,29,23,22,20,22,21,20,23,30,25,22,19,19,26,68,29,20,30,52,29,12],[18,24,17,24,15,27,26,35,27,43,23,24,33,15,63,10,18,28,51,9,45,34,16,33],[36,23,31,24,31,40,25,35,57,18,40,15,25,20,20,31,13,31,30,48,25],[22,23,18,22],[28,36,21,22,12,21,17,22,27,27,15,25,23,52,35,23,58,30,24,42,15,23,29,22,44,25,12,25,11,31,13],[27,32,39,12,25,23,29,18,13,19,27,31,39,33,37,23,29,33,43,26,22,51,39,25],[53,46,28,34,18,38,51,66,28,29,43,33,34,31,34,34,24,46,21,43,29,53],[18,25,27,44,27,33,20,29,37,36,21,21,25,29,38,20,41,37,37,21,26,20,37,20,30],[54,55,24,43,26,81,40,40,44,14,47,40,14,17,29,43,27,17,19,8,30,19,32,31,31,32,34,21,30],[17,18,17,22,14,42,22,18,31,19,23,16,22,15,19,14,19,34,11,37,20,12,21,27,28,23,9,27,36,27,21,33,25,33,27,23],[11,70,13,24,17,22,28,36,15,44],[11,20,32,23,19,19,73,18,38,39,36,47,31],[22,23,15,17,14,14,10,17,32,3],[22,13,26,21,27,30,21,22,35,22,20,25,28,22,35,22,16,21,29,29,34,30,17,25,6,14,23,28,25,31,40,22,33,37,16,33,24,41,30,24,34,17],[6,12,8,8,12,10,17,9,20,18,7,8,6,7,5,11,15,50,14,9,13,31,6,10,22,12,14,9,11,12,24,11,22,22,28,12,40,22,13,17,13,11,5,26,17,11,9,14,20,23,19,9,6,7,23,13,11,11,17,12,8,12,11,10,13,20,7,35,36,5,24,20,28,23,10,12,20,72,13,19,16,8,18,12,13,17,7,18,52,17,16,15,5,23,11,13,12,9,9,5,8,28,22,35,45,48,43,13,31,7,10,10,9,8,18,19,2,29,176,7,8,9,4,8,5,6,5,6,8,8,3,18,3,3,21,26,9,8,24,13,10,7,12,15,21,10,20,14,9,6],[33,22,35,27,23,35,27,36,18,32,31,28,25,35,33,33,28,24,29,30,31,29,35,34,28,28,27,28,27,33,31],[18,26,22,16,20,12,29,17,18,20,10,14],[17,17,11,16,16,13,13,14],[31,22,26,6,30,13,25,22,21,34,16,6,22,32,9,14,14,7,25,6,17,25,18,23,12,21,13,29,24,33,9,20,24,17,10,22,38,22,8,31,29,25,28,28,25,13,15,22,26,11,23,15,12,17,13,12,21,14,21,22,11,12,19,12,25,24],[19,37,25,31,31,30,34,22,26,25,23,17,27,22,21,21,27,23,15,18,14,30,40,10,38,24,22,17,32,24,40,44,26,22,19,32,21,28,18,16,18,22,13,30,5,28,7,47,39,46,64,34],[22,22,66,22,22],[28,10,27,17,17,14,27,18,11,22,25,28,23,23,8,63,24,32,14,49,32,31,49,27,17,21,36,26,21,26,18,32,33,31,15,38,28,23,29,49,26,20,27,31,25,24,23,35],[21,49,30,37,31,28,28,27,27,21,45,13],[11,23,5,19,15,11,16,14,17,15,12,14,16,9],[20,32,21],[15,16,15,13,27,14,17,14,15],[21],[17,10,10,11],[16,13,12,13,15,16,20],[15,13,19],[17,20,19],[18,15,20],[15,23],[21,13,10,14,11,15,14,23,17,12,17,14,9,21],[14,17,18,6],[25,23,17,25,48,34,29,34,38,42,30,50,58,36,39,28,27,35,30,34,46,46,39,51,46,75,66,20],[45,28,35,41,43,56,37,38,50,52,33,44,37,72,47,20],[80,52,38,44,39,49,50,56,62,42,54,59,35,35,32,31,37,43,48,47,38,71,56,53],[51,25,36,54,47,71,53,59,41,42,57,50,38,31,27,33,26,40,42,31,25],[26,47,26,37,42,15,60,40,43,48,30,25,52,28,41,40,34,28,41,38,40,30,35,27,27,32,44,31],[32,29,31,25,21,23,25,39,33,21,36,21,14,23,33,27],[31,16,23,21,13,20,40,13,27,33,34,31,13,40,58,24],[24,17,18,18,21,18,16,24,15,18,33,21,14],[24,21,29,31,26,18],[23,22,21,32,33,24],[30,30,21,23],[29,23,25,18],[10,20,13,18,28],[12,17,18],[20,15,16,16,25,21],[18,26,17,22],[16,15,15],[25],[14,18,19,16,14,20,28,13,28,39,40,29,25],[27,26,18,17,20],[25,25,22,19,14],[21,22,18],[10,29,24,21,21],[13],[14],[25],[20,29,22,11,14,17,17,13,21,11,19,17,18,20,8,21,18,24,21,15,27,21]];
const ko=()=>/^ko/i.test(document.documentElement.lang);
const t=(en,kr)=>ko()?kr:en;
const base=()=>ko()?'/ko/bible-study.html':'/bible-study.html';
const norm=s=>s.toLowerCase().replace(/[\s.]/g,'');
const aliases=new Map();books.forEach((b,i)=>[b[0],b[1],...b[2].split(',')].forEach(x=>aliases.set(norm(x),i)));
function parse(value){
 const s=String(value||'').normalize('NFKC').trim().replace(/[–—−~～]/g,'-').replace(/\s*(?:\((?:KJV|ESV|KLB|NIV|개역개정|개역한글)\)|(?:KJV|ESV|KLB|NIV))\s*$/i,'').replace(/(\d)\s*(?:장|편)\s*(?=\d)/g,'$1:').replace(/(\d)\s*[장편절]/g,'$1').replace(/\s*:\s*/g,':').replace(/\s*-\s*/g,'-');
 const m=s.match(/^(.+?)\s*(\d{1,3})(?::(\d{1,3})(?:-(\d{1,3}))?)?$/);
 if(!m)return null;
 const i=aliases.get(norm(m[1]));if(i===undefined)return null;
 let chapter=Number(m[2]),start=m[3]?Number(m[3]):null,end=m[4]?Number(m[4]):start;
 // A single-chapter book may be cited as Jude 5 (= Jude 1:5).
 if(books[i][3]===1&&chapter>1&&start===null&&!/[장편]/.test(value)){start=end=chapter;chapter=1;}
 if(chapter<1||chapter>books[i][3]||start!==null&&(start<1||end<start||end>verseCounts[i][chapter-1]))return null;
 return {i,chapter,start,end};
}
function format(r,k=false){if(k)return books[r.i][1]+' '+r.chapter+'장'+(r.start===null?'':' '+r.start+(r.end!==r.start?'–'+r.end:'')+'절');return books[r.i][0]+' '+r.chapter+(r.start===null?'':':'+r.start+(r.end!==r.start?'-'+r.end:''))}
const key='lifemoment.favoriteReferences.v1',sizeKey='lifemoment.readingSize.v1';
function getSaved(){try{const a=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(a)?[...new Set(a.filter(x=>typeof x==='string'&&parse(x)).map(x=>format(parse(x))))]:[]}catch(_){return []}}
function has(r){return getSaved().includes(format(r))}
function toggle(r){const ref=format(r),a=getSaved(),idx=a.indexOf(ref);if(idx>=0)a.splice(idx,1);else a.unshift(ref);
 try{localStorage.setItem(key,JSON.stringify(a));window.dispatchEvent(new Event('lifemoment:favoriteschange'));return true}catch(_){alert(t('Private storage is unavailable in this browser.','브라우저의 개인 저장 공간을 사용할 수 없습니다.'));return false}}
function favorite(button,refs){const valid=[...new Map(refs.map(parse).filter(Boolean).map(r=>[format(r),r])).values()];const r=valid.length===1?valid[0]:null;
 button.hidden=!r;if(!r){button.onclick=null;return;}
 const saved=has(r),label=saved?t('★ Saved','★ 저장됨'):t('☆ Save verse','☆ 말씀 저장');
 if(button.textContent!==label)button.textContent=label;button.setAttribute('aria-pressed',String(saved));button.title=format(r,ko());button.onclick=()=>toggle(r);}
window.LifeMomentStudy={parse,format,favorite,has,toggle,getSaved};
function el(tag,text,cls){let e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e}
function link(text,href,cls){const a=el('a',text,cls);a.href=href;return a}
function gateway(r,version){return 'https://www.biblegateway.com/passage/?'+new URLSearchParams({search:format(r),version}).toString()}
function setSize(s){if(!['standard','large','extra'].includes(s))s='standard';document.documentElement.dataset.readingSize=s;
 try{localStorage.setItem(sizeKey,s)}catch(_){};document.querySelectorAll('[data-reading-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.readingChoice===s)))}
function controls(container){const div=el('div','','phase1-size');div.setAttribute('role','group');div.append(el('span',t('Reading text size','말씀 글자 크기')));div.setAttribute('aria-label',t('Reading text size','말씀 글자 크기'));
 [['standard','A','기본','Standard'],['large','A+','크게','Large'],['extra','A++','아주 크게','Extra large']].forEach(([v,txt,kr,en])=>{const b=el('button',txt);b.type='button';b.dataset.readingChoice=v;b.title=t(en,kr);b.setAttribute('aria-label',t(en,kr));b.onclick=()=>setSize(v);div.append(b)});container.append(div)}
// Do not use the sb-link class on dynamic tools: older bilingual pages translate their
// original sidebar links by index. A separate icon/text grid keeps the same alignment.
function sidebarTool(icon,label,href){
 const a=link('',href,'phase1-nav-link');
 const symbol=el('span',icon,'phase1-nav-icon');symbol.setAttribute('aria-hidden','true');
 a.append(symbol,el('span',label,'phase1-nav-text'));
 return a;
}
function renameSearchGroup(){
 const heading=document.querySelector('.sidebar .sb-group > .sb-group-label');
 if(!heading||!['Bible Search','성경 검색','Scripture & Faith','말씀과 신앙'].includes(heading.textContent.trim()))return;
 const label=t('Scripture & Faith','말씀과 신앙');
 if(heading.textContent!==label)heading.textContent=label;
}
function ui(){
 renameSearchGroup();
 const existing=document.querySelector('.phase1-sidebar-tools');if(existing)existing.remove();
 const group=document.querySelector('.sidebar .sb-group,.site-sidebar .site-nav');
 if(group){const wrap=el('div','','phase1-sidebar-tools');wrap.append(sidebarTool('▤',t('Bible Study Center','성경 연구 센터'),base()),sidebarTool('☆',t('My Favorite Verses','즐겨찾는 말씀'),base()+'#favorites'));controls(wrap);
 const search=group.querySelector('.sb-link[href*="#home-start"]');if(search)search.after(wrap);else group.append(wrap);}
 const hero=document.querySelector('.hero-search');
 if(hero){let c=hero.querySelector('.phase1-hero-link');if(!c){c=el('div','','phase1-hero-link');hero.append(c)}
 c.replaceChildren(link(t('Search by Bible reference (e.g. John 3:16)','성경 구절로 직접 검색 (예: 요한복음 3:16)'),base()+'#reference-search'));}
 const bar=document.querySelector('#study-reading-size');if(bar&&!bar.children.length)controls(bar);
 let size='standard';try{size=localStorage.getItem(sizeKey)||size}catch(_){};setSize(size);
}
function intercept(e){const input=document.querySelector('#hero-input');if(!input)return;const isClick=e.type==='click'&&e.target.closest('.hero-search .go'),isEnter=e.type==='keydown'&&e.target===input&&e.key==='Enter'&&!e.isComposing;if(!isClick&&!isEnter)return;const ref=parse(input.value);if(ref){e.preventDefault();e.stopImmediatePropagation();location.href=base()+'?ref='+encodeURIComponent(format(ref))+'#reference-search'}}
function study(){
 const form=document.querySelector('#reference-form');if(!form)return;
 const input=document.querySelector('#reference-input'),out=document.querySelector('#reference-results'),list=document.querySelector('#favorite-list');
 const chooser=document.querySelector('#reference-book');books.forEach((b,i)=>{const o=el('option',b[ko()?1:0]);o.value=i;chooser.append(o)});
 let currentRef=null;
 const ch=document.querySelector('#reference-chapter');chooser.addEventListener('change',()=>{ch.max=books[Number(chooser.value)][3];ch.value=1});
 document.querySelector('#reference-choose').addEventListener('click',()=>{const n=Number(ch.value),v=document.querySelector('#reference-verse').value.trim();input.value=books[Number(chooser.value)][ko()?1:0]+' '+n+(v?':'+v:'');form.requestSubmit()});
 function search(raw){out.replaceChildren();const q=parse(raw);currentRef=q;if(!q){out.append(el('p',t('Enter an existing Bible chapter or verse (KJV numbering). Example: John 3:16, Romans 8:38-39 or Psalm 23.','실제로 존재하는 성경 장·절을 입력하세요(KJV 장절 기준). 예: 요한복음 3:16, 로마서 8:38-39, 시편 23장.'),'phase1-message'));return;}
 input.value=format(q,ko());out.append(el('h3',format(q,ko())));
 const all=new Map();
 for(const row of window.LifeMomentSanctuaryDaily?.entries||[]){const r=parse(row[0]),value=row[ko()?4:3];if(r&&typeof value==='string'&&value.trim()&&(!ko()||/[가-힣]/.test(value)))all.set(format(r),{r,value});}
 if(!ko()&&typeof DB!=='undefined')for(const group of DB)for(const v of group.verses||[]){const r=parse(v.r);if(r&&v.kjv&&!all.has(format(r)))all.set(format(r),{r,value:v.kjv});}
 const found=[...all.values()].filter(({r})=>r.i===q.i&&r.chapter===q.chapter&&(q.start===null||r.start!==null&&r.start<=q.end&&r.end>=q.start)).sort((a,b)=>(a.r.start||0)-(b.r.start||0));
 if(found.length){out.append(el('p',t('Matching selections from the existing LifeMoment Bible library (KJV). These selections may not contain the entire requested passage.','LifeMoment 기존 한글 참고 말씀입니다. 공식 번역본 전체와 대조한 본문은 아니며 요청한 구절의 일부일 수 있습니다. 아래 전체 말씀 링크에서 확인하세요.'),'phase1-message'));
 found.forEach(({r,value})=>{const card=el('section','','card verse');card.append(el('blockquote',value),el('p',format(r,ko()),'ref'));out.append(card)});}
 else out.append(el('p',t('This passage is not in the existing LifeMoment selections. Read the requested passage using the official link below.','기존 LifeMoment 말씀 자료에 없는 구절입니다. 아래 공식 링크에서 요청한 말씀을 읽으세요.'),'phase1-message'));
 const actions=el('div','','phase1-actions');actions.append(link(t('Read the full passage (KJV) · external','전체 말씀 읽기 (KLB 현대인의 성경) · 외부 사이트'),gateway(q,ko()?'KLB':'KJV'),'phase1-button'),link(t('Compare KJV & KLB · external','영어·한글 성경 비교 (KJV / KLB) · 외부 사이트'),gateway(q,'KJV;KLB'),'phase1-button'));
 const b=el('button');b.type='button';favorite(b,[format(q)]);b.className='phase1-button';actions.append(b);out.append(actions);
 const url=new URL(location.href);url.searchParams.set('ref',format(q));history.replaceState(null,'',url.pathname+url.search+url.hash);
 }
 function renderSaved(){list.replaceChildren();const saved=getSaved();if(!saved.length){list.append(el('p',t('No saved verses yet. Use ☆ Save verse next to a Bible passage.','저장된 말씀이 없습니다. 성경 구절 옆의 ☆ 말씀 저장을 누르세요.')));return}
 saved.forEach(x=>{const r=parse(x),row=el('div','','phase1-favorite-row');const a=link(format(r,ko()),base()+'?ref='+encodeURIComponent(x)+'#reference-search');const b=el('button',t('Remove','삭제'));b.type='button';b.setAttribute('aria-label',t('Remove ','삭제 ')+format(r,ko()));b.onclick=()=>toggle(r);row.append(a,b);list.append(row)})}
 form.addEventListener('submit',e=>{e.preventDefault();search(input.value)});window.addEventListener('lifemoment:favoriteschange',()=>{renderSaved(); const b=out.querySelector('.phase1-actions button');if(b&&currentRef)favorite(b,[format(currentRef)])});window.addEventListener('storage',e=>{if(e.key===key){renderSaved();const b=out.querySelector('.phase1-actions button');if(b&&currentRef)favorite(b,[format(currentRef)])}if(e.key===sizeKey)setSize(e.newValue)});
 renderSaved();const q=new URLSearchParams(location.search).get('ref');if(q)search(q);
 // Keep the requested reference and the current section when switching language.
 document.querySelectorAll('.scripture-language-float a').forEach(a=>a.addEventListener('click',()=>{const r=currentRef,u=new URL(a.href);if(r)u.searchParams.set('ref',format(r));u.hash=location.hash;a.href=u.href}));
}
function init(){ui();study();
 const heading=document.querySelector('.sidebar .sb-group > .sb-group-label');
 if(heading)new MutationObserver(renameSearchGroup).observe(heading,{childList:true,characterData:true,subtree:true});
 document.addEventListener('click',intercept,true);document.addEventListener('keydown',intercept,true);window.addEventListener('lifeword:languagechange',ui);let l=document.documentElement.lang;new MutationObserver(()=>{if(l!==document.documentElement.lang){l=document.documentElement.lang;ui()}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
