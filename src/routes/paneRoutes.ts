import type { RouteObject } from 'react-router';

/** Routes for the side-by-side panes. Registered at start-up to avoid a circular import. */
let build: (() => RouteObject[]) | null = null;
export const registerPaneRoutes = (f: () => RouteObject[]) => { build = f; };
export const paneRoutes = () => build!();
