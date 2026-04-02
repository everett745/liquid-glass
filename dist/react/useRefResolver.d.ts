import { default as React } from 'react';
export declare function useRefResolver<T extends HTMLElement>(ref?: React.Ref<T>): {
    internalRef: React.RefObject<T | null>;
    resolveRef: (node: T) => void;
};
