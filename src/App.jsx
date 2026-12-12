import { createBrowserRouter } from 'react-router-dom';
import MainLayout from './layouts/MainLayout.jsx';
import Home from './pages/Home.jsx';
import News from './pages/News.jsx';
import Article from './pages/Article.jsx';
import Trending from './pages/Trending.jsx';
import Upcoming from './pages/Upcoming.jsx';
import Discover from './pages/Discover.jsx';
import AnimeDetails from './pages/AnimeDetails.jsx';
import NotFound from './pages/NotFound.jsx';

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/news', element: <News /> },
      { path: '/news/:slug', element: <Article /> },
      { path: '/trending', element: <Trending /> },
      { path: '/upcoming', element: <Upcoming /> },
      { path: '/discover', element: <Discover /> },
      { path: '/anime/:id', element: <AnimeDetails /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);
