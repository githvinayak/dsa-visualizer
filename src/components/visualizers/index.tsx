'use client';

import type { VisualizationKind } from '@/lib/problems/types';
import type { AnyVisualizer, VisualizerProps } from '@/components/visualizers/shared';
import TrappingRainWaterView from '@/components/visualizers/trapping-rain-water';
import { BinarySearchView, KadaneView, TwoSumView } from '@/components/visualizers/array-views';
import {
  DpTableView,
  GraphBfsView,
  LinkedListReverseView,
  StackMatchingView,
} from '@/components/visualizers/structure-views';

const registry: Record<VisualizationKind, AnyVisualizer> = {
  'trapping-rain-water': TrappingRainWaterView as AnyVisualizer,
  'array-hash-scan': TwoSumView as AnyVisualizer,
  'binary-search': BinarySearchView as AnyVisualizer,
  'stack-matching': StackMatchingView as AnyVisualizer,
  kadane: KadaneView as AnyVisualizer,
  'linked-list-reverse': LinkedListReverseView as AnyVisualizer,
  'graph-bfs': GraphBfsView as AnyVisualizer,
  'dp-table': DpTableView as AnyVisualizer,
};

export function getVisualizer(kind: VisualizationKind): AnyVisualizer {
  return registry[kind];
}

export type { VisualizerProps };
