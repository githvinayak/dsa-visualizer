import { destructuring } from './destructuring';
import { spread } from './spread';
import { copying } from './copying';
import { collections } from './collections';
import { modules } from './modules';
import type { DeepUnit } from './types';

export const deepUnits: DeepUnit[] = [destructuring, spread, copying, collections, modules];
