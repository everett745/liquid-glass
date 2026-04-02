import { Mode } from './types';
export type BrowserType = 'chrome' | 'other';
export declare function detectBrowser(): BrowserType;
export declare function resolveMode(mode?: Mode): 'svg' | 'webgl' | 'css';
