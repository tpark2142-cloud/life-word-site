(() => {
'use strict';
const data=window.LifeMomentHistoryData,ko=document.documentElement.lang==='ko',t=(en,kr)=>ko?kr:en,$=x=>document.getElementById(x);
const categories=[['timeline','Biblical timeline','성경 역사 연대표'],['map','Bible study maps','성경 지리 지도'],['people','Bible characters','성경 인물 연구'],['books','66 Bible books','성경 66권 개요']];
let redrawMap=null;
let tab=new URLSearchParams(location.search).get('tab')||'map',mapGroup='ot',selected='',q='',filter='all',resizeObserver;
if(!categories.some(c=>c[0]===tab))tab='map';
const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
function refLabel(r){if(!ko)return r;const m=r.match(/^(.+?) (\d+)(?::(\d+)(?:-(\d+))?)?$/);if(!m)return r;const b=data.books.find(b=>b[0]===m[1]);return (b?b[1]:m[1])+' '+m[2]+'장'+(m[3]?' '+m[3]+(m[4]?'–'+m[4]:'')+'절':'')}
function refLink(r){const a=el('a',refLabel(r),'bh-ref');a.href=(ko?'/ko/bible-study.html':'/bible-study.html')+'?ref='+encodeURIComponent(r)+'&frame=study#reference-search';return a}
function refs(row){const div=el('div',undefined,'bh-refs');row.forEach(r=>div.append(refLink(r)));return div}
function action(text){const d=el('details',undefined,'bh-action rp-action-fold');d.open=false;d.append(el('summary',t('One Action to Take Today','오늘의 한 가지 실천')),el('p',text,'rp-action-text'));return d}
function para(parent,text,cls){parent.append(el('p',text,cls))}
function card(title){const a=el('article',undefined,'bh-card');a.append(el('h3',title));return a}
function heading(text,desc){const out=$('bh-content');out.append(el('h2',text),el('p',desc));return out}
function renderTimeline(){const out=heading(t('Bible history timeline','성경 역사 연대표'),t('Follow the biblical storyline. Early dates and some later chronologies are debated; broad periods are used rather than assigning unsupported exact years.','성경의 이야기 흐름을 따라 살펴보세요. 초기 연대 및 일부 역사 연대는 논의가 있어 단정적인 날짜 대신 큰 시대 구분을 사용합니다.'));
const list=el('div',undefined,'bh-timeline');data.timeline.forEach(r=>{const a=card(r[ko?1:0]);para(a,r[ko?3:2],'bh-meta');para(a,r[ko?5:4]);a.append(refs(r.slice(6)));list.append(a)});out.append(list)}
function filters(out,placeholder,groups,onChange){const bar=el('div',undefined,'bh-filters'),input=el('input');input.type='search';input.value=q;input.placeholder=placeholder;input.setAttribute('aria-label',placeholder);input.addEventListener('input',()=>{q=input.value;onChange()});
const select=el('select');select.setAttribute('aria-label',t('Filter by testament','구약·신약 선택'));for(const [id,en,kr] of groups){const o=el('option',t(en,kr));o.value=id;select.append(o)}select.value=filter;select.addEventListener('change',()=>{filter=select.value;onChange()});bar.append(input,select);out.append(bar)}
const options=[['all','All','전체'],['ot','Old Testament','구약'],['nt','New Testament','신약']];
function match(r){return r.join(' ').toLowerCase().includes(q.trim().toLowerCase())}
function renderBooks(){const out=heading(t('66 Bible books','성경 66권 개요'),t('Protestant canon: 39 Old Testament and 27 New Testament books. Authorship notes distinguish traditional attribution and uncertainty from what the text names. The summaries and applications are original study material.','개신교 성경 66권(구약 39권·신약 27권). 저자 정보는 본문에 명시된 내용, 전통적 견해와 불확실성을 구분합니다. 설명과 적용은 자체 작성한 연구 안내입니다.'));const count=el('p',undefined,'bh-meta'),list=el('div',undefined,'bh-grid');
function update(){list.replaceChildren();const found=data.books.filter((r,i)=>(filter==='all'||(i<39?'ot':'nt')===filter)&&match(r));count.textContent=t(found.length+' books',found.length+'권');found.forEach(r=>{const a=card(r[ko?1:0]);para(a,t(r[2]+' chapters',r[2]+'장'),'bh-meta');para(a,t('Author / attribution: ','저자 / 전통적 귀속: ')+r[ko?4:3]);para(a,r[ko?6:5]);a.append(refs([r[7]]),action(r[ko?9:8]));list.append(a)})}filters(out,t('Search a book or theme','성경 책 또는 핵심 주제 검색'),options,update);out.append(count,list);update()}
function renderPeople(){const out=heading(t('Bible characters','성경 인물 연구'),t('Explore key people and what their lives teach. Each study includes Scripture and one practical application.','주요 성경 인물을 살펴보세요. 관련 말씀과 한 가지 실천을 제공합니다.'));const count=el('p',undefined,'bh-meta'),list=el('div',undefined,'bh-grid');
function update(){list.replaceChildren();const found=data.people.filter(r=>(filter==='all'||r[2]===filter)&&match(r));count.textContent=t(found.length+' studies',found.length+'개 인물 연구');found.forEach(r=>{const a=card(r[ko?1:0]);para(a,r[ko?4:3]);a.append(refs(r.slice(5,7)),action(r[ko?8:7]));list.append(a)})}filters(out,t('Search a person or theme','성경 인물 또는 주제 검색'),options,update);out.append(count,list);update()}
const mapViews={ot:{label:['Old Testament lands','구약 시대 지역'],bounds:[26,49,28,39]},jesus:{label:['Jesus’ life & ministry','예수님의 생애와 사역'],bounds:[34.65,36.15,31.35,33.22]},paul:{label:['Paul & the early church','바울과 초대교회'],bounds:[10,40,30,43]}};
// Simplified coastline for orientation only, not an authoritative map or border.
const sea=[[[-6,36],[0,36],[8,37],[10,37.5],[12,37.2],[15,36.7],[20,36],[24,35.2],[27,34.8],[30,35.4],[32,35.2],[35,36],[35.8,35.1],[35.4,34],[35,33],[34.5,32],[34.2,31.4],[32.5,31.3],[30,31],[26,31.5],[22,32],[16,32.8],[10,34],[5,36],[-6,36]]];
function drawMap(view,places,map,keyList,detail){
 const canvas=map.querySelector('canvas'),w=map.clientWidth||640,h=map.clientHeight||400;
 // Draw even while the iframe is temporarily hidden; reflow when it becomes visible.
 const ratio=Math.min(window.devicePixelRatio||1,2);canvas.width=w*ratio;canvas.height=h*ratio;
 let ctx=null;try{ctx=canvas.getContext('2d')}catch(_){}
 if(ctx)ctx.scale(ratio,ratio);const [xmin,xmax,ymin,ymax]=view.bounds,pad=24;
 const pos=(lon,lat)=>[pad+(lon-xmin)/(xmax-xmin)*(w-2*pad),h-pad-(lat-ymin)/(ymax-ymin)*(h-2*pad)];
 if(ctx){
 ctx.fillStyle='#e7efdd';ctx.fillRect(0,0,w,h);
 function polygon(points,fill){ctx.beginPath();points.forEach(([lon,lat],i)=>{const [x,y]=pos(lon,lat);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
 if(mapGroup==='jesus'){
 polygon([[34,30],[34,34],[35.1,34],[35.1,33.2],[34.95,32.6],[34.65,32],[34.4,31.5],[34,31]],'#c8dee4');
 polygon([[35.52,32.93],[35.66,32.92],[35.67,32.78],[35.59,32.70],[35.52,32.77]],'#c8dee4');
 polygon([[35.45,31.85],[35.58,31.75],[35.57,31.45],[35.43,31.3],[35.36,31.5]],'#c8dee4');
 }else{sea.forEach(p=>polygon(p,'#c8dee4'))}
 ctx.strokeStyle='#a8bfb47f';ctx.fillStyle='#52685b';ctx.font='10px system-ui';const step=mapGroup==='jesus'?.5:5;
 for(let x=Math.ceil(xmin/step)*step;x<xmax;x+=step){const [px]=pos(x,ymin);ctx.beginPath();ctx.moveTo(px,0);ctx.lineTo(px,h);ctx.stroke();ctx.fillText(x+'°E',px+2,h-5)}
 for(let y=Math.ceil(ymin/step)*step;y<ymax;y+=step){const [,py]=pos(xmin,y);ctx.beginPath();ctx.moveTo(0,py);ctx.lineTo(w,py);ctx.stroke();ctx.fillText(y+'°N',4,py-3)}
 }
 map.classList.toggle('bh-map-no-canvas',!ctx);
 // Relocate crowded marker labels while retaining leader lines to geographical positions.
 const used=[];map.querySelectorAll('.bh-pin').forEach(n=>n.remove());
 places.forEach((r,i)=>{const [x,y]=pos(Number(r[4]),Number(r[3]));let ax=x,ay=y;
 const fits=(a,b)=>a>13&&a<w-13&&b>13&&b<h-13&&used.every(([u,v])=>Math.hypot(u-a,v-b)>29);
 if(!fits(ax,ay)){let found=false;for(let radius=30;radius<=90&&!found;radius+=20)for(let a=0;a<8&&!found;a++){const nx=x+radius*Math.cos(a*Math.PI/4),ny=y+radius*Math.sin(a*Math.PI/4);if(fits(nx,ny)){ax=nx;ay=ny;found=true}}}
 used.push([ax,ay]);if(ctx){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ax,ay);ctx.strokeStyle='#5a7866';ctx.stroke();ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fillStyle='#315f4f';ctx.fill();}
 const pin=el('button',String(i+1),'bh-pin');pin.type='button';pin.style.left=(ax/w*100)+'%';pin.style.top=(ay/h*100)+'%';pin.title=r[ko?1:0];pin.setAttribute('aria-label',r[ko?1:0]);pin.dataset.place=r[0];pin.setAttribute('aria-pressed',String(r[0]===selected));pin.addEventListener('click',()=>choosePlace(r,detail,map,keyList));map.append(pin)
 })
}
function choosePlace(r,detail,map,keyList){selected=r[0];detail.replaceChildren();const a=card(r[ko?1:0]);para(a,r[ko?6:5]);a.append(refs([r[7]]));detail.append(a);for(const b of [...map.querySelectorAll('.bh-pin'),...keyList.children])b.setAttribute('aria-pressed',String(b.dataset.place===selected))}
function renderMap(){
 const out=heading(t('Bible geography study maps','성경 지리 연구 지도'),t('Choose a region, then select a numbered marker or a place name. The diagrams plot approximate locations, with simplified water shapes and no modern borders. They are not navigation maps or exact travel routes.','지역을 선택한 뒤 번호 또는 지명을 누르세요. 대략적인 위치를 표시한 학습용 지도이며 수역을 단순화하고 현대 국경은 표시하지 않습니다. 길찾기나 정확한 이동 경로가 아닙니다.'));
 const switches=el('div',undefined,'rp-plan-options');for(const [id,v] of Object.entries(mapViews)){const b=el('button',t(...v.label));b.type='button';b.setAttribute('aria-pressed',String(id===mapGroup));b.addEventListener('click',()=>{mapGroup=id;selected='';render()});switches.append(b)}out.append(switches);
 const view=mapViews[mapGroup],places=data.places.filter(r=>r[2].split(',').includes(mapGroup)),map=el('div',undefined,'bh-map'),canvas=el('canvas'),keyList=el('div',undefined,'bh-map-key'),detail=el('div',undefined,'bh-map-detail');canvas.setAttribute('aria-hidden','true');map.setAttribute('role','group');map.setAttribute('aria-label',t(...view.label));map.append(canvas);out.append(map,keyList,detail);
 places.forEach((r,i)=>{const b=el('button',(i+1)+'. '+r[ko?1:0]);b.type='button';b.dataset.place=r[0];b.addEventListener('click',()=>choosePlace(r,detail,map,keyList));keyList.append(b)});
 choosePlace(places.find(r=>r[0]===selected)||places[0],detail,map,keyList);
 const draw=()=>{if(map.isConnected)drawMap(view,places,map,keyList,detail)};
 redrawMap=draw;draw();
 if(typeof requestAnimationFrame==='function')requestAnimationFrame(draw);
 if(typeof ResizeObserver==='function'){resizeObserver=new ResizeObserver(draw);resizeObserver.observe(map)}
 para(out,t('Location references: OpenBible.info Bible Geocoding (rounded coordinates; some identifications are debated).','위치 참고: OpenBible.info 성경 지명 자료 (대략적인 좌표; 일부 지명 비정에는 논의가 있습니다).'),'bh-map-caption');
 const a=card(t('Paul’s Missionary Journeys — existing study PDF','사도 바울의 전도 여행 — 기존 연구 PDF'));para(a,t('Read LifeMoment’s existing material in the site viewer.','LifeMoment 기존 자료를 홈페이지 내부 뷰어에서 읽으세요.'));const link=el('a',t('Open English PDF viewer','한글 PDF 뷰어 열기'),'bh-ref');link.href=ko?'/paul-missionary-journeys-ko.html':'/paul-missionary-journeys-en.html';a.append(link);out.append(a);
}
function render(){redrawMap=null;if(resizeObserver){resizeObserver.disconnect();resizeObserver=null}$('bh-content').replaceChildren();for(const b of $('bh-tabs').children)b.setAttribute('aria-pressed',String(b.dataset.tab===tab));({timeline:renderTimeline,map:renderMap,people:renderPeople,books:renderBooks})[tab]()}
function init(){
 $('bh-title').textContent=t('Bible History & Study Atlas','성경 역사와 지리·인물 연구');document.title=$('bh-title').textContent+' · LifeMoment';$('bh-home').href=ko?'/ko/':'/';$('bh-home').textContent=t('Home','홈페이지');$('bh-intro').textContent=t('Follow the biblical story, explore places and people, and study every book of the Bible.','성경의 역사적 흐름을 따라 지명과 인물을 살펴보고 성경 66권을 연구하세요.');$('bh-source-title').textContent=t('Further study & sources','참고 자료 및 더 깊은 연구');$('bh-source-note').textContent=t('Original LifeMoment summaries and applications. Consult the Bible passages and independent guides for further context. Links use the existing site viewer; external providers may restrict embedding.','LifeMoment의 자체 작성 요약과 적용 안내입니다. 관련 말씀과 독립적인 참고 자료를 통해 배경을 더 살펴보세요. 외부 제공 사이트는 프레임 표시를 제한할 수 있습니다.');
 if(ko){$('bh-source-ot').textContent='BibleProject — 구약 개요 (영문)';$('bh-source-nt').textContent='BibleProject — 신약 개요 (영문)';$('bh-source-geo').textContent='OpenBible.info — 성경 지명 자료 (영문)'}
 for(const c of categories){const b=el('button',c[ko?2:1]);b.type='button';b.dataset.tab=c[0];b.addEventListener('click',()=>{tab=c[0];q='';filter='all';render()});$('bh-tabs').append(b)}render()
}
window.addEventListener('resize',()=>redrawMap?.());
window.addEventListener('pageshow',()=>redrawMap?.());
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
