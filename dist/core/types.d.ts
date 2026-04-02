export type Mode = 'svg' | 'webgl' | 'css' | 'auto';
export interface CoreOptions {
    mode?: Mode;
    blur?: number;
    saturation?: number;
    brightness?: number;
    displacement?: number;
    aberration?: number;
    backgroundSource?: HTMLImageElement | HTMLCanvasElement;
    interactive?: boolean;
}
