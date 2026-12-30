import { copying } from './copying';
import { collections } from './collections';
import { modules } from './modules';
import { enrichExisting } from '../curriculum/supplements';
import type { DeepUnit } from './types';

// Extended workspaces deepen the three interview-relevant roadmap topics.
// Destructuring and spread/rest stay integrated into the copying and language lessons.
export const deepUnits: DeepUnit[] = [
  enrichExisting(copying, 17, [3, 21, 22], [7, 24], 'copy-update'),
  enrichExisting(collections, 24, [7, 17], [20, 21, 25], 'store'),
  enrichExisting(modules, 23, [4, 5, 10], [11, 27], 'real Node.js module cache and cycle observation'),
];
