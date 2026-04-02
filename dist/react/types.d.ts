import { default as React } from 'react';
import { CoreOptions, Mode } from '../core/types';
export type { Mode };
export interface LiquidGlassProps extends Omit<CoreOptions, 'backgroundSource'> {
    backgroundSource?: React.RefObject<CoreOptions['backgroundSource'] | null>;
    className?: string;
    style?: React.CSSProperties;
    children?: React.ReactNode;
    ref?: React.Ref<HTMLDivElement>;
}
