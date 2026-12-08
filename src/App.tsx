import { createHashRouter, RouterProvider } from 'react-router-dom'
import { Layout } from './shell/Layout'
import { Home } from './shell/Home'
import { ChapterPage } from './shell/ChapterPage'
import { NotFound } from './shell/NotFound'

// Hash routes work on GitHub Pages without server rewrites.
const router = createHashRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/chapter/:id', element: <ChapterPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
