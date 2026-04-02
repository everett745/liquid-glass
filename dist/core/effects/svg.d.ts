import { CoreOptions } from '../types';
import { PointerPosition } from '../pointer';
import { EffectHandle } from './types';
export declare class SvgEffect implements EffectHandle {
    #private;
    constructor(el: HTMLElement, options: CoreOptions, getPosition: () => PointerPosition);
    update(opts: CoreOptions): void;
    destroy(): void;
}
