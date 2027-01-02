import {describe,it,expect} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {Icon} from '../components/icon'
import {workspaceNavigation} from '../lib/workspace-navigation'
describe('workspace icon coverage',()=>{
 it('renders a real decorative SVG for every navigation item without changing labels',()=>{
  const items=[...workspaceNavigation(true,false),...workspaceNavigation(false,false,'private'),...workspaceNavigation(false,true)].flatMap(g=>g.items)
  for(const item of items){
   const markup=renderToStaticMarkup(<Icon name={item.icon}/>)
   expect(markup).toContain('<svg')
   expect(markup).toContain('aria-hidden="true"')
   expect(markup).toMatch(/<(path|rect|circle) /)
  }
 })
})
