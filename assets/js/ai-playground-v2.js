(() => {
  'use strict';
  const root = document.getElementById('ap-workspace');
  if (!root) return;
  const $ = id => document.getElementById(id);
  // Single bilingual catalog: key, name, categories, URL, English, Korean.
  const tools = [
    ['chatgpt','ChatGPT',['ask','write'],'https://chatgpt.com/','Everyday questions, writing and explanations','일상 질문, 글쓰기, 쉬운 설명'],
    ['gemini','Google Gemini',['ask','write'],'https://gemini.google.com/','Questions, ideas and summaries','질문, 아이디어, 요약'],
    ['perplexity','Perplexity',['ask'],'https://www.perplexity.ai/','Research with source links','출처 링크가 있는 정보 검색'],
    ['claude','Claude',['ask','write'],'https://claude.ai/','Thoughtful writing and organizing longer text','섬세한 글쓰기와 긴 글 정리'],
    ['deepl','DeepL',['write'],'https://www.deepl.com/translator','English–Korean translation','영어·한국어 번역'],
    ['googletranslate','Google Translate',['write'],'https://translate.google.com/','Translate text, images and documents','텍스트, 이미지 및 문서 번역'],
    ['grammarly','Grammarly',['write'],'https://www.grammarly.com/grammar-check','English grammar and writing improvement','영어 문법 및 글쓰기 개선'],
    ['canva','Canva AI',['design','video'],'https://www.canva.com/ai/','Cards, posters and visual projects','카드, 포스터, 디자인'],
    ['grok','Grok',['ask'],'https://grok.com/','Questions and current topics','질문과 최신 주제 탐색'],
    ['copilot','Microsoft Copilot',['ask','write'],'https://copilot.microsoft.com/','Everyday assistance and drafting','일상 도움과 초안 작성'],
    ['genspark','Genspark',['ask','video'],'https://www.genspark.ai/','Research and content workspace','자료 조사와 콘텐츠 작업'],
    ['felo','Felo AI',['ask'],'https://felo.ai/','Multilingual research','다국어 정보 검색'],
    ['wrtn','Wrtn (뤼튼)',['ask','write'],'https://wrtn.ai/','Korean-language AI assistance','한국어 AI 도우미'],
    ['brave','Brave Search',['ask'],'https://search.brave.com/','Web search and AI answers','웹 검색과 AI 답변'],
    ['manus','Manus AI',['ask'],'https://manus.im/','Multi-step task assistance','여러 단계의 작업 지원'],
    ['deepseek','DeepSeek',['ask'],'https://chat.deepseek.com/','Reasoning, math and coding','추론, 수학, 코딩'],
    ['meta','Meta AI',['ask','design'],'https://www.meta.ai/','Chat and image ideas','대화와 이미지 아이디어'],
    ['muse','Muse (by Meta)',['ask'],'https://muse.ai/','Personal AI agent for everyday tasks and planning','일상 업무와 계획을 돕는 개인 AI 에이전트'],
    ['notebook','NotebookLM',['write'],'https://notebooklm.google/','Study and summarize your sources','자료를 바탕으로 학습 및 요약'],
    ['studio','Google AI Studio',['ask'],'https://aistudio.google.com/','Advanced prompt experiments','고급 프롬프트 실험'],
    ['ideogram','Ideogram',['design'],'https://ideogram.ai/','Images and poster lettering','이미지와 포스터 글자 디자인'],
    ['firefly','Adobe Firefly',['design'],'https://www.adobe.com/products/firefly.html','AI images, photo editing and background changes','AI 이미지 제작, 사진 편집 및 배경 변경'],
    ['suno','Suno',['music'],'https://suno.com/','Create music from original ideas','새로운 아이디어로 음악 제작'],
    ['eleven','ElevenLabs',['music'],'https://elevenlabs.io/text-to-speech','Text-to-speech and narration','텍스트 음성 변환과 내레이션'],
    ['adobepodcast','Adobe Podcast',['music'],'https://podcast.adobe.com/enhance','Clean up recordings and improve spoken audio','녹음 잡음 제거 및 음성 품질 개선'],
    ['udio','Udio',['music'],'https://www.udio.com/','Music creation and exploration','음악 창작과 탐색'],
    ['mureka','Mureka',['music'],'https://www.mureka.ai/','Original song creation','새로운 노래 창작'],
    ['soundraw','Soundraw',['music'],'https://soundraw.io/','Instrumental background music','배경 연주 음악'],
    ['runway','Runway',['video'],'https://runwayml.com/','Video and motion experiments','영상과 움직임 제작'],
    ['kling','Kling AI',['video'],'https://kling.ai/','Turn images and ideas into videos','사진과 아이디어를 영상으로 제작'],
    ['capcut','CapCut',['video'],'https://www.capcut.com/','Video editing and captions','영상 편집과 자막'],
    ['gamma','Gamma',['video','design'],'https://gamma.app/','Presentations and visual documents','발표 자료와 시각적 문서 제작']
  ];
  const recommended = ['chatgpt','muse','gemini','grok','claude','copilot','meta','perplexity','genspark','felo'];
  const categories = [
    ['recommended','Recommended','추천 도구'],['ask','Questions & search','질문·검색'],
    ['write','Writing, translation & learning','글쓰기·번역·학습'],['design','Images & design','이미지·디자인'],
    ['music','Music & voice','음악·음성'],['video','Video & presentations','영상·발표'],['all','All tools','모든 도구']
  ];
  const examples = {
    recommended:['Explain this Bible passage in simple language, with practical reflection questions.','성경 말씀의 의미를 쉽게 설명하고 실생활 묵상 질문을 제안해 주세요.'],
    ask:['Explain this topic clearly, distinguish facts from opinions, and include reliable sources.','이 주제를 쉽게 설명하고 사실과 의견을 구분하여 신뢰할 수 있는 출처를 알려 주세요.'],
    write:['Help me write a warm, concise message of encouragement in English and Korean.','따뜻하고 간결한 격려의 글을 영어와 한국어로 작성해 주세요.'],
    design:['Create an original peaceful landscape poster with warm light and space for a title.','따뜻한 빛과 제목 공간이 있는 평화로운 풍경 포스터를 구상해 주세요.'],
    music:['Suggest an original calm instrumental concept with gentle acoustic textures.','잔잔한 어쿠스틱 악기 중심의 독창적인 연주 음악 아이디어를 제안해 주세요.'],
    video:['Plan a 30-second nature reflection video with a clear opening and gentle ending.','자연을 주제로 시작과 마무리가 고요한 30초 묵상 영상을 기획해 주세요.']
  };
  let category = 'recommended';
  const ko = () => document.documentElement.lang.toLowerCase().startsWith('ko');
  const t = (en, kr) => ko() ? kr : en;
  function render() {
    $('ap-title').textContent = t('AI Playground','AI 놀이터');
    $('ap-intro').textContent = t('Choose a purpose, then open a tool. You can also copy a question or idea first.','목적을 선택하고 원하는 도구를 바로 열어 보세요. 질문이나 아이디어를 먼저 복사해도 됩니다.');
    $('ap-label').textContent = t('Your question or idea (optional)','질문 또는 아이디어 (선택 사항)');
    $('ap-prompt').placeholder = t('What would you like to do?','무엇을 하고 싶으신가요?');
    $('ap-example').textContent = t('Try an example','예시 사용');
    $('ap-copy').textContent = t('Copy prompt','질문 복사');
    $('ap-note').textContent = t('Tools open in LifeMoment when supported. For blocked sites, use the official website in a separate tab; return to this page when finished. Paste your copied question. Some services require an account or payment. Avoid sharing private information.','지원되는 도구는 홈페이지 안에서 열립니다. 제한된 사이트는 공식 사이트를 별도 탭에서 연 뒤 이곳으로 돌아오세요. 복사한 질문을 붙여 넣으세요. 가입이나 결제가 필요한 서비스도 있습니다. 개인정보 입력은 피하세요.');
    $('ap-filters').setAttribute('aria-label',t('Tool categories','도구 분류'));
    const filters = $('ap-filters'); filters.replaceChildren();
    for (const [id,en,kr] of categories) {
      const b = document.createElement('button'); b.type='button'; b.textContent=t(en,kr);
      b.setAttribute('aria-pressed',String(category===id));
      b.addEventListener('click',()=>{category=id; render(); [...filters.children].find(el=>el.dataset.category===id)?.focus();});
      b.dataset.category=id; filters.append(b);
    }
    const selected = category==='recommended' ? recommended.map(id=>tools.find(tool=>tool[0]===id)) : tools.filter(tool=>category==='all'||tool[2].includes(category));
    const grid=$('ap-tools'); grid.replaceChildren();
    for (const [id,name,,url,en,kr] of selected) {
      const card=document.createElement('article'); card.className='ap-tool';
      const heading=document.createElement('h3'); heading.textContent=name;
      const desc=document.createElement('p'); desc.textContent=t(en,kr);
      const link=document.createElement('a'); link.href=url; link.target='_blank'; link.rel='noopener noreferrer';
      link.textContent=t('Open tool','도구 열기'); link.setAttribute('aria-label',t('Open '+name,name+' 열기'));
      card.append(heading,desc,link); grid.append(card);
    }
    $('ap-status').textContent='';
  }
  $('ap-example').addEventListener('click',()=>{
    const example=examples[category]||examples.recommended;
    if ($('ap-prompt').value.trim() && !window.confirm(t('Replace your current text with an example?','현재 글을 예시로 변경할까요?'))) return;
    $('ap-prompt').value=t(...example);
    $('ap-status').textContent=t('Example added. Tap the question box to edit it.','예시를 넣었습니다. 수정하려면 입력창을 눌러 주세요.');
  });
  $('ap-copy').addEventListener('click',async()=>{
    const value=$('ap-prompt').value.trim();
    if (!value) { $('ap-status').textContent=t('Write a question or try an example first.','질문을 작성하거나 예시를 선택하세요.'); $('ap-prompt').focus(); return; }
    try { await navigator.clipboard.writeText(value); $('ap-status').textContent=t('Copied. Open a tool and paste.','복사했습니다. 도구를 열고 붙여 넣으세요.'); }
    catch (_) { $('ap-prompt').focus(); $('ap-prompt').select(); $('ap-status').textContent=t('Press Ctrl+C or use Copy on your device.','Ctrl+C 또는 기기의 복사 기능을 사용하세요.'); }
  });
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  render();
})();
