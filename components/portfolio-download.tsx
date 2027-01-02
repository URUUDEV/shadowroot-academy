'use client'
export function PortfolioDownload({filename,source,reflection}:{filename:string;source:string;reflection:string}){
 function download(){
  const blob=new Blob(['SHADOWROOT ACADEMY — PRIVATE PROJECT EVIDENCE\n\nSOURCE / TEST NOTES\n'+source+'\n\nREFLECTION\n'+reflection+'\n'],{type:'text/plain;charset=utf-8'})
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 return <button type="button" className="outline" onClick={download}>Download evidence (.txt)</button>
}
