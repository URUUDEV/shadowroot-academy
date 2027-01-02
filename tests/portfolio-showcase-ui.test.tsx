import React from 'react'
import {it,expect} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {PortfolioShowcase} from '../components/portfolio-showcase'
import {portfolioItems} from '../lib/portfolio-report'
it('renders a private evidence card and a disabled PDF button before privacy review',()=>{
 const items=portfolioItems({code:'<h1>Fictional page</h1>',reflection:'A fictional task list.',completed:true,score:100},null,[])
 const html=renderToStaticMarkup(<PortfolioShowcase items={items} feedback={[{key:'html',text:'Good effort.'}]}/>)
 expect(html).toContain('Private saved evidence and feedback')
 expect(html).toContain('Instructor feedback (private)')
 expect(html).toContain('GitHub repository (optional)')
 expect(html).toContain('Screenshot (optional)')
 expect(html).toContain('Save draft file')
 expect(html).toContain('Download portfolio PDF')
 expect(html).toMatch(/<button[^>]*class="primary"[^>]*disabled=""/)
 expect(html).not.toContain('dangerouslySetInnerHTML')
 expect(html).toContain('&lt;h1&gt;')
})
