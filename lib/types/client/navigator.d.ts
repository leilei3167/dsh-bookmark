export interface ConversationEntry {
    element: HTMLElement;
    preview: string;
    role: 'user' | 'assistant' | 'tool' | 'unknown';
}
export declare function truncatePreview(value: string, max?: number): string;
export declare function inferRole(element: HTMLElement): ConversationEntry['role'];
/** Extract message cards without relying on volatile framework class names. */
export declare function collectConversationEntries(root?: ParentNode): ConversationEntry[];
export declare class ConversationNavigator {
    private root;
    private rail;
    private entries;
    private observer;
    private intersectionObserver;
    private refreshTimer;
    private disposed;
    private hidden;
    mount(): void;
    dispose(): void;
    private injectStyles;
    private readHidden;
    private toggleHidden;
    private scheduleRefresh;
    private refresh;
    private scrollTo;
    private onKeyDown;
    private setActive;
    private updateActive;
    private onScroll;
    private onResize;
}
//# sourceMappingURL=navigator.d.ts.map