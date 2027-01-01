import type { NextConfig } from 'next'
const config: NextConfig = {
  poweredByHeader:false,
  async headers(){return [
    {source:'/:path*',headers:[
      {key:'X-Content-Type-Options',value:'nosniff'},
      {key:'Referrer-Policy',value:'no-referrer'},
      {key:'X-Frame-Options',value:'SAMEORIGIN'},
      {key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'}
    ]},
    {source:'/sw.js',headers:[{key:'Cache-Control',value:'no-cache, no-store, must-revalidate'}]},
    // Only versioned, public artwork is cached immutably. Never cache authenticated pages or PDFs.
    {source:'/brand/optimized/:path*',headers:[{key:'Cache-Control',value:'public, max-age=31536000, immutable'}]}
  ]}
}
export default config
