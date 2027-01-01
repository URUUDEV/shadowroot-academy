// TaskHub notifications only: no network caching or offline sensitive content.
self.addEventListener('push',event=>{
 event.waitUntil(self.registration.showNotification('Shadowroot Academy',{
 body:'New activity in TaskHub. Open your account to view it.',
 icon:'/brand/optimized/academy-logo-v1-112.webp',tag:'taskhub-update',renotify:false
 }))
})
self.addEventListener('notificationclick',event=>{
 event.notification.close()
 event.waitUntil((async()=>{
  const wins=await self.clients.matchAll({type:'window',includeUncontrolled:true})
  for(const win of wins)if(new URL(win.url).origin===self.location.origin){await win.navigate('/notifications');return win.focus()}
  return self.clients.openWindow('/notifications')
 })())
})
