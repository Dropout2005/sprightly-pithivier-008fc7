import { HeadContent, Scripts, createRootRoute, Link } from '@tanstack/react-router'

import '../styles.css'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'Dwellings | Container Receiving',
      },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="bg-stone-100 text-stone-900">
        <header className="bg-[#161311] text-white">
          <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
            <Link to="/" className="flex items-baseline gap-2">
              <span className="text-lg font-semibold tracking-wide text-amber-500">
                DWELLINGS
              </span>
              <span className="hidden sm:inline text-[11px] uppercase tracking-widest text-stone-400">
                Lifestyle Retail Group
              </span>
            </Link>
            <nav className="flex items-center gap-4 text-sm font-medium text-stone-300">
              <Link
                to="/"
                className="hover:text-white [&.active]:text-amber-500"
                activeOptions={{ exact: true }}
              >
                Receiving
              </Link>
              <Link to="/dashboard" className="hover:text-white [&.active]:text-amber-500">
                Dashboard
              </Link>
            </nav>
          </div>
        </header>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
