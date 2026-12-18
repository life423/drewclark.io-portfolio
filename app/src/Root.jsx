/* eslint react/jsx-uses-vars: "error" */
import React from 'react'
import App from './App'

const ContactMessagesAdmin = React.lazy(() => import('./components/admin/ContactMessagesAdmin'))

function OfflineNotification() {
    // The initial render must match the prerender even on an offline browser.
    const [isOffline, setIsOffline] = React.useState(false)

    React.useEffect(() => {
        const update = () => setIsOffline(!navigator.onLine)
        update()
        window.addEventListener('online', update)
        window.addEventListener('offline', update)
        return () => {
            window.removeEventListener('online', update)
            window.removeEventListener('offline', update)
        }
    }, [])

    if (!isOffline) return null
    return (
        <div style={{
            position: 'fixed', bottom: '1rem', right: '1rem', background: '#f56565',
            color: 'white', padding: '0.5rem 1rem', borderRadius: '0.25rem',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)', zIndex: 9999,
        }}>
            You are currently offline. Some features may be limited.
        </div>
    )
}

export default function Root({ pathname, AboutPageComponent, initialYear = new Date().getFullYear() }) {
    React.useEffect(() => {
        const container = document.getElementById('root')
        container.dataset.ready = 'true'
        return () => { delete container.dataset.ready }
    }, [])

    return (
        <>
            {pathname === '/admin-messages' || pathname === '/admin' ? (
                <React.Suspense fallback={null}>
                    <ContactMessagesAdmin />
                </React.Suspense>
            ) : (
                <App pathname={pathname} AboutPageComponent={AboutPageComponent} initialYear={initialYear} />
            )}
            <OfflineNotification />
        </>
    )
}
