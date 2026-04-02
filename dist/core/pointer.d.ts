export interface PointerPosition {
    x: number;
    y: number;
}
export interface PointerTracker {
    getPosition(): PointerPosition;
    destroy(): void;
}
export declare function createPointerTracker(el: HTMLElement): PointerTracker;
