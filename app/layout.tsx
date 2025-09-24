import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'SaaS Notes App',
  description: 'Multi-tenant notes application',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body style={{ 
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        margin: 0,
        padding: 0,
        backgroundColor: '#f5f5f5',
        color: '#333'
      }}>
        {children}
      </body>
    </html>
  )
}
