import { createBrowserRouter } from 'react-router';
import { Layout }      from './components/layout/Layout';
import { Login }       from './pages/Login';
import { Dashboard }   from './pages/Dashboard';
import { Conveyors }   from './pages/Conveyors';
import { Faults }      from './pages/Faults';
import { Maintenance } from './pages/Maintenance';
import { Reports }     from './pages/Reports';
import { Profile }     from './pages/Profile';

export const router = createBrowserRouter([
  { path: '/login', Component: Login },
  {
    path: '/',
    Component: Layout,       // Layout guards auth and houses Sidebar + TopBar
    children: [
      { index: true,           Component: Dashboard },
      { path: 'dashboard',     Component: Dashboard },
      { path: 'conveyors',     Component: Conveyors },
      { path: 'faults',        Component: Faults },
      { path: 'maintenance',   Component: Maintenance },
      { path: 'reports',       Component: Reports },
      { path: 'profile',       Component: Profile },
    ],
  },
]);
