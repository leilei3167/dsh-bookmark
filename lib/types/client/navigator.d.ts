import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client';
export interface ConversationEntry {
    /** Stable DSH chat key when the row comes from the conversation snapshot. */
    key?: string;
    element?: HTMLElement;
    preview: string;
    responsePreview?: string;
    role: 'user' | 'assistant' | 'tool' | 'unknown';
}
export declare function truncatePreview(value: string, max?: number): string;
export declare function inferRole(element: HTMLElement): ConversationEntry['role'];
/** Extract message cards without relying on volatile framework class names. */
export declare function collectConversationEntries(root?: ParentNode): ConversationEntry[];
export declare class ConversationNavigator {
    private readonly ctx;
    private root;
    private rail;
    private entries;
    private observer;
    private hostResizeObserver;
    private intersectionObserver;
    private refreshTimer;
    private disposed;
    private snapshot;
    private sessionUnsubscribe;
    private listUnsubscribe;
    private currentSessionId;
    constructor(ctx: ClientContext);
    mount(): void;
    dispose(): void;
    private bindCurrentSession;
    private injectStyles;
    private scheduleRefresh;
    /** Keep the rail inside the conversation column, never over the workspace/sidebar. */
    private updatePlacement;
    private refresh;
    private keepTooltipInViewport;
    private applyHoverCascade;
    private clearHoverCascade;
    private snapshotEntries;
    private findAnchor;
    private scrollTo;
    private onKeyDown;
    private setActive;
    private updateActive;
    private onScroll;
    private onResize;
}
//# sourceMappingURL=navigator.d.ts.map