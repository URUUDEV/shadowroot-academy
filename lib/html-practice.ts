/** Formative checks against the sanitized, inert preview tree, never raw source. */
type QueryTree={querySelectorAll:(selector:string)=>ArrayLike<{textContent:string|null}>}
export function practiceChecks(tree:QueryTree){
 const visible=(s:string)=>Array.from(tree.querySelectorAll(s)).filter(el=>!!el.textContent?.trim()).length
 return {'Heading with text':visible('h1')>0,'Paragraph with text':visible('p')>0,'List with four items':visible('ul > li,ol > li')>=4,'Label and input':visible('label')>0&&tree.querySelectorAll('input').length>0,'Button with text':visible('button')>0}
}
