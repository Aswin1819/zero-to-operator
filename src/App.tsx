import { useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { Moon, Search, Sun } from 'lucide-react'
import { toggleTheme } from './lib/store'
import { SearchDialog } from './components/SearchDialog'
import Home from './pages/Home'
import LessonPage from './pages/LessonPage'
import { Glossary, PitchPage, PrintAll, Reading, NotFound } from './pages/Appendix'

const nav = [
  ['/', 'Course'], ['/glossary', 'Glossary'], ['/pitch-builder', 'Pitch builder'], ['/reading', 'Reading list'],
] as const

export default function App() {
  const [open, setOpen] = useState(false)
  const { pathname, hash } = useLocation()
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen((o) => !o) }
    }
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [])
  useEffect(() => { if (!hash) scrollTo({ top: 0, behavior: 'instant' }) }, [pathname])

  return (
    <>
      <a href="#main" className="no-print sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:bg-panel focus:px-3 focus:py-2">Skip to content</a>
      <header className="no-print sticky top-0 z-30 border-b border-line bg-panel">
        <div className="flex h-14 items-center gap-2 px-4 lg:px-6">
          <Link to="/" className="flex min-h-11 shrink-0 items-center gap-2.5 font-display text-[1.05rem] font-bold">
            <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" className="size-7" /><span className="max-[359px]:sr-only">Zero to Operator</span>
          </Link>
          <nav aria-label="Main" className="ml-4 hidden gap-1 md:flex">
            {nav.map(([to, label]) => (
              <NavLink key={to} to={to} end className={({ isActive }) =>
                `rounded-md px-3 py-2 text-sm ${isActive || (to === '/' && pathname.startsWith('/learn')) ? 'font-semibold text-brand-ink' : 'text-soft hover:text-ink'}`}>{label}</NavLink>
            ))}
          </nav>
          <button onClick={() => setOpen(true)} className="ml-auto flex h-11 min-w-0 items-center gap-2 rounded-lg border border-line bg-bg px-3 text-sm text-soft hover:border-line-strong md:w-64">
            <Search size={16} aria-hidden /> <span>Search</span>
            <kbd className="ml-auto hidden font-mono text-xs md:block">Ctrl K</kbd>
          </button>
          <button onClick={toggleTheme} aria-label="Switch between light and dark theme" className="grid size-11 place-items-center rounded-lg text-soft hover:bg-sunk hover:text-ink">
            <Moon size={18} className="dark:hidden" /><Sun size={18} className="hidden dark:block" />
          </button>
        </div>
      </header>
      {/* Scrolls away with the page, so phones keep the screen for reading. */}
      <nav aria-label="Main, small screens" className="no-print flex overflow-x-auto border-b border-line bg-panel px-1 md:hidden">
        {nav.map(([to, label]) => <NavLink key={to} to={to} end className={({ isActive }) => `flex min-h-11 flex-1 items-center justify-center whitespace-nowrap px-2.5 text-sm ${isActive || (to === '/' && pathname.startsWith('/learn')) ? 'font-semibold text-brand-ink' : 'text-soft'}`}>{label}</NavLink>)}
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/learn/:slug" element={<LessonPage key={pathname} />} />
        <Route path="/glossary" element={<Glossary />} />
        <Route path="/pitch-builder" element={<PitchPage />} />
        <Route path="/reading" element={<Reading />} />
        <Route path="/print" element={<PrintAll />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      {open && <SearchDialog onClose={() => setOpen(false)} />}
    </>
  )
}
