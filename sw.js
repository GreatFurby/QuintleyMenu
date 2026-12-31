// Keep the script URL and family data out of the service worker cache.
self.addEventListener('fetch',event=>{
 if(event.request.method==='GET' && new URL(event.request.url).origin===location.origin)
   event.respondWith(fetch(event.request,{cache:'no-cache'}));
});
