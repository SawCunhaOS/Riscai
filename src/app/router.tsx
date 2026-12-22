import { createHashRouter } from 'react-router';
import { Layout } from '@/app/Layout';

// Hash routing: GitHub Pages serves one index.html and has no rewrite for deep links.
// Every address draws the same shell; the stack in rota.ts says which tab, detail and sheet are on screen.
export const router = createHashRouter([{ path: '*', element: <Layout /> }]);
