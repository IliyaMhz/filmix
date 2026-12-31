import { lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import Layout from './components/layout/Layout.jsx'
import ToastProvider from './context/ToastProvider.jsx'
import LibraryProvider from './context/LibraryProvider.jsx'
import Home from './pages/Home/Home.jsx'
import NotFound from './pages/NotFound.jsx'

const Search = lazy(() => import('./pages/Search/Search.jsx'))
const MovieDetails = lazy(() => import('./pages/MovieDetails/MovieDetails.jsx'))
const Watchlist = lazy(() => import('./pages/Watchlist/Watchlist.jsx'))
const Discover = lazy(() => import('./pages/Discover/Discover.jsx'))
const Compare = lazy(() => import('./pages/Compare/Compare.jsx'))
const Quiz = lazy(() => import('./pages/Quiz/Quiz.jsx'))
const Radar = lazy(() => import('./pages/Radar/Radar.jsx'))

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <LibraryProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="/search" element={<Search />} />
                <Route path="/movie/:id" element={<MovieDetails />} />
                <Route path="/watchlist" element={<Watchlist />} />
                <Route path="/discover" element={<Discover />} />
                <Route path="/compare" element={<Compare />} />
                <Route path="/quiz" element={<Quiz />} />
                <Route path="/radar" element={<Radar />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </LibraryProvider>
      </ToastProvider>
    </MotionConfig>
  )
}

export default App