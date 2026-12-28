import * as pdfjs from '../vendor/pdfjs/pdf.min.mjs';
pdfjs.GlobalWorkerOptions.workerSrc=new URL('../vendor/pdfjs/pdf.worker.min.mjs',import.meta.url).href;
const $=id=>document.getElementById(id);
const ko=document.documentElement.lang==='ko';
const txt=ko?{loading:'PDF를 불러오는 중입니다…',render:'페이지 표시 중…',error:'PDF를 표시하지 못했습니다. 인터넷 연결을 확인하고 다시 시도하세요.',page:'페이지',of:' / ',zoom:'확대'}:{loading:'Loading PDF…',render:'Rendering page…',error:'The PDF could not be displayed. Check your connection and try again.',page:'Page',of:' / ',zoom:'Zoom'};
const canvas=$('pdf-canvas'), wrap=$('pdf-wrap'), status=$('pdf-status'), prev=$('pdf-prev'), next=$('pdf-next'), pageInput=$('pdf-page'), zoomOut=$('pdf-zoom-out'), zoomIn=$('pdf-zoom-in'), fit=$('pdf-fit');
const url=document.body.dataset.pdf;
let doc=null,page=1,zoom=1,task=null,request=0,timeout;
function buttons(){
 const busy=!doc;
 prev.disabled=busy||page<=1;next.disabled=busy||page>=doc.numPages;
 pageInput.disabled=busy;zoomOut.disabled=busy||zoom<=1;zoomIn.disabled=busy||zoom>=3;fit.disabled=busy||zoom===1;
 $('pdf-total').textContent=doc?txt.of+doc.numPages:'';
 pageInput.value=page;pageInput.max=doc?doc.numPages:1;
}
async function render(){
 if(!doc)return;
 const seq=++request;if(task){try{task.cancel();await task.promise}catch(_){ }task=null}
 status.textContent=txt.render;
 try{
  const p=await doc.getPage(page);if(seq!==request)return;
  const base=p.getViewport({scale:1}),width=Math.max(200,Math.min(wrap.clientWidth-20,1100))*zoom,view=p.getViewport({scale:width/base.width});
  const ratio=Math.min(window.devicePixelRatio||1,2,Math.sqrt(12000000/(view.width*view.height)));
  canvas.width=Math.round(view.width*ratio);canvas.height=Math.round(view.height*ratio);
  canvas.style.width=view.width+'px';canvas.style.height=view.height+'px';
  canvas.setAttribute('aria-label',txt.page+' '+page+txt.of+doc.numPages);
  task=p.render({canvasContext:canvas.getContext('2d'),viewport:view,transform:[ratio,0,0,ratio,0,0]});
  await task.promise;if(seq!==request)return;
  status.textContent=txt.page+' '+page+txt.of+doc.numPages;
  task=null;
 }catch(e){if(seq===request&&e.name!=='RenderingCancelledException')status.textContent=txt.error}
}
function go(n){if(!doc)return;page=Math.max(1,Math.min(doc.numPages,Number.isFinite(n)?Math.round(n):page));buttons();wrap.scrollTo(0,0);render()}
prev.onclick=()=>go(page-1);next.onclick=()=>go(page+1);
pageInput.onchange=()=>go(Number(pageInput.value));
zoomIn.onclick=()=>{zoom=Math.min(3,zoom+.25);buttons();render()};
zoomOut.onclick=()=>{zoom=Math.max(1,zoom-.25);buttons();render()};
fit.onclick=()=>{zoom=1;buttons();render()};
window.addEventListener('resize',()=>{clearTimeout(timeout);timeout=setTimeout(render,180)});
document.getElementById('pdf-back').addEventListener('click',function(e){if(window.parent!==window){e.preventDefault();window.parent.postMessage({type:'lifemoment-mission-close'},location.origin)}});
buttons();status.textContent=txt.loading;
try{doc=await pdfjs.getDocument({url,isEvalSupported:false}).promise;buttons();await render()}catch(e){status.textContent=txt.error;document.getElementById('pdf-download').hidden=false}
