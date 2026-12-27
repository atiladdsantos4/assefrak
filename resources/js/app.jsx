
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

// Initialize Inertia with lazy-loaded pages
const pages = import.meta.glob('./Pages/**/*.jsx')

createInertiaApp({
    resolve: name => {
        const page = pages[`./Pages/${name}.jsx`]

        if (!page) {
            throw new Error(`Page not found: ${name}`)
        }

        return page()
    },

    setup({ el, App, props }) {
        createRoot(el).render(<App {...props} />)
    },
})
