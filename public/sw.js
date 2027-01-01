// TaskHub notifications only: no network caching or offline sensitive content.
self.addEventListener('push',event=>{
 let kind='activity';try{if(event.data?.json()?.kind==='class')kind='class'}catch{}
 event.waitUntil(self.registration.showNotification('Shadowroot Academy',{
 body:kind==='class'?'A class is coming up. Open TaskHub for the schedule.':'New activity in TaskHub. Open your account to view it.',
 icon:'/brand/optimized/academy-logo-v1-112.webp',tag:kind==='class'?'taskhub-class':'taskhub-update',data:{kind},renotify:false
 }))
})
self.addEventListener('notificationclick',event=>{
 const path=event.notification.data?.kind==='class'?'/live':'/notifications'
 event.notification.close()
 event.waitUntil((async()=>{
  const wins=await self.clients.matchAll({type:'window',includeUncontrolled:true})
  for(const win of wins)if(new URL(win.url).origin===self.location.origin){await win.navigate(path);return win.focus()}
  return self.clients.openWindow(path)
 })())
})
