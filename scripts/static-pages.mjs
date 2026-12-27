/** Writes one HTML file per page, so direct links work on static hosts and shared links show the right title. */
import fs from 'node:fs'
import path from 'node:path'
import { readLessons } from '../plugins/course-content.ts'

const html = fs.readFileSync('dist/index.html', 'utf8')
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const page = (file, title, desc) => {
  const out = path.join('dist', file)
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, html.replace(/<title>.*?<\/title>/, () => `<title>${esc(title)} | Zero to Operator</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, (_, a) => a + esc(desc)))
}
const lessons = readLessons()
for (const { meta } of lessons) page(`learn/${meta.slug}.html`, meta.title, meta.summary)
page('glossary.html', 'Glossary', 'Sales, startup and finance terms in plain words.')
page('pitch-builder.html', 'Pitch builder', 'Answer a few questions and get three versions of your pitch.')
page('reading.html', 'Reading list', 'Books and videos worth your time, with what to be careful about.')
page('print.html', 'Full handbook', 'The whole course on one page, ready to print.')
page('404.html', 'Page not found', 'That page does not exist.')
console.log(`static pages: ${lessons.length + 5}`)
