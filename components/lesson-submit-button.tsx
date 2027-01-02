'use client'
import React from 'react'
import {useFormStatus} from 'react-dom'
import {Icon} from './icon'
export function LessonSubmitButton({completed=false,label='Check & submit'}:{completed?:boolean;label?:string}){
 const {pending}=useFormStatus()
 return <button type="submit" className="primary" disabled={pending||completed} aria-busy={pending}><Icon name={completed?'check':'clipboard'} size={18}/>{completed?'Passed and saved':pending?'Saving your submission…':label}</button>
}
