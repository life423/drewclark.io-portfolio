import React, { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import useNavigationState from './hooks/useNavigationState';
import ErrorBoundary from './components/ErrorBoundary';
import { FocusProvider } from './contexts/FocusContext';
import { ANIMATION } from './styles/constants';
import logger from './utils/logger';
import { ABOUT_METADATA } from './content/about';
// Layout and Hero are the above-the-fold content, so they ship in the main bundle:
// lazy-loading them put an extra round trip in front of the first paint
import Layout from './components/layout/Layout';
import Hero from './components/hero/Hero';

// The projects section is below the fold and large, so it loads on its own
const ProjectsContainer = lazy(() => import('./components/projects/ProjectsContainer'));
const LazyAboutPage = lazy(() => import('./pages/AboutPage'));

// Optimized loading fallback component with precomputed dimensions to prevent layout shifts
const LoadingFallback = () => (
    <div className="p-8 flex justify-center items-center" style={{ minHeight: "200px" }}>
        <div className="animate-pulse motion-reduce:animate-none text-center" role="status" aria-busy="true">
            <span className="sr-only">Loading content…</span>
            <div aria-hidden="true" className="h-6 w-32 bg-brandGray-700 rounded mb-3 mx-auto" style={{ height: "24px", width: "128px" }}></div>
            <div aria-hidden="true" className="h-4 w-48 bg-brandGray-700 rounded mx-auto" style={{ height: "16px", width: "192px" }}></div>
        </div>
    </div>
);

// Error logging function for ErrorBoundary
const logError = (error, errorInfo) => {
    logger.error('App Error', 'AppRoot', error, errorInfo);
};

// Main content component (memoized to prevent unnecessary re-renders)
// Code split with separate chunks for above-the-fold and below-the-fold content
const MainContent = React.memo(({ isAboutPage, AboutPageComponent = LazyAboutPage }) => {
    if (isAboutPage) {
        return (
            <ErrorBoundary onError={logError}>
                <Suspense fallback={
                    <div className="min-h-screen bg-brandGray-900" style={{ minHeight: '100svh', paddingTop: 'var(--site-nav-rest-height, 5rem)' }}>
                        <LoadingFallback />
                    </div>
                }>
                    <AboutPageComponent />
                </Suspense>
            </ErrorBoundary>
        );
    }
    return (
        <main className='flex flex-col min-h-screen'>
            <ErrorBoundary onError={logError}>
                <Suspense fallback={<LoadingFallback />}>
                    <Hero />
                </Suspense>
            </ErrorBoundary>
            
            <div id="projects" className='portfolio-work-entry relative z-[1]'>
                <ErrorBoundary 
                    onError={logError}
                    fallback={
                        <div className="p-8 text-center text-brandOrange-300">
                            <h2 className="text-xl mb-2">Project section couldn't load</h2>
                            <p>Please refresh the page to try again.</p>
                        </div>
                    }
                >
                    {/* Use an IntersectionObserver-based lazy loading to defer loading until needed */}
                    <Suspense fallback={<LoadingFallback />}>
                        <ProjectsContainer />
                    </Suspense>
                </ErrorBoundary>
            </div>
        </main>
    );
});

// Add display name for debugging
MainContent.displayName = 'MainContent';

export default function App({ pathname, AboutPageComponent, initialYear }) {
    const isAboutPage = pathname.replace(/\/+$/, '') === '/about';
    // Native page links keep routing predictable; update the dev-server head too.
    // The production build emits the same metadata in /about/index.html.
    useEffect(() => {
        if (!isAboutPage) return;
        document.title = ABOUT_METADATA.title;
        const values = {
            'meta[name="description"]': ABOUT_METADATA.description,
            'meta[property="og:title"]': ABOUT_METADATA.title,
            'meta[property="og:description"]': ABOUT_METADATA.description,
            'meta[property="og:url"]': ABOUT_METADATA.url,
            'meta[property="og:image"]': ABOUT_METADATA.image,
            'meta[property="og:image:alt"]': ABOUT_METADATA.imageAlt,
            'meta[property="og:image:width"]': '800',
            'meta[property="og:image:height"]': '800',
            'meta[name="twitter:title"]': ABOUT_METADATA.title,
            'meta[name="twitter:description"]': ABOUT_METADATA.description,
            'meta[name="twitter:image"]': ABOUT_METADATA.image,
        };
        Object.entries(values).forEach(([selector, content]) => {
            document.querySelector(selector)?.setAttribute('content', content);
        });
        document.querySelector('link[rel="canonical"]')?.setAttribute('href', ABOUT_METADATA.url);
    }, []);
    // Initialize module logger
    const appLogger = useMemo(() => logger.getLogger('App'), []);
    
    // Get navigation state
    const navigationState = useNavigationState();
    const { drawerOpen } = navigationState;

    // Loading state
    const [initialLoading, setInitialLoading] = useState(true);
    
    // Handle initial loading animation
    useEffect(() => {
        appLogger.debug('App mounting, setting initial loading timer');
        
        const timer = setTimeout(() => {
            setInitialLoading(false);
            appLogger.debug('Initial loading complete');
        }, ANIMATION.EXTRA_LONG);

        return () => {
            clearTimeout(timer);
            appLogger.debug('App unmounting, cleared timer');
        };
    }, [appLogger]);
    
    // Calculate whether to show progress indicators based on app state
    const progressBarVisible = useMemo(
        () => !initialLoading && !drawerOpen,
        [initialLoading, drawerOpen]
    );

    // Enhanced navigation state with progress bar visibility (memoized to prevent unnecessary re-renders)
    const enhancedNavigationState = useMemo(
        () => ({
            ...navigationState,
            progressBarVisible
        }),
        [navigationState, progressBarVisible]
    );

    return (
        <ErrorBoundary onError={logError}>
            <FocusProvider>
                <Suspense fallback={<LoadingFallback />}>
                    <Layout {...enhancedNavigationState} isAboutPage={isAboutPage} initialYear={initialYear}>
                        <MainContent isAboutPage={isAboutPage} AboutPageComponent={AboutPageComponent} />
                    </Layout>
                </Suspense>
            </FocusProvider>
        </ErrorBoundary>
    );
}
