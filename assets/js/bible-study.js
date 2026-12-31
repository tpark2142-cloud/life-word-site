/* LifeMoment Phase 1: reference search and private device-only reading tools. */
(() => {
'use strict';
const books = [
['Genesis','창세기','Gen,Ge,창',50],['Exodus','출애굽기','Exod,Ex,출',40],['Leviticus','레위기','Lev,Le,레',27],['Numbers','민수기','Num,Nu,민',36],['Deuteronomy','신명기','Deut,Dt,신',34],['Joshua','여호수아','Josh,Jos,수',24],['Judges','사사기','Judg,Jdg,삿',21],['Ruth','룻기','Ru,룻',4],['1 Samuel','사무엘상','1 Sam,1 Sa,삼상',31],['2 Samuel','사무엘하','2 Sam,2 Sa,삼하',24],['1 Kings','열왕기상','1 Kgs,1 Ki,왕상',22],['2 Kings','열왕기하','2 Kgs,2 Ki,왕하',25],['1 Chronicles','역대상','1 Chr,1 Ch,대상',29],['2 Chronicles','역대하','2 Chr,2 Ch,대하',36],['Ezra','에스라','Ezr,스',10],['Nehemiah','느헤미야','Neh,Ne,느',13],['Esther','에스더','Est,에',10],['Job','욥기','Jb,욥',42],['Psalm','시편','Psalms,Ps,Psa,시',150],['Proverbs','잠언','Prov,Pr,잠',31],['Ecclesiastes','전도서','Eccl,Ecc,전',12],['Song of Solomon','아가','Song of Songs,Song,Sos,아',8],['Isaiah','이사야','Isa,Is,사',66],['Jeremiah','예레미야','Jer,Je,렘',52],['Lamentations','예레미야애가','Lam,애',5],['Ezekiel','에스겔','Ezek,Eze,겔',48],['Daniel','다니엘','Dan,Da,단',12],['Hosea','호세아','Hos,호',14],['Joel','요엘','Joe,욜',3],['Amos','아모스','Am,암',9],['Obadiah','오바댜','Obad,Ob,옵',1],['Jonah','요나','Jon,욘',4],['Micah','미가','Mic,미',7],['Nahum','나훔','Nah,나',3],['Habakkuk','하박국','Hab,합',3],['Zephaniah','스바냐','Zeph,습',3],['Haggai','학개','Hag,학',2],['Zechariah','스가랴','Zech,슥',14],['Malachi','말라기','Mal,말',4],['Matthew','마태복음','Matt,Mt,마',28],['Mark','마가복음','Mk,Mrk,막',16],['Luke','누가복음','Lk,Luk,눅',24],['John','요한복음','Jn,Jhn,요',21],['Acts','사도행전','Ac,행',28],['Romans','로마서','Rom,Ro,롬',16],['1 Corinthians','고린도전서','1 Cor,1 Co,고전',16],['2 Corinthians','고린도후서','2 Cor,2 Co,고후',13],['Galatians','갈라디아서','Gal,갈',6],['Ephesians','에베소서','Eph,엡',6],['Philippians','빌립보서','Phil,Php,빌',4],['Colossians','골로새서','Col,골',4],['1 Thessalonians','데살로니가전서','1 Thess,1 Th,살전',5],['2 Thessalonians','데살로니가후서','2 Thess,2 Th,살후',3],['1 Timothy','디모데전서','1 Tim,1 Ti,딤전',6],['2 Timothy','디모데후서','2 Tim,2 Ti,딤후',4],['Titus','디도서','Tit,딛',3],['Philemon','빌레몬서','Phlm,Phm,몬',1],['Hebrews','히브리서','Heb,히',13],['James','야고보서','Jas,Jm,약',5],['1 Peter','베드로전서','1 Pet,1 Pe,벧전',5],['2 Peter','베드로후서','2 Pet,2 Pe,벧후',3],['1 John','요한일서','1 Jn,1 Jhn,요일',5],['2 John','요한이서','2 Jn,2 Jhn,요이',1],['3 John','요한삼서','3 Jn,3 Jhn,요삼',1],['Jude','유다서','Jud,유',1],['Revelation','요한계시록','Rev,Re,계',22]];
const ko=()=>/^ko/i.test(document.documentElement.lang);
const t=(en,kr)=>ko()?kr:en;
const base=()=>ko()?'/ko/bible-study.html':'/bible-study.html';
const norm=s=>s.toLowerCase().replace(/[\s.]/g,'');
const aliases=new Map();books.forEach((b,i)=>[b[0],b[1],...b[2].split(',')].forEach(x=>aliases.set(norm(x),i)));
function parse(value){
 const s=String(value||'').trim().replace(/[–—~～]/g,'-').replace(/\s*(?:\((?:KJV|ESV|KLB|NIV|개역개정|개역한글)\)|(?:KJV|ESV|KLB|NIV))\s*$/i,'').replace(/(\d)\s*장\s*(?=\d)/g,'$1:').replace(/\s*[장절]/g,'').replace(/\s*:\s*/g,':').replace(/\s*-\s*/g,'-');
 const m=s.match(/^(.+?)\s*(\d{1,3})(?::(\d{1,3})(?:-(\d{1,3}))?)?$/);
 if(!m)return null;
 const i=aliases.get(norm(m[1]));if(i===undefined)return null;
 const chapter=Number(m[2]),start=m[3]?Number(m[3]):null,end=m[4]?Number(m[4]):start;
 if(chapter<1||chapter>books[i][3]||start!==null&&(start<1||end<start))return null;
 return {i,chapter,start,end};
}
function format(r,k=false){if(k)return books[r.i][1]+' '+r.chapter+'장'+(r.start===null?'':' '+r.start+(r.end!==r.start?'–'+r.end:'')+'절');return books[r.i][0]+' '+r.chapter+(r.start===null?'':':'+r.start+(r.end!==r.start?'-'+r.end:''))}
const key='lifemoment.favoriteReferences.v1',sizeKey='lifemoment.readingSize.v1';
function getSaved(){try{const a=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(a)?[...new Set(a.filter(x=>typeof x==='string'&&parse(x)))]:[]}catch(_){return []}}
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
function ui(){
 const existing=document.querySelector('.phase1-sidebar-tools');if(existing)existing.remove();
 const group=document.querySelector('.sidebar .sb-group,.site-sidebar .site-nav');
 if(group){const wrap=el('div','','phase1-sidebar-tools');wrap.append(link(t('▤  Bible Study Center','▤  성경 연구 센터'),base(),'phase1-nav-link'),link(t('☆  My Favorite Verses','☆  즐겨찾는 말씀'),base()+'#favorites','phase1-nav-link'));controls(wrap);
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
 function search(raw){out.replaceChildren();const q=parse(raw);currentRef=q;if(!q){out.append(el('p',t('Enter a valid book and chapter, with an optional verse or verse range. Example: John 3:16 or Psalm 23.','성경 이름과 장, 선택적으로 절이나 절 범위를 입력하세요. 예: 요한복음 3:16 또는 시편 23.'),'phase1-message'));return;}
 input.value=format(q,ko());out.append(el('h3',format(q,ko())));
 const all=new Map();
 for(const row of window.LifeMomentSanctuaryDaily?.entries||[]){const r=parse(row[0]),value=row[ko()?4:3];if(r&&typeof value==='string'&&value.trim()&&(!ko()||/[가-힣]/.test(value)))all.set(format(r),{r,value});}
 if(!ko()&&typeof DB!=='undefined')for(const group of DB)for(const v of group.verses||[]){const r=parse(v.r);if(r&&v.kjv&&!all.has(format(r)))all.set(format(r),{r,value:v.kjv});}
 const found=[...all.values()].filter(({r})=>r.i===q.i&&r.chapter===q.chapter&&(q.start===null||r.start!==null&&r.start<=q.end&&r.end>=q.start)).sort((a,b)=>(a.r.start||0)-(b.r.start||0));
 if(found.length){out.append(el('p',t('Matching selections from the existing LifeMoment Bible library (KJV). These selections may not contain the entire requested passage.','기존 LifeMoment 성경 자료에서 찾은 말씀입니다. 요청한 범위 전체가 포함되지 않을 수 있습니다.'),'phase1-message'));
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
function init(){ui();study();document.addEventListener('click',intercept,true);document.addEventListener('keydown',intercept,true);window.addEventListener('lifeword:languagechange',ui);let l=document.documentElement.lang;new MutationObserver(()=>{if(l!==document.documentElement.lang){l=document.documentElement.lang;ui()}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
