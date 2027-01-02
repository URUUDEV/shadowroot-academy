import type {IconName} from '@/lib/workspace-navigation'
import type {ReactNode} from 'react'
/** Original, lightweight outline icons. Labels supply accessible names. */
const shapes:Record<IconName,ReactNode>={
 dashboard:<><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="5" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="10" width="8" height="11" rx="1.5"/></>,
 book:<><path d="M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1v15"/><path d="M6 8h3m-3 4h3m6-4h3m-3 4h3"/></>,
 code:<><rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M3 8h18M9 11l-3 3 3 3m6-6 3 3-3 3m-2-6-2 6"/></>,
 video:<><rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/></>,
 git:<><circle cx="7" cy="5" r="2"/><circle cx="7" cy="19" r="2"/><circle cx="17" cy="6" r="2"/><path d="M7 7v10m10-9c0 5-6 5-10 5"/></>,
 download:<><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></>,
 clipboard:<><rect x="5" y="5" width="14" height="16" rx="2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6m-6 4h6"/></>,
 library:<><path d="M4 4h4v16H4zm6 0h4v16h-4zm7 1 3-1 3 15-3 1zM3 21h19"/></>,
 id:<><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8" cy="10" r="2"/><path d="M5 16v-1a3 3 0 0 1 6 0v1m3-6h4m-4 4h4"/></>,
 award:<><circle cx="12" cy="9" r="6"/><path d="m8 14-2 7 6-3 6 3-2-7m-6-5 2 2 3-4"/></>,
 chat:<><path d="M21 11a8 8 0 0 1-8 8H8l-5 3 1-6a8 8 0 0 1-1-5 8 8 0 0 1 8-8h2a8 8 0 0 1 8 8Z"/><path d="M7 10h10m-10 4h6"/></>,
 bell:<><path d="M5 9c0-4 2-6 7-6s7 2 7 6v5l2 3H3l2-3V9m4 11a3 3 0 0 0 6 0"/></>,
 checklist:<><rect x="3" y="3" width="18" height="18" rx="2"/><path d="m6 8 1.5 1.5L10 7m3 1h5M6 15l1.5 1.5L10 14m3 1h5"/></>,
 target:<><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></>,
 calendar:<><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-14 4h2m4 0h2m-8 4h2"/></>,
 skills:<><path d="M3 19h18M5 16v-5m5 5V7m5 9v-9m4 9V3"/></>,
 portfolio:<><rect x="3" y="6" width="18" height="15" rx="2"/><path d="M8 6V3h8v3M3 12c6 4 12 4 18 0m-9 1v3"/></>,
 chart:<><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 16v-4m5 4V8m5 8V5"/></>,
 spark:<><path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3Zm7-1v4m-2-2h4"/></>,
 users:<><circle cx="9" cy="8" r="3"/><path d="M3 20v-3a6 6 0 0 1 12 0v3H3m14-15a3 3 0 0 1 0 6m1 3a5 5 0 0 1 3 5v1"/></>,
 presentation:<><rect x="3" y="3" width="18" height="13" rx="1.5"/><path d="M12 16v5m-5 0 5-5 5 5M7 12l3-3 3 2 4-5"/></>,
 shield:<><path d="m12 3 8 3v5c0 5-3 8-8 10-5-2-8-5-8-10V6l8-3Z"/><path d="m8 12 3 3 5-6"/></>,
 history:<><path d="M3 11a9 9 0 1 1 2.7 7M3 5v6h6m3-4v5l4 2"/></>,
 logout:<><path d="M10 4H4v16h6m4-13 5 5-5 5m-5-5h10"/></>,
 arrow:<path d="M4 12h15m-6-6 6 6-6 6"/>,
 lock:<><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4m-4 4v2"/></>,
 check:<><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></>,
 user:<><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></>,
 clock:<><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></>,
 chevron:<path d="m9 6 6 6-6 6"/>,
 help:<><circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2m0 3h.01"/></>,
 menu:<path d="M4 6h16M4 12h16M4 18h16"/>,
 close:<path d="m6 6 12 12M18 6 6 18"/>
}
export function Icon({name,size=20,className}:{name:IconName;size?:number;className?:string}){
 return <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{shapes[name]}</svg>
}
