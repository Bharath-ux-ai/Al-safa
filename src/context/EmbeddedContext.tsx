import { createContext, useContext } from 'react';
/** True inside the side-by-side demo, where each app fills a pane instead of the page. */
export const EmbeddedContext = createContext(false);
export const useEmbedded = () => useContext(EmbeddedContext);
