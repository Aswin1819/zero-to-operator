/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />
declare module 'virtual:course' {
  const lessons: import('./lib/course').Lesson[]
  export default lessons
}
declare module 'virtual:search-docs' {
  const docs: import('./lib/search').Doc[]
  export default docs
}
