/* eslint react/jsx-uses-vars: "error" */
import React from 'react'
import { renderToString } from 'react-dom/server'
import Root from './Root'
import AboutPage from './pages/AboutPage'

export function renderAbout() {
    const year = new Date().getFullYear()
    const markup = renderToString(
        <React.StrictMode>
            <Root pathname='/about/' AboutPageComponent={AboutPage} initialYear={year} />
        </React.StrictMode>,
    )
    return { markup, year }
}
