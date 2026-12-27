import type { ComponentType } from 'react'
import lessons from 'virtual:course'
import modules from '@/content/modules.json'
import sources from '@/content/sources.json'

export type Tag = 'Sales' | 'Pitching' | 'Outreach' | 'Finance' | 'Careers' | 'Case Studies'
export interface Script { title: string; channel: string; body: string; note?: string }
export interface Question { q: string; options: string[]; answer: number; why: string }
export interface Lesson {
  slug: string; module: number; num: number; path: string
  title: string; summary: string; tags: Tag[]
  minutes: number; drill: number
  scripts?: Script[]; quiz?: Question[]
  headings: { depth: number; text: string; id: string }[]
  cites: string[]
}
export interface Module { id: number; title: string; summary: string }
export interface Source { title: string; url: string; note?: string }

export { lessons }
export const mods = (modules as Module[]).map((m) => ({ ...m, lessons: lessons.filter((l) => l.module === m.id) }))
export const allSources = sources as Record<string, Source>
export const tags: Tag[] = ['Sales', 'Pitching', 'Outreach', 'Finance', 'Careers', 'Case Studies']

const files = import.meta.glob<{ default: ComponentType }>('/src/content/lessons/**/*.mdx')
export const loadBody = (l: Lesson) => files[l.path]()
export const bySlug = (slug?: string) => lessons.find((l) => l.slug === slug)
export const pad = (n: number) => String(n).padStart(2, '0')
export const code = (l: Lesson) => `${pad(l.module)}.${pad(l.num)}`
