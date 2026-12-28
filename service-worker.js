self.addEventListener('install', event => {
  event.waitUntil(
    caches.open('lifemoment-static-v222').then(cache => cache.addAll([
      './',
      './index.html',
      './ko/index.html',
      './sanctuary.html',
      './ko/sanctuary.html',
      './assets/css/sanctuary.css?v=20261227b',
      './assets/js/sanctuary.js',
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
      './missions.html',
      './paul-missionary-journeys-en.html',
      './paul-missionary-journeys-ko.html',
      './assets/documents/paul-missionary-travels-english.pdf',
      './assets/documents/Paul-missionary-travel-korean.pdf',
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
      './assets/css/seo-pages.css?v=20260924a',
      './assets/js/app.js?v=20261227a',
      './assets/js/lang.js?v=20260815c',
      './assets/js/pwa.js?v=20261114c',
      './assets/js/data.js?v=20260602a',
      './assets/img/app-icon.png',
      './assets/img/social-preview-v11.png'
    ])).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys
        .filter(key => key !== 'lifemoment-static-v222')
        .map(key => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') {
    return;
  }
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) {
        return cached;
      }
      return fetch(event.request).then(response => {
        const copy = response.clone();
        caches.open('lifemoment-static-v222').then(cache => cache.put(event.request, copy));
        return response;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
