import { CoreOptions } from '../types';
import { PointerPosition } from '../pointer';
import { EffectHandle } from './types';
export declare class WebglEffect implements EffectHandle {
    #private;
    private constructor();
    static create(canvas: HTMLCanvasElement, options: CoreOptions, getPosition: () => PointerPosition): WebglEffect | null;
    update(opts: CoreOptions): void;
    destroy(): void;
}
