import { CoreOptions } from './core/types';
export declare class LiquidGlassInstance {
    private readonly el;
    private handle;
    private options;
    private tracker;
    private canvas;
    constructor(target: string | HTMLElement, options?: CoreOptions);
    private mount;
    update(options: Partial<CoreOptions>): void;
    destroy(): void;
}
