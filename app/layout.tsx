import './globals.css'
import type {Metadata} from 'next'
export const metadata:Metadata={title:'TaskHub | Shadowroot Academy',description:'Build. Understand. Secure.',icons:{icon:{url:'/brand/optimized/academy-logo-v1-112.webp',type:'image/webp',sizes:'112x112'},apple:'/brand/optimized/academy-logo-v1-112.webp'}}
export default function Layout({children}:{children:React.ReactNode}) {return <html lang="en"><body>{children}</body></html>}
