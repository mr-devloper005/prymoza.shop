import { Hanken_Grotesk, Inter } from 'next/font/google'

// Self-hosted at build time. The site CSP only allows same-origin styles and
// fonts, so a Google Fonts @import is blocked in the browser.
const display = Hanken_Grotesk({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-hanken', display: 'swap' })
const body = Inter({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-inter', display: 'swap' })

export const editableFontClass = `${display.variable} ${body.variable}`
