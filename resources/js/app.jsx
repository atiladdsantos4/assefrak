import { createInertiaApp, router } from '@inertiajs/react'
import { createRoot } from 'react-dom/client'
import './echo'

// Initialize database mode for this browser tab
const params = new URLSearchParams(window.location.search)
const initialMode = params.get('database_mode')

if (initialMode) {
    sessionStorage.setItem('database_mode', initialMode)
}

// Add database mode to every Inertia visit
router.on('before', (event) => {
    event.detail.visit.headers = {
        ...event.detail.visit.headers,
        'X-Database-Mode':
            sessionStorage.getItem('database_mode') || 'production',
    }
})

createInertiaApp({
  resolve: name => {
    const pages = import.meta.glob('./Pages/**/*.jsx', { eager: true })
    return pages[`./Pages/${name}.jsx`]
  },
  setup({ el, App, props }) {
    createRoot(el).render(<App {...props} />)
  },
})
