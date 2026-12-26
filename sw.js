// Keeps the app working with no internet, and always shows the newest version when online.
// After changing any file, raise the version number.
const C="checking-proformas-v14";
const F=["./","index.html","html2canvas.min.js","jspdf.umd.min.js","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png","pesco-logo.jpg","hamid.jpg"];
self.addEventListener("install",e=>{
  e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(u=>fetch(u,{cache:"reload"}).then(r=>{if(r.ok)return c.put(u,r)})))));
  self.skipWaiting();
});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const timeout=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error("slow")),ms))]);
self.addEventListener("fetch",e=>{
  const req=e.request,u=new URL(req.url);
  if(req.method!=="GET"||u.origin!==location.origin)return;            // Google Drive backups go straight to the internet
  const page=req.mode==="navigate"||u.pathname.endsWith("/")||u.pathname.endsWith(".html")||u.pathname.endsWith("sw.js");
  if(page){                                                            // the app page: newest from internet, saved copy when offline
    e.respondWith(timeout(fetch(req,{cache:"no-store"}),6000).then(r=>{
      if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put("index.html",c))}
      return r;
    }).catch(()=>caches.match("index.html").then(r=>r||caches.match("./"))));
    return;
  }
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(r=>r||fetch(req).then(n=>{const c=n.clone();caches.open(C).then(x=>x.put(req,c));return n})));
});
