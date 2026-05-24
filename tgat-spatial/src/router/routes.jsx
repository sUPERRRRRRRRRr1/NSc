import { createBrowserRouter } from 'react-router-dom'
import Home from '../pages/Home'
import Part1Page from '../pages/Part1Page'
import Part2Page from '../pages/Part2Page'
import Part3Page from '../pages/Part3Page'
import Part4Page from '../pages/Part4Page'

export const router = createBrowserRouter([
  { path: '/', element: <Home /> },
  { path: '/part/1', element: <Part1Page /> },
  { path: '/part/2', element: <Part2Page /> },
  { path: '/part/3', element: <Part3Page /> },
  { path: '/part/4', element: <Part4Page /> },
])
