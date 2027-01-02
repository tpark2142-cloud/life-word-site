/* LifeMoment: explicitly requested, on-device/browser Scripture reading. */
(() => {
  'use strict';
  const synth = window.speechSynthesis;
  const supported = !!(synth && window.SpeechSynthesisUtterance);
  const groups = new Map();
  let active = null, generation = 0, pending = false;
  const language = () => /^ko/i.test(document.documentElement.lang || '') ? 'ko' : 'en';
  const labels = {
    en: {listen:'Listen', pause:'Pause', resume:'Resume', stop:'Stop', speed:'Speed', playing:'Reading…', paused:'Paused', ready:'Starting…', ended:'Finished', error:'Audio unavailable. Check your device’s text-to-speech voices and try again.', unsupported:'Audio reading is not supported by this browser.', empty:'No visible Scripture to read.', group:'Scripture audio', noKoreanVoice:'A Korean voice is unavailable. Install a Korean text-to-speech voice on this device.'},
    ko: {listen:'말씀 듣기', pause:'일시 정지', resume:'계속 듣기', stop:'정지', speed:'읽기 속도', playing:'낭독 중…', paused:'일시 정지됨', ready:'음성 준비 중…', ended:'낭독 완료', error:'음성을 재생할 수 없습니다. 기기의 텍스트 음성 변환 설정을 확인해 주세요.', unsupported:'이 브라우저는 음성 읽기를 지원하지 않습니다.', empty:'읽을 수 있는 말씀이 없습니다.', group:'말씀 오디오', noKoreanVoice:'한국어 음성을 찾지 못했습니다. 기기의 한국어 텍스트 음성 변환 음성을 설치하거나 설정에서 선택해 주세요.'}
  };
  const visible = el => !!(el && el.isConnected && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden' && !el.closest('[hidden], [aria-hidden="true"]') && !el.closest('details:not([open])'));
  // Opening another dialog leaves the underlying DOM visible to geometry checks,
  // but it is no longer the active reading surface. Never mix those two narrations.
  function playbackVisible(el){
    if(!visible(el))return false;
    const native=[...document.querySelectorAll('dialog[open]')];
    const legacy=[...document.querySelectorAll('#modal-overlay.show,#page-memory-overlay.show')];
    const activeDialog=native.at(-1)||legacy.at(-1);
    return !activeDialog||activeDialog.contains(el);
  }
  function isCurrent(el){
    const localized=el.closest('[data-faith-lang]');
    if(el.matches('cite') && el.querySelector('[data-faith-lang]'))return false;
    if(localized && localized.getAttribute('data-faith-lang')!==language())return false;
    const pane=el.closest('.dv-content');
    if(pane && pane.parentElement.querySelector(':scope > .dv-content.active, :scope > .dv-content.on') && !pane.matches('.active,.on'))return false;
    return true;
  }
  const clean = text => text.replace(/\s+/g,' ').trim();
  function readNodes(root, selector, sourceReference=false) {
    const nodes=Array.from(root.querySelectorAll(selector)).filter(el => visible(el)&&isCurrent(el));
    return nodes.filter(el=>!nodes.some(other=>other!==el&&el.contains(other))).map(el => {
      // Never read input values, editable text, or the other language's hidden content.
      if (el.closest('textarea,input,[contenteditable="true"]')) return '';
      return clean(sourceReference ? originalReference(el) : el.innerText || el.textContent || '');
    }).filter(Boolean);
  }
  const tabbedVerseSelector = '.dv-content p, .dv-content blockquote, .dv-content cite, .dv-content cite [data-faith-lang], .dv-content > span';
  const definitions = [
    ['#daily-reflection-popup .drp-body', '#drp-verse, #drp-reference, #drp-note, #drp-prayer'],
    ['.votd-inner', '.votd-q, .votd-ref, .votd-note'],
    ['.promise-inner','.promise-q,.promise-ref'],
    ['#m-verses .dual-verse, #m-verses .modal-v, #results-section .dual-verse, #results-section .res-verse', tabbedVerseSelector+', :scope > p, :scope > blockquote, :scope > cite, :scope > cite [data-faith-lang]'],
    ['.faith-reading-body', '.faith-reading-verse p, .faith-reading-verse cite span'],
    ['.page-memory-verse', '#page-memory-verse, #page-memory-ref'],
    ['.senior-verse-box', ':scope > p, :scope > cite'],
    ['.senior-memory-box', '.s-memory-verse, .s-memory-ref'],
    ['.sc', '.sc-verse, .sc-ref'],
    ['.ec', '.ec-hint, .ec-refs'],
    ['.psalm23-box', ':scope > p, :scope > cite'],
    ['.card.verse', 'blockquote, .ref'],
    ['.sanc-scripture-note', '__self'],
    ['.prayer-banner > p:not([class]), .lords-prayer > p:not([class])','__self'],
    ['#day-verse', '__day'],
    ['#reading-body', '__reading'],
    ['#verse', '__sanctuary']
  ];
  function verseText(group) {
    const {root, selector} = group;
    if (!visible(root)) return '';
    if (selector === '__self') {
      const body=(root.innerText || root.textContent || '').split(/\n+/).map(clean).filter(Boolean);
      const ref=root.dataset.scriptureReference;
      return [...body, ...(ref?[ref]:[])].join('\n');
    }
    if (selector === '__day') return [...readNodes(document,'#day-verse'),...readNodes(document,'#day-ref'),...readNodes(document,'#day-note')].join('\n');
    if (selector === '__reading') return [...readNodes(document, '#reading-body'), ...readNodes(document, '#reading-ref')].join('\n');
    if (selector === '__sanctuary') return [...readNodes(document,'#verse'),...readNodes(document,'#reference'),...readNodes(document,'#reflection-note, #reflection, #daily-prayer')].join('\n');
    if(root.matches('.ec')&&root.dataset.scriptureReference)return [...readNodes(root,'.ec-hint'),root.dataset.scriptureReference].join('\n');
    return readNodes(root, selector).join('\n');
  }
  function references(group){
    const {root,selector}=group;
    if(root.dataset.scriptureReference)return [root.dataset.scriptureReference];
    if(selector==='__day')return readNodes(document,'#day-ref',true);
    if(selector==='__reading')return readNodes(document,'#reading-ref',true);
    if(selector==='__sanctuary')return readNodes(document,'#reference',true);
    if(selector==='__self')return root.dataset.scriptureReference?[root.dataset.scriptureReference]:(root.innerText||root.textContent||'').split(/\n|\s+[—–]\s+/).map(clean);
    return readNodes(root,'cite [data-faith-lang], cite, .dv-content > span, .ref, .sc-ref, .s-memory-ref, .promise-ref, .votd-ref, .sb-footer-ref, .ec-refs, #drp-reference, #page-memory-ref',true).flatMap(s=>s.split('·').map(clean));
  }
  function themeFor(g){
    if(g.selector==='__sanctuary')return document.getElementById('daily-theme')?.textContent||'';
    if(g.root.matches('.drp-body,.votd-inner'))return document.getElementById('drp-theme')?.textContent||'';
    if(g.root.matches('.ec'))return g.root.querySelector('h3')?.textContent||'';
    const explicitTheme=g.root.closest('[data-scripture-theme]')?.dataset.scriptureTheme;
    if(explicitTheme)return explicitTheme;
    const topic=g.root.closest('.topic-item')?.querySelector('.topic-btn');
    if(topic?.dataset.scriptureTheme)return topic.dataset.scriptureTheme;
    if(g.root.closest('.prayer-banner,.lords-prayer'))return 'Prayer';
    if(g.root.matches('.sb-footer,.sidebar-verse'))return 'Obedience & Surrender';
    if(g.root.matches('.promise-inner'))return 'Faith & Trust';
    if(g.root.matches('.sanc-scripture-note'))return "God's Presence";

    return '';
  }
  function updateFavorite(g){
    if(g.favorite && window.LifeMomentStudy) window.LifeMomentStudy.favorite(g.favorite,references(g));
  }
  // All Scripture action cards use the same closed-by-default native disclosure.
  function createAction(root){
    const actionFold=true;
    const action=document.createElement('details');
    action.className='scripture-action scripture-action-fold';
    action.hidden=true;
    const actionTitle=document.createElement('summary');
    const actionText=document.createElement('span');actionText.className='scripture-action-text';
    action.append(actionTitle,actionText);
    action.open=false;
    return {action,actionTitle,actionText,actionFold};
  }
  function allowAction(root){
    // The shared sidebar is a visual quote only; it never has an action card.
    // The daily reflection popup and individual search/study verses retain their action.
    if (root.closest('#daily-reflection-popup')) return true;
    if (root.matches('.sb-footer,.sidebar-verse') || root.closest('.sb-footer,.sidebar-verse')) return false;
    const landing = document.body?.hasAttribute?.('data-lm-popup-action-only') ||
      document.body?.classList?.contains('home-page');
    return !landing || !!root.closest('#results-section, #m-verses');
  }
  function updateAction(g){
    if(!allowAction(g.root)){
      g.action.hidden=true;g.action.open=false;g.lastActionVerse='';
      return;
    }
    const verse=verseText(g);
    if(!verse || !window.LifeMomentScriptureAction){g.action.hidden=true;if(g.actionFold)g.action.open=false;g.lastActionVerse='';return;}
    const ko=language()==='ko';
    const message=window.LifeMomentScriptureAction.action(references(g),themeFor(g),ko);
    const title=ko?'오늘의 한 가지 실천':'One Action to Take Today';
    // Reset when the passage/language changes or its Scripture panel has been hidden.
    // A click on the summary does not trigger a reset during subsequent scans.
    if(g.actionFold && (g.lastActionVerse!==verse || g.actionTitle.textContent!==title || g.actionText.textContent!==message))g.action.open=false;
    g.lastActionVerse=verse;
    if(g.actionTitle.textContent!==title)g.actionTitle.textContent=title;
    if(g.actionText.textContent!==message)g.actionText.textContent=message;
    g.action.hidden=false;
  }
  function textFor(g){
    const verse=verseText(g);
    return verse && allowAction(g.root) && g.action && !g.action.hidden ? verse+'\n'+g.actionTitle.textContent+'. '+g.actionText.textContent : verse;
  }

  // Spoken Korean references use Hangul numerals, not punctuation or Arabic digits.
  // Preserve the underlying verse, favorite key and English audio.
  const koreanBookNames = {
  Genesis: '창세기',
  Exodus: '출애굽기',
  Leviticus: '레위기',
  Numbers: '민수기',
  Deuteronomy: '신명기',
  Joshua: '여호수아',
  Judges: '사사기',
  Ruth: '룻기',
  '1 Samuel': '사무엘상',
  '2 Samuel': '사무엘하',
  '1 Kings': '열왕기상',
  '2 Kings': '열왕기하',
  '1 Chronicles': '역대상',
  '2 Chronicles': '역대하',
  Ezra: '에스라',
  Nehemiah: '느헤미야',
  Esther: '에스더',
  Job: '욥기',
  Psalm: '시편',
  Psalms: '시편',
  Proverbs: '잠언',
  Ecclesiastes: '전도서',
  'Song of Solomon': '아가',
  Isaiah: '이사야',
  Jeremiah: '예레미야',
  Lamentations: '예레미야애가',
  Ezekiel: '에스겔',
  Daniel: '다니엘',
  Hosea: '호세아',
  Joel: '요엘',
  Amos: '아모스',
  Obadiah: '오바댜',
  Jonah: '요나',
  Micah: '미가',
  Nahum: '나훔',
  Habakkuk: '하박국',
  Zephaniah: '스바냐',
  Haggai: '학개',
  Zechariah: '스가랴',
  Malachi: '말라기',
  Matthew: '마태복음',
  Mark: '마가복음',
  Luke: '누가복음',
  John: '요한복음',
  Acts: '사도행전',
  Romans: '로마서',
  '1 Corinthians': '고린도전서',
  '2 Corinthians': '고린도후서',
  Galatians: '갈라디아서',
  Ephesians: '에베소서',
  Philippians: '빌립보서',
  Colossians: '골로새서',
  '1 Thessalonians': '데살로니가전서',
  '2 Thessalonians': '데살로니가후서',
  '1 Timothy': '디모데전서',
  '2 Timothy': '디모데후서',
  Titus: '디도서',
  Philemon: '빌레몬서',
  Hebrews: '히브리서',
  James: '야고보서',
  '1 Peter': '베드로전서',
  '2 Peter': '베드로후서',
  '1 John': '요한일서',
  '2 John': '요한이서',
  '3 John': '요한삼서',
  Jude: '유다서',
  Revelation: '요한계시록'
};
  const spokenAliases = new Map();
  for (const [en,ko] of Object.entries(koreanBookNames)) {
    spokenAliases.set(en.toLowerCase(),ko);
    spokenAliases.set(ko,ko);
  }
  for (const [name,ko] of Object.entries({'Song of Songs':'아가','아가서':'아가','예레미야 애가':'예레미야애가','요한 계시록':'요한계시록'})) {
    spokenAliases.set(name.toLowerCase(),ko);
  }
  // English abbreviations used by emotion and search cards (Phil, Ps, Jn, etc.).
  for (const [name,ko] of Object.entries({"Gen":"창세기","Ge":"창세기","Exod":"출애굽기","Ex":"출애굽기","Lev":"레위기","Le":"레위기","Num":"민수기","Nu":"민수기","Deut":"신명기","Dt":"신명기","Josh":"여호수아","Jos":"여호수아","Judg":"사사기","Jdg":"사사기","Ru":"룻기","1 Sam":"사무엘상","1 Sa":"사무엘상","2 Sam":"사무엘하","2 Sa":"사무엘하","1 Kgs":"열왕기상","1 Ki":"열왕기상","2 Kgs":"열왕기하","2 Ki":"열왕기하","1 Chr":"역대상","1 Ch":"역대상","2 Chr":"역대하","2 Ch":"역대하","Ezr":"에스라","Neh":"느헤미야","Ne":"느헤미야","Est":"에스더","Jb":"욥기","Psalms":"시편","Ps":"시편","Psa":"시편","Prov":"잠언","Pr":"잠언","Eccl":"전도서","Ecc":"전도서","Song of Songs":"아가","Song":"아가","Sos":"아가","Isa":"이사야","Is":"이사야","Jer":"예레미야","Je":"예레미야","Lam":"예레미야애가","Ezek":"에스겔","Eze":"에스겔","Dan":"다니엘","Da":"다니엘","Hos":"호세아","Joe":"요엘","Am":"아모스","Obad":"오바댜","Ob":"오바댜","Jon":"요나","Mic":"미가","Nah":"나훔","Hab":"하박국","Zeph":"스바냐","Hag":"학개","Zech":"스가랴","Mal":"말라기","Matt":"마태복음","Mt":"마태복음","Mk":"마가복음","Mrk":"마가복음","Lk":"누가복음","Luk":"누가복음","Jn":"요한복음","Jhn":"요한복음","Ac":"사도행전","Rom":"로마서","Ro":"로마서","1 Cor":"고린도전서","1 Co":"고린도전서","2 Cor":"고린도후서","2 Co":"고린도후서","Gal":"갈라디아서","Eph":"에베소서","Phil":"빌립보서","Php":"빌립보서","Col":"골로새서","1 Thess":"데살로니가전서","1 Th":"데살로니가전서","2 Thess":"데살로니가후서","2 Th":"데살로니가후서","1 Tim":"디모데전서","1 Ti":"디모데전서","2 Tim":"디모데후서","2 Ti":"디모데후서","Tit":"디도서","Phlm":"빌레몬서","Phm":"빌레몬서","Heb":"히브리서","Jas":"야고보서","Jm":"야고보서","1 Pet":"베드로전서","1 Pe":"베드로전서","2 Pet":"베드로후서","2 Pe":"베드로후서","1 Jn":"요한일서","1 Jhn":"요한일서","2 Jn":"요한이서","2 Jhn":"요한이서","3 Jn":"요한삼서","3 Jhn":"요한삼서","Jud":"유다서","Rev":"요한계시록","Re":"요한계시록"})) spokenAliases.set(name.toLowerCase(),ko);
  const bookPattern = [...spokenAliases.keys()].sort((a,b)=>b.length-a.length)
    .map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/g,'\\s+')).join('|');
  const prefix = '(^|[^A-Za-z0-9가-힣])';
  const suffix = '(?![0-9])';
  const dash = '(?:[-–—−~～〜]|부터)';
  const span = '(?:\\s*'+dash+'\\s*(?:(\\d{1,3})\\s*(?:[:：]|장|편)\\s*)?(\\d{1,3})'+suffix+'(?:\\s*절)?(?:\\s*까지)?)?';
  const verses = '(\\d{1,3})'+suffix+'\\s*(?:[:：]|장|편)\\s*(\\d{1,3})'+suffix+'(?:\\s*절)?'+span;
  const fullRef = new RegExp(prefix+'('+bookPattern+')\\s*'+verses,'gi');
  const chapterRef = new RegExp(prefix+'('+bookPattern+')\\s*(\\d{1,3})'+suffix+'(?:\\s*(?:장|편))?(?:\\s*'+dash+'\\s*(\\d{1,3})'+suffix+'(?:\\s*(?:장|편))?(?:\\s*까지)?)?(?=$|[\\s.,;·)\\]!?])','gi');
  // A reference-only line sometimes omits the book name; never turn prose times into citations.
  const clockRef = new RegExp(prefix+'('+bookPattern+')\\s*(\\d{1,3})'+suffix+'\\s*시\\s*(\\d{1,3})'+suffix+'\\s*분','gi');
  const bareRef = new RegExp('^\\s*'+verses+'\\s*$');
  function sinoNumber(value) {
    const n=Number(value);
    if(!Number.isInteger(n)||n<0||n>999)return String(value);
    if(n===0)return '영';
    const digits=['','일','이','삼','사','오','육','칠','팔','구'];
    const hundreds=Math.floor(n/100),tens=Math.floor(n%100/10),ones=n%10;
    return (hundreds?(hundreds===1?'':digits[hundreds])+'백':'')+(tens?(tens===1?'':digits[tens])+'십':'')+digits[ones];
  }
  const bookKo = name=>spokenAliases.get(name.toLowerCase().replace(/\s+/g,' '))||name;
  const unit = ()=>'장';
  function sayVerses(book,ch,first,endCh,last) {
    const head=(book?book+' ':'')+sinoNumber(ch)+unit(book)+' '+sinoNumber(first)+'절';
    if(!last)return head;
    const cross=endCh&&Number(endCh)!==Number(ch);
    return head+'부터 '+(cross?sinoNumber(endCh)+unit(book)+' ':'')+sinoNumber(last)+'절까지';
  }

  // Only update dedicated Scripture reference labels, not body text or personal journals.
  // Keep the initial label so switching back to English restores the original wording.
  const displayedRefs=new WeakMap();
  function displayKoreanRef(value) {
    return value.replace(fullRef,(match,before,name,ch,first,endCh,last)=>{
      const koName=bookKo(name);
      return before+koName+' '+ch+'장 '+first+(last?(endCh?'절–'+endCh+'장 ':'–')+last:'')+'절';
    }).replace(chapterRef,(match,before,name,ch,last)=>before+bookKo(name)+' '+ch+'장'+(last?'–'+last+'장':''));
  }
  function originalReference(el) {
    const current=el?.textContent||'',state=el&&displayedRefs.get(el);
    return state&&state.rendered===current?state.original:current;
  }
  function localizeReferenceLabels() {
    const selectors='cite, cite span, .dv-content > span, .ref, .ec-refs, .sc-ref, .sb-footer-ref, .votd-ref, .promise-ref, .s-memory-ref, .faith-reading-ref, .faith-reading-ref span, #drp-reference, #page-memory-ref, #day-ref, #reading-ref, #reference';
    document.querySelectorAll(selectors).forEach(el=>{
      if(el.childElementCount||el.closest('textarea,input,[contenteditable],.journal-verse,#journal,.journal-entry,.journal-card'))return;
      // Explicit bilingual elements already have a declared display language.
      const declared=el.closest('[data-faith-lang]')?.getAttribute('data-faith-lang');
      if(declared&&declared!==language())return;
      const original=originalReference(el), next=language()==='ko'?displayKoreanRef(original):original;
      if(next!==el.textContent){
        displayedRefs.set(el,{original,rendered:next});
        el.textContent=next;
      }
    });
  }
  // Existing app.js uses canonical English labels to look up Korean Bible text.
  // Expose the untouched source label for these lookups, not the translated label.
  window.LifeMomentScriptureRef={original:originalReference};

  function koreanSpeechText(text) {
    return text.split('\n').map(line=>{
      const bare=line.match(bareRef);
      if(bare)return sayVerses('',bare[1],bare[2],bare[3],bare[4]);
      const normalized=line.replace(clockRef,(_match,before,name,ch,first)=>before+sayVerses(bookKo(name),ch,first))
        .replace(fullRef,(_match,before,name,ch,first,endCh,last)=>before+sayVerses(bookKo(name),ch,first,endCh,last))
        .replace(chapterRef,(_match,before,name,ch,last)=>{
          const book=bookKo(name),u=unit(book);
          return before+book+' '+sinoNumber(ch)+u+(last?'부터 '+sinoNumber(last)+u+'까지':'');
        });
      // Natural pauses between multiple Scripture references; do not change ordinary prose.
      return normalized!==line ? normalized.replace(/\s*·\s*/g,', ') : normalized;
    }).join('\n');
  }


  // Do not rely solely on the page language: bilingual views can expose a Korean
  // citation during a language change. Apply the same guard again immediately before TTS.

  // Expand English Scripture citations into spoken chapter/verse words, not clock times.
  const englishByKorean=new Map();
  for(const [en,ko] of Object.entries(koreanBookNames))if(!englishByKorean.has(ko))englishByKorean.set(ko,en);
  function englishBookName(name){
    const canonical=englishByKorean.get(bookKo(name))||name;
    return canonical.replace(/^1 /,'First ').replace(/^2 /,'Second ').replace(/^3 /,'Third ');
  }
  function englishNumber(value){
    const n=Number(value);
    if(!Number.isInteger(n)||n<0||n>999)return String(value);
    const small=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
    const tens=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
    if(n<20)return small[n];
    if(n<100)return tens[Math.floor(n/10)]+(n%10?'-'+small[n%10]:'');
    return small[Math.floor(n/100)]+' hundred'+(n%100?' '+englishNumber(n%100):'');
  }
  function sayEnglishVerses(book,ch,first,endCh,last){
    const head=(book?book+' ':'')+'chapter '+englishNumber(ch)+', verse '+englishNumber(first);
    if(!last)return head;
    return head+' to '+(endCh&&Number(endCh)!==Number(ch)?'chapter '+englishNumber(endCh)+', verse ':'')+englishNumber(last);
  }
  function englishSpeechText(line){
    const bare=line.match(bareRef);
    if(bare)return sayEnglishVerses('',bare[1],bare[2],bare[3],bare[4]);
    const spoken=line.replace(fullRef,(_match,before,name,ch,first,endCh,last)=>before+sayEnglishVerses(englishBookName(name),ch,first,endCh,last))
      .replace(chapterRef,(_match,before,name,ch,last)=>before+englishBookName(name)+' chapter '+englishNumber(ch)+(last?' to chapter '+englishNumber(last):''));
    return spoken!==line?spoken.replace(/\s*·\s*/g,', '):spoken;
  }

  // Translation names are display metadata, never part of the spoken Scripture.
  // Remove only recognized version labels; leave the actual text, reference and visible HTML intact.
  const versionName = '(?:(?:기존\\s*사이트\\s*)?(?:한글|한국어|영어)?\\s*(?:KJV|NKJV|ESV|NIV|NASB(?:1995|2020)?|KLB|KRV|KNT|NLT|NRSV(?:UE)?|RSV|ASV|WEB|CSB|HCSB|AMP|NET|CEV|GNT|King\\s+James(?:\\s+Version)?|New\\s+King\\s+James\\s+Version|English\\s+Standard\\s+Version|New\\s+International\\s+Version|킹\\s*제임스(?:\\s*(?:성경|역본))?|개역개정|개역한글|현대인의\\s*성경|새번역|공동번역|이에스브이|케이제이브이)(?:\\s*(?:참고(?:\\s*번역)?|번역본?|역본|translation|version))?(?:\\s*[;；]\\s*(?:selected\\s+passages?|excerpts?|발췌(?:\\s*포함)?))?)';
  const versionTag = new RegExp('\\s*[（(\\[]\\s*'+versionName+'\\s*[）)\\]]','gi');
  const versionOnly = new RegExp('^\\s*'+versionName+'\\s*[.。]?\\s*$','i');
  const versionTail = new RegExp('(?:\\s+|\\s*[·,;–—]\\s*)'+versionName+'\\s*[.。]?\\s*$','i');
  function stripTranslationLabels(line) {
    let cleanLine=line.replace(versionTag,'');
    if(versionOnly.test(cleanLine))return '';
    const tail=cleanLine.match(versionTail);
    if(tail){
      const before=cleanLine.slice(0,tail.index);
      // An unbracketed name is metadata only when it follows a recognizable Bible reference.
      if(before.search(fullRef)>=0 || before.search(clockRef)>=0 || before.search(chapterRef)>=0 || bareRef.test(before))cleanLine=before;
    }
    return cleanLine.trim();
  }
  function prepareSpeechText(text, lang) {
    return String(text).split('\n').map(line => {
      line=stripTranslationLabels(line);
      if (!line) return '';
      if (lang !== 'ko') return englishSpeechText(line);
      const safeLine = line.replace(/[\u200B-\u200D\u2060\uFEFF]/g,'')
        .replace(/[０-９]/g,c=>String(c.charCodeAt(0)-0xFF10));
      return koreanSpeechText(safeLine);
    }).join('\n');
  }

  function pieces(text) {
    // Short utterances avoid the common browser cutoff on long text.
    return text.split(/\n+/).flatMap(line => {
      const sentences = line.match(/[^.!?。！？]+[.!?。！？]*|[.!?。！？]+/g) || [line];
      return sentences.flatMap(sentence => {
        const words = sentence.trim().split(/\s+/);
        const chunks = []; let chunk = '';
        for (const word of words) {
          if (chunk && chunk.length + word.length > 180) { chunks.push(chunk); chunk = ''; }
          chunk += (chunk ? ' ' : '') + word;
        }
        if (chunk) chunks.push(chunk);
        return chunks;
      });
    }).filter(Boolean);
  }

  // Korean voice selection is local to the visitor's browser; no paid API or new backend.
  const voiceKey='lifemoment.koreanSpeechVoice.v1';
  let preferredVoice='';
  try{preferredVoice=localStorage.getItem(voiceKey)||'';}catch(_){}
  const voiceId=v=>String(v.voiceURI||[v.name||'',v.lang||''].join('|'));
  const langTag=v=>String(v.lang||'').toLowerCase().replace(/_/g,'-');
  const isKoreanVoice=v=>/^ko(?:-|$)/.test(langTag(v));
  function voiceList(){try{return synth?.getVoices()||[];}catch(_){return [];}}
  function voiceScore(v){
    const name=String(v.name||'');
    return (langTag(v)==='ko-kr'?100:0)+
      (/natural|neural|premium|enhanced|고급|자연|신경망/i.test(name)?50:0)+
      (v.localService?20:0)+(v.default?5:0);
  }
  function koreanVoices(){return voiceList().filter(isKoreanVoice).sort((a,b)=>voiceScore(b)-voiceScore(a));}
  function chooseVoice(lang){
    if(lang==='ko-KR'){
      const voices=koreanVoices();
      return voices.find(v=>preferredVoice&&voiceId(v)===preferredVoice)||voices[0]||null;
    }
    // Preserve the established English selection behavior.
    const voices=voiceList().filter(v=>langTag(v).startsWith('en'));
    return voices.find(v=>v.localService&&langTag(v)===lang.toLowerCase())||voices.find(v=>v.localService)||voices[0]||null;
  }
  function voiceLabel(v){return (v.name||'한국어 음성')+' · '+(v.localService?'기기 음성':'온라인 음성');}
  function syncVoiceControls(g){
    if(!g.voiceSettings)return;
    g.voiceSettings.hidden=language()!=='ko'||!supported;
    if(g.voiceSettings.hidden)return;
    const list=koreanVoices(), selected=chooseVoice('ko-KR');
    const signature=JSON.stringify(list.map(v=>[voiceId(v),v.name,v.localService]));
    if(signature!==g.voiceSignature){
      g.voiceSignature=signature;
      g.voiceSelect.replaceChildren();
      const automatic=document.createElement('option');automatic.value='';automatic.textContent='자동 (추천 한국어 음성)';g.voiceSelect.append(automatic);
      for(const v of list){
        const option=document.createElement('option');option.value=voiceId(v);option.textContent=voiceLabel(v);g.voiceSelect.append(option);
      }
    }
    const current=list.some(v=>voiceId(v)===preferredVoice)?preferredVoice:'';
    if(g.voiceSelect.value!==current)g.voiceSelect.value=current;
    g.voiceSelect.disabled=!list.length;
    g.voicePreview.disabled=!selected;
    const info=selected?'현재 음성: '+voiceLabel(selected)+(selected.localService?'':' · 인터넷 연결이 필요할 수 있습니다.'):
      '한국어 음성이 없습니다. 기기의 한국어 음성을 설치한 뒤 다시 시도하세요.';
    if(g.voiceInfo.textContent!==info)g.voiceInfo.textContent=info;
  }
  function syncAllVoices(){for(const g of groups.values())syncVoiceControls(g);}
  function storeVoice(value){
    preferredVoice=String(value||'');
    try{localStorage.setItem(voiceKey,preferredVoice);}catch(_){}
    if(active)stop();
    syncAllVoices();
  }
  function previewVoice(g){
    if(!playbackVisible(g.root))return;
    if(!supported||!chooseVoice('ko-KR')){paint(g,'noKoreanVoice');return;}
    stop();
    const text='안녕하세요. 오늘도 하나님의 말씀으로 평안한 하루를 보내세요. 로마서 8:38.';
    active={group:g,text,chunks:pieces(prepareSpeechText(text,'ko')),index:0,paused:false,lang:'ko',preview:true};
    paint(g,'ready');speak();
  }

  function paint(g, status = '') {
    syncVoiceControls(g);
    const t = labels[language()], playing = active && active.group === g, paused = playing && active.paused;
    g.bar.setAttribute('aria-label',t.group);
    g.listen.textContent = '🔊 ' + (paused ? t.resume : t.listen);
    g.pause.textContent = t.pause; g.stop.textContent = t.stop;
    g.speed.setAttribute('aria-label',t.speed);
    g.speed.title = t.speed; g.listen.disabled = !supported || (!!playing && !paused);
    g.pause.disabled = !playing || paused; g.stop.disabled = !playing;
    if (status) g.status.textContent = t[status] || '';
    else if (!supported) g.status.textContent = t.unsupported;
    else if (!playing) g.status.textContent = '';
  }
  function stop(status = '') {
    const old = active;
    active = null; generation++;
    if (old && synth) synth.cancel();
    if (old) { clearTimeout(old.timer); paint(old.group,status); }
  }
  function speak() {
    const a = active;
    if (!a || a.paused) return;
    if (a.index >= a.chunks.length) { stop('ended'); return; }
    const token = ++generation;
    const value = a.chunks[a.index]; // Already normalized once before segmenting.
    const utterance = new SpeechSynthesisUtterance(value);
    // Some Korean passages intentionally contain untranslated English.
    const hasKorean = /[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(value);
    const hasEnglish = /[A-Za-z]{2,}/.test(value);
    utterance.lang = hasKorean ? 'ko-KR' : hasEnglish ? 'en-US' : (a.lang === 'ko' ? 'ko-KR' : 'en-US');
    utterance.rate = Number(a.group.speed.value) || 1;
    const voice = chooseVoice(utterance.lang);
    if(utterance.lang==='ko-KR'&&!voice){stop('noKoreanVoice');return;}
    if (voice) utterance.voice = voice;
    a.utterance = utterance;
    clearTimeout(a.timer);
    a.timer = setTimeout(() => { if (active === a && token === generation) stop('error'); }, 25000);
    utterance.onstart = () => { if (active === a && token === generation) { clearTimeout(a.timer); a.timer=setTimeout(()=>{if(active===a&&token===generation)stop('error');},60000); paint(a.group,'playing'); } };
    utterance.onend = () => { if (active === a && token === generation && !a.paused) { clearTimeout(a.timer); a.index++; speak(); } };
    utterance.onerror = () => { if (active === a && token === generation) stop('error'); };
    try { synth.speak(utterance); } catch (_) { stop('error'); }
  }
  function listen(g) {
    if (!supported||!playbackVisible(g.root)) return;
    if (active && active.group === g && active.paused && active.text === textFor(g)) {
      active.paused = false; paint(g,'ready'); speak(); return;
    }
    stop();
    updateAction(g);
    const text = textFor(g);
    const chunks = pieces(prepareSpeechText(text, language()));
    if (!chunks.length) { paint(g,'empty'); return; }
    active = {group:g,text,chunks,index:0,paused:false,lang:language()};
    paint(g,'ready'); speak();
  }
  function pause(g) {
    if (!active || active.group !== g || active.paused) return;
    // Android engines do not consistently implement native pause/resume:
    // resume from the beginning of the current short spoken segment.
    active.paused = true; generation++; clearTimeout(active.timer); synth.cancel(); paint(g,'paused');
  }
  function add(root, selector) {
    // Sidebar is a compact visual quote only; full audio and saving remain in the main content and reflection popup.
    if (root.matches('.sb-footer,.sidebar-verse') || root.closest('.sb-footer,.sidebar-verse')) return;
    if (groups.has(root)) return;
    if (!selector.startsWith('__') && !root.querySelector(selector)) return;
    if (root.closest('button,a,input,textarea,[contenteditable=true]')) return;
    const bar = document.createElement('div'); bar.className = 'scripture-audio'; bar.setAttribute('role','group');
    const button = () => { const b=document.createElement('button');b.type='button';return b; };
    const listenButton=button(), pauseButton=button(), stopButton=button();
    listenButton.className='scripture-listen';
    const speed=document.createElement('select');
    for (const rate of [0.8,0.9,1,1.2]) { const option=document.createElement('option');option.value=rate;option.textContent=rate+'×';speed.append(option); }
    speed.value=language()==='ko'?'0.9':'1';
    const status=document.createElement('span');status.className='scripture-audio-status';status.setAttribute('role','status');
    const {action,actionTitle,actionText,actionFold}=createAction(root);
    const favorite=button();favorite.className="phase1-save";favorite.hidden=true;

    const voiceSettings=document.createElement('details');voiceSettings.className='scripture-voice-settings';
    const voiceSummary=document.createElement('summary');voiceSummary.textContent='한국어 음성 선택';
    const voiceSelect=document.createElement('select');voiceSelect.setAttribute('aria-label','한국어 음성 선택');voiceSelect.className='scripture-voice-select';
    const voicePreview=button();voicePreview.textContent='음성 미리 듣기';
    const voiceInfo=document.createElement('p');voiceInfo.className='scripture-voice-info';
    voiceSettings.append(voiceSummary,voiceSelect,voicePreview,voiceInfo);
    if(allowAction(root))bar.append(action);
    bar.append(listenButton,pauseButton,stopButton,speed,favorite,status,voiceSettings);
    if(root.matches('.ec,.sb-footer,.sidebar-verse'))bar.classList.add('scripture-audio-compact');
    // Cards open a modal when clicked; audio controls should not trigger that handler.
    bar.addEventListener('click',event=>event.stopPropagation());
    const g={root,selector,bar,listen:listenButton,pause:pauseButton,stop:stopButton,speed,status,action,actionTitle,actionText,actionFold,favorite,voiceSettings,voiceSelect,voicePreview,voiceInfo};
    groups.set(root,g);
    voiceSelect.addEventListener('change',()=>storeVoice(voiceSelect.value));
    voicePreview.addEventListener('click',()=>previewVoice(g));
    listenButton.addEventListener('click',()=>listen(g));pauseButton.addEventListener('click',()=>pause(g));stopButton.addEventListener('click',()=>stop());
    // Place the controls below verses, not inside a quote or a search form.
    if (selector==='__day') (document.querySelector('#day-note') || root).after(bar);
    else if (selector==='__reading' || selector==='__self') root.after(bar);
    else if (selector==='__sanctuary') (document.querySelector('#daily-prayer') || root).after(bar);
    else if (root.matches('.drp-body')) { const actions=root.querySelector('.drp-actions'); if(actions) actions.before(bar); else root.append(bar); }
    else root.append(bar);
    updateAction(g);updateFavorite(g);paint(g);
  }
  function labelVersionTabs(){
    const ko=language()==='ko';
    document.querySelectorAll('.dv-tabs').forEach(tabs=>{
      const buttons=tabs.querySelectorAll('.dv-tab');
      if(buttons.length!==2)return;
      const names=ko?['킹 제임스 참고','ESV 참고']:['KJV','ESV'];
      const tip=ko?'LifeMoment 한글 참고 번역입니다. 공인 한국어 성경 번역본으로 확인된 본문은 아닙니다.':'LifeMoment Scripture selection; may be an excerpt.';
      buttons.forEach((button,i)=>{if(button.textContent!==names[i])button.textContent=names[i];if(button.title!==tip)button.title=tip;});
    });
  }
  let lastLanguage = language();
  function scan() {
    pending=false;
    localizeReferenceLabels();
    labelVersionTabs();
    const lang=language();
    if (active && (lang!==lastLanguage || !playbackVisible(active.group.root))) stop();
    for (const [root,g] of groups) {
      if (!root.isConnected || !g.bar.isConnected) { if(active && active.group===g) stop(); groups.delete(root); }
      else {updateAction(g);updateFavorite(g);if(lang!==lastLanguage)paint(g);}
    }
    if(active && !active.preview && active.text!==textFor(active.group))stop();
    lastLanguage=lang;
    for (const [selector,content] of definitions) {
      document.querySelectorAll(selector).forEach(root => {
        add(root,content);
      });
    }
    // Older topic pages use an unclassed wrapper around translation tabs.
    document.querySelectorAll('.dv-tabs').forEach(tabs => {
      const root = tabs.parentElement;
      if (root && root.querySelector(':scope > .dv-content')) {
        add(root,tabbedVerseSelector);
      }
    });
  }
  function schedule(){ if(!pending){ pending=true; requestAnimationFrame(scan); } }
  function init() {
    scan();
    const observer = new MutationObserver(records => {
      // Our own status/button changes must not start another scan.
      if(records.some(r => !(r.target.nodeType===1 ? r.target : r.target.parentElement)?.closest('.scripture-audio,.lang-switcher'))) schedule();
    });
    observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['lang','class','style','hidden','open','aria-hidden']});
    window.addEventListener('lifeword:languagechange',()=>{ stop(); schedule(); });
    window.addEventListener('lifemoment:favoriteschange',schedule);
    window.addEventListener('storage',event=>{if(event.key===voiceKey){preferredVoice=event.newValue||'';syncAllVoices();}schedule();});
    if(supported&&typeof synth.addEventListener==='function')synth.addEventListener('voiceschanged',syncAllVoices);
    else if(supported&&'onvoiceschanged' in synth)synth.onvoiceschanged=syncAllVoices;
    document.addEventListener('close',event=>{
      // Native daily reflection dialogs reset immediately on dismissal.
      // Do not alter the separate Korean voice chooser.
      for(const g of groups.values())if(g.actionFold && event.target?.contains?.(g.root)){g.action.open=false;g.lastActionVerse='';}
      schedule();
    },true);
    document.addEventListener('click',schedule,true);
    window.addEventListener('pagehide',()=>stop());
    document.addEventListener('visibilitychange',()=>{ if(document.hidden) stop(); });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true}); else init();
})();
