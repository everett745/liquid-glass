import { CoreOptions } from '../types';
export interface EffectHandle {
    update(options: CoreOptions): void;
    destroy(): void;
}
