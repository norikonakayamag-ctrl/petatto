const prefix='petatto:'+self.registration.scope+':',version=prefix+'3'
const files=['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png']
self.addEventListener('install',event=>event.waitUntil(caches.open(version).then(c=>c.addAll(files))))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET')return
 const url=new URL(req.url);url.search=''
 const root=self.registration.scope
 const key=url.href===root?new URL('index.html',root).href:url.href
 if(!files.some(path=>new URL(path,root).href===key))return
 event.respondWith((async()=>{
 const c=await caches.open(version)
 try{
 const r=await fetch(req)
 if(r.ok){try{await c.put(key,r.clone())}catch{}return r}
 return await c.match(key)||r
 }catch{return await c.match(key)||Response.error()}
 })())
})

