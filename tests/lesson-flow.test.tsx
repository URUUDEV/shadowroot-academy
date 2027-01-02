import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {describe,it,expect} from 'vitest'
import {initialLessonPhase,adjacentPhase,lessonPhases} from '../lib/lesson-flow'
import {LessonFlow} from '../components/lesson-flow'
import {LessonSubmitButton} from '../components/lesson-submit-button'

describe('guided lesson flow',()=>{
 it('starts on understanding and returns to official results after an attempt or error',()=>{
  expect(initialLessonPhase(false)).toBe('learn')
  expect(initialLessonPhase(false,'locked')).toBe('learn')
  expect(initialLessonPhase(true)).toBe('submit')
  for(const response of ['marked','failed','mark-failed','invalid'])expect(initialLessonPhase(false,response)).toBe('submit')
 })
 it('has three ordered stages and does not wrap at the boundaries',()=>{
  expect(lessonPhases.map(p=>p.id)).toEqual(['learn','practice','submit'])
  expect(adjacentPhase('learn',-1)).toBeNull()
  expect(adjacentPhase('learn',1)).toBe('practice')
  expect(adjacentPhase('practice',-1)).toBe('learn')
  expect(adjacentPhase('practice',1)).toBe('submit')
  expect(adjacentPhase('submit',1)).toBeNull()
 })
 it('renders all panels but selects and exposes only the intended first section',()=>{
  const html=renderToStaticMarkup(<LessonFlow learn={<p>Concept</p>} practice={<p>Try it</p>} submit={<textarea name="reflection" defaultValue="Fictional practice notes"/>}/>)
  expect(html).toContain('aria-current="step"')
  expect(html.match(/hidden=""/g)).toHaveLength(2)
  expect(html).toContain('Concept')
  expect(html).toContain('Try it')
  expect(html).toContain('Fictional practice notes')
  expect(html).toContain('Only a successful official submission unlocks')
 })
 it('shows results on return without showing the other panels',()=>{
  const html=renderToStaticMarkup(<LessonFlow initial="submit" learn="Concept" practice="Try it" submit="Official result"/>)
  expect(html).toMatch(/class="lesson-phase selected"[^>]*aria-current="step"[^>]*aria-controls="[^"]+-submit"/)
  expect(html).toContain('Official result')
  expect(html).toContain('Back: Practice')
 })
 it('has a real form submission and disables already passed tasks',()=>{
  const ready=renderToStaticMarkup(<LessonSubmitButton/>)
  const passed=renderToStaticMarkup(<LessonSubmitButton completed/>)
  expect(ready).toContain('type="submit"')
  expect(ready).not.toContain('disabled=""')
  expect(passed).toContain('disabled=""')
  expect(passed).toContain('Passed and saved')
 })
})
