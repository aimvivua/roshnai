// रोशनाई service worker: ऐप बिना इंटरनेट के भी खुले
const V='roshnai-v4';
const SHELL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    // ऐप की फ़ाइलें: पहले नेटवर्क (ताकि नया वर्ज़न मिले), न मिले तो कैश
    e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html'))));
  }else if(/fonts\.(googleapis|gstatic)\.com/.test(u.host)){
    // फ़ॉन्ट: कैश से, पीछे से ताज़ा
    e.respondWith(caches.match(r).then(m=>{const f=fetch(r).then(res=>{caches.open(V).then(x=>x.put(r,res.clone()));return res}).catch(()=>m);return m||f}));
  }
});
