const CACHE = 'lifemoment-static-v322';
const PRECACHE = [
    './assets/js/external-resources.js?v=322',
    './new-year-card-ko.html', './assets/js/external-resources.js?v=321', './new-year-card-en.html', './assets/js/external-resources.js?v=320',
    './feedback.html', './ko/feedback.html', './assets/js/site-feedback.js?v=317', './assets/js/external-resources.js?v=317', './assets/js/external-resources.js?v=318',
    "./backup.html", "./ko/backup.html", "./assets/js/private-backup.js?v=309",
    './hymn-library.html', './ko/hymn-library.html', './reading-plans.html', './ko/reading-plans.html', './bible-history.html', './ko/bible-history.html', './bible-learning.html', './ko/bible-learning.html', './spiritual-growth.html', './ko/spiritual-growth.html', './mission-center.html', './ko/mission-center.html',
      './',
      './index.html',
      './assets/js/menu-analytics.js?v=295',
      './privacy.html',
      './ko/privacy.html',
      './ko/index.html',
      './sanctuary.html',
      './ko/sanctuary.html',
      './assets/css/sanctuary.css?v=20261227e',
      './assets/js/sanctuary.js?v=20261228a',
      './assets/js/sanctuary-daily.js?v=275',
      './robots.txt',
      './sitemap.xml',
      './open-gemini.html',
      './open-grok.html',
      './devotion.html',
      './prayer.html',
      './comfort.html',
      './topics.html',
      './gallery.html',
      './ai-playground.html',
      './assets/css/ai-playground-v2.css?v=20261228f',
      './assets/js/ai-playground-v2.js?v=277',
      './missions.html',
      './assets/css/missions-frame.css?v=1',
      './assets/js/missions-frame.js?v=1',
      './assets/js/missions-pdf-viewer.mjs?v=1',
      './missions-outreach-map.html',
      './paul-missionary-journeys-en.html',
      './paul-missionary-journeys-ko.html',
      './living-word.html',
      './bible-verses-for-anxiety.html',
      './bible-verses-for-grief.html',
      './bible-verses-for-healing.html',
      './prayers-for-healing.html',
      './bible-verses-for-loneliness.html',
      './bible-verses-for-fear.html',
      './bible-verses-for-sleep.html',
      './prayer-before-surgery.html',
      './prayer-for-sick-family.html',
      './en/bible-verses-for-anxiety.html',
      './en/bible-verses-for-grief.html',
      './en/bible-verses-for-healing.html',
      './en/prayers-for-healing.html',
      './en/bible-verses-for-loneliness.html',
      './en/bible-verses-for-fear.html',
      './en/bible-verses-for-sleep.html',
      './en/prayer-before-surgery.html',
      './en/prayer-for-sick-family.html',
      './en/bible-verses-for-forgiveness.html',
      './en/bible-verses-for-depression.html',
      './en/prayer-for-anxiety.html',
      './en/prayer-for-family.html',
      './en/bible-verses-before-surgery.html',
      './ko/bible-verses-for-anxiety.html',
      './ko/bible-verses-for-grief.html',
      './ko/bible-verses-for-healing.html',
      './ko/prayers-for-healing.html',
      './ko/bible-verses-for-loneliness.html',
      './ko/bible-verses-for-fear.html',
      './ko/bible-verses-for-sleep.html',
      './ko/prayer-before-surgery.html',
      './ko/prayer-for-sick-family.html',
      './ko/bible-verses-for-forgiveness.html',
      './ko/bible-verses-for-depression.html',
      './ko/prayer-for-anxiety.html',
      './ko/prayer-for-family.html',
      './ko/bible-verses-before-surgery.html',
      './manifest.json',
      './ko/manifest.json',
      './assets/css/app.css?v=20261114d',
      './assets/css/app.css?v=20260813g',
      './assets/css/app.css?v=20261001b',
      './assets/css/seo-pages.css?v=20260924a',
      './assets/js/app.js?v=282',
      './assets/js/lang.js?v=264',
      './assets/js/pwa.js?v=295',
      './assets/js/data.js?v=275',
      './assets/img/app-icon.png',
      './assets/img/social-preview-v11.png'
    ];
const CORE = [
  './assets/css/reading-size-global.css?v=296', './assets/js/reading-size-global.js?v=295',
  './mission-center.html?lang=en', './mission-center.html?lang=ko', './assets/css/mission-center.css?v=293', './assets/js/mission-center-data.js?v=293', './assets/js/mission-center.js?v=294',
  './spiritual-growth.html?lang=en', './spiritual-growth.html?lang=ko', './assets/css/spiritual-growth.css?v=292', './assets/js/spiritual-growth.js?v=292',
  './bible-learning.html?lang=en', './bible-learning.html?lang=ko', './assets/css/bible-learning.css?v=291', './assets/js/bible-learning-data.js?v=291', './assets/js/bible-learning.js?v=295',
  './bible-history.html?lang=en', './bible-history.html?lang=ko', './bible-history.html?lang=en&tab=map', './bible-history.html?lang=ko&tab=map', './assets/css/bible-history.css?v=314', './assets/js/bible-history-data.js?v=284', './assets/js/bible-history.js?v=314',
  './reading-plans.html?lang=en', './reading-plans.html?lang=ko', './assets/css/reading-plans.css?v=290', './assets/js/reading-plans-data.js?v=283', './assets/js/reading-plans.js?v=290',
  './assets/css/topic-hymns.css?v=280', './assets/css/topic-study.css?v=282', './assets/js/topic-study.js?v=282', './assets/css/hymn-library.css?v=301', './assets/js/hymn-library.js?v=281', './hymn-library.html?lang=en', './hymn-library.html?lang=ko', './assets/js/topic-hymn-player.js?v=280',
  './assets/css/external-resources.css?v=277', './assets/js/external-resources.js?v=295', './assets/js/external-resources.js?v=301',
  './assets/css/emotion-situation-fold.css?v=274',
  './bible-study.html', './ko/bible-study.html',
  './assets/css/bible-study.css?v=288', './assets/js/bible-study.js?v=295',
  './assets/css/topic-reading.css?v=266',
  './assets/js/topic-reading.js?v=266',
  './assets/css/floating-language.css?v=265',
  './assets/js/floating-language.js?v=265',
  './assets/js/scripture-action.js?v=264',
  './assets/js/lang.js?v=264',
  './assets/css/scripture-audio.css?v=300',
  './assets/js/scripture-audio.js?v=304',
  './sanctuary.html',
  './ko/sanctuary.html',
  './assets/css/sanctuary.css?v=20261227e',
  './assets/css/app.css?v=20261114d',
  './assets/js/sanctuary.js?v=20261228a',
  './assets/js/sanctuary-daily.js?v=275'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // One missing optional resource must not prevent the new worker activating.
    const paths=[...new Set([...CORE,...PRECACHE])];
    for(let i=0;i<paths.length;i+=8) await Promise.allSettled(paths.slice(i,i+8).map(path=>cache.add(new Request(new URL(path,self.location.href),{cache:'reload'}))));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('lifemoment-static-') && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

function isFreshResource(url) {
  return url.origin === self.location.origin && (/^\/(?:en|ko)\/(?:bible-verses-|prayers?-)[^/]+\.html$/.test(url.pathname) || [
    '/mission-center.html', '/assets/css/mission-center.css', '/assets/js/mission-center-data.js', '/assets/js/mission-center.js', '/spiritual-growth.html', '/assets/css/spiritual-growth.css', '/assets/js/spiritual-growth.js', '/bible-learning.html', '/assets/css/bible-learning.css', '/assets/js/bible-learning-data.js', '/assets/js/bible-learning.js', '/bible-history.html', '/assets/css/bible-history.css', '/assets/js/bible-history-data.js', '/assets/js/bible-history.js', '/reading-plans.html', '/assets/css/reading-plans.css', '/assets/js/reading-plans-data.js', '/assets/js/reading-plans.js', '/assets/css/topic-hymns.css', '/assets/css/topic-study.css', '/assets/js/topic-study.js', '/assets/css/hymn-library.css', '/assets/js/hymn-library.js', '/hymn-library.html', '/assets/js/topic-hymn-player.js', '/assets/css/external-resources.css', '/assets/js/external-resources.js', '/open-gemini.html', '/open-grok.html', '/bible-study.html', '/ko/bible-study.html', '/assets/css/bible-study.css', '/assets/js/bible-study.js',
    '/hymn-library.html', '/ko/hymn-library.html', '/reading-plans.html', '/ko/reading-plans.html', '/bible-history.html', '/ko/bible-history.html', '/bible-learning.html', '/ko/bible-learning.html', '/spiritual-growth.html', '/ko/spiritual-growth.html', '/mission-center.html', '/ko/mission-center.html',
    '/', '/index.html', '/ko/', '/ko/index.html', '/privacy.html', '/ko/privacy.html', '/assets/js/menu-analytics.js', '/assets/css/emotion-situation-fold.css', '/assets/css/scripture-audio.css', '/assets/js/scripture-audio.js', '/assets/js/scripture-action.js', '/assets/js/lang.js', '/assets/css/topic-reading.css', '/assets/js/topic-reading.js', '/assets/css/floating-language.css', '/assets/js/floating-language.js',
    '/missions.html', '/missions-outreach-map.html', '/paul-missionary-journeys-en.html', '/paul-missionary-journeys-ko.html', '/assets/css/missions-frame.css', '/assets/js/missions-frame.js', '/assets/js/missions-pdf-viewer.mjs', '/ai-playground.html', '/assets/css/ai-playground-v2.css', '/assets/js/ai-playground-v2.js', '/gallery-admin.html', '/assets/js/travel-admin.js',
    '/sanctuary.html', '/ko/sanctuary.html', '/assets/css/sanctuary.css',
    '/assets/js/sanctuary.js', '/assets/js/sanctuary-daily.js',
    '/assets/css/app.css', '/assets/js/app.js', '/devotion.html', '/prayer.html', '/comfort.html', '/topics.html', '/living-word.html'
  ].includes(url.pathname));
}

// A public static page serves the same HTML for its supported query-string
// deep links. Its scripts read the original URL (language, tab, or reference).
// Never use this fallback for an unknown or administrator route.
const PUBLIC_NAV=new Set(['./ko/',...CORE,...PRECACHE].map(path=>new URL(path,self.location.href).pathname).filter(path=>path==='/'||path==='/ko/'||path.endsWith('.html')));
async function cachedResponse(request,cache,url){
  const exact=await cache.match(request);
  if(exact)return exact;
  if(request.mode!=='navigate'||!PUBLIC_NAV.has(url.pathname))return undefined;
  const clean=new URL(url.pathname,url.origin);
  if(url.search){const plain=await cache.match(clean.href);if(plain)return plain;}
  const equivalent={'/':'/index.html','/index.html':'/','/ko/':'/ko/index.html','/ko/index.html':'/ko/'}[url.pathname];
  if(equivalent)return await cache.match(new URL(equivalent,url.origin).href);
  return undefined;
}
function mayCache(response){
  return response.status===200 && !/(?:^|,)\s*(?:no-store|private)(?:\s*(?:=|,|$))/i.test(response.headers.get('Cache-Control')||'');
}
async function saveResponse(request,response,cache){
  try{
    if(mayCache(response))await cache.put(request,response.clone());
    else if(response.status===200)await cache.delete(request);
  }catch(_){}
}
async function fromNetwork(request, cache, url) {
  try {
    const response = await fetch(request, {cache:'no-cache'});
    if (response.status === 200) {
      await saveResponse(request,response,cache);
      return response;
    }
    if (response.status < 500) return response;
    const saved = await cachedResponse(request,cache,url);
    return saved || response;
  } catch (error) {
    const saved = await cachedResponse(request,cache,url);
    if (saved) return saved;
    throw error;
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || request.headers.has('Range') || request.headers.has('Authorization') || request.cache==='no-store' || /(?:^|\/)gallery-admin\.html$/i.test(url.pathname) || url.pathname==='/assets/js/travel-admin.js') return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // Fresh online, with the already-cached public page available for offline deep links.
    if (request.mode === 'navigate' || /\.(?:m?js|css)$/.test(url.pathname) || isFreshResource(url)) {
      try { return await fromNetwork(request,cache,url); } catch (error) {
        if(request.mode==='navigate') return new Response('Offline — reconnect to open this page. · 인터넷 연결 후 다시 열어주세요.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
        throw error;
      }
    }
    const saved = await cache.match(request);
    if (saved) return saved;
    const response = await fetch(request);
    await saveResponse(request,response,cache);
    return response;
  })());
});
