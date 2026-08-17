import type { Context } from '@deepseek-ai/cordis';
/** Stable Cordis plugin id. It must match cordis.patch.yml. */
export declare const name = "bookmark";
/** No host service is needed: the navigator observes the rendered Web UI. */
export declare const inject: string[];
/** Host half. The browser half is registered by the dsh client injector. */
export declare function apply(_ctx: Context): void;
//# sourceMappingURL=index.d.ts.map