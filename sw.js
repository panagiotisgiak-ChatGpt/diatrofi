const VERSION='0.32'
const prefix='diatrofi-pwa-',cacheName=prefix+VERSION
const files=['index.html','foods.js','manifest.webmanifest','icon-192.png','icon-512.png','plate-maskable.png','apple-touch-icon.png']
const url=x=>new URL(x,self.registration.scope).href
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(cacheName)
 await c.addAll(files.map(x=>new Request(url(x),{cache:'reload'})))
 const page=await (await c.match(url('index.html'))).text()
 const foods=await (await c.match(url('foods.js'))).text()
 if(!page.includes('Έκδοση '+VERSION)||!foods.includes('"release":"'+VERSION+'"')){
  await caches.delete(cacheName)
  throw new Error('Pending deployment')
 }
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url)
 if(req.method!=='GET'||!u.href.startsWith(self.registration.scope))return
 const file=u.pathname.slice(new URL(self.registration.scope).pathname.length)||'index.html'
 if(!files.includes(file))return
 e.respondWith((async()=>{
 const c=await caches.open(cacheName)
 return (await c.match(url(file)))||fetch(req)
 })())
})
