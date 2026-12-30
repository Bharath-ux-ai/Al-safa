import { createBrowserRouter, createHashRouter, createMemoryRouter } from 'react-router';
import { LivePage } from '@/modules/demo/LivePage';
import { routes } from '@/routes';
import { registerPaneRoutes } from '@/routes/paneRoutes';

registerPaneRoutes(() => routes([]));
const tree = routes([{ path: 'demo/live', element: <LivePage /> }]);

const KEY = 'alsafa.route';
/** Hosted previews can't own the address bar, so the current screen is remembered in the tab. */
function previewRouter() {
  let start = '/demo';
  try { start = sessionStorage.getItem(KEY) ?? start; } catch { /* start at the guide */ }
  const router = createMemoryRouter(tree, { initialEntries: [start] });
  router.subscribe(({ location }) => { try { sessionStorage.setItem(KEY, location.pathname + location.search); } catch { /* not remembered */ } });
  return router;
}

const mode = import.meta.env.VITE_ROUTER;
export const router = mode === 'memory' ? previewRouter() : mode === 'hash' ? createHashRouter(tree) : createBrowserRouter(tree);
