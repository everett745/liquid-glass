import { CoreOptions } from '../types';
import { EffectHandle } from './types';
export declare class CssEffect implements EffectHandle {
    #private;
    constructor(el: HTMLElement, options: CoreOptions);
    update(opts: CoreOptions): void;
    destroy(): void;
}
