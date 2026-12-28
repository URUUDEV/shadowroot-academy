import './globals.css'
import type {Metadata} from 'next'
export const metadata:Metadata={title:'TaskHub | Shadowroot Academy',description:'Build. Understand. Secure.'}
export default function Layout({children}:{children:React.ReactNode}) {return <html lang="en"><body>{children}</body></html>}
