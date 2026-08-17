import type { Context } from '@deepseek-ai/cordis'

/** Stable Cordis plugin id. It must match cordis.patch.yml. */
export const name = 'bookmark'

/** No host service is needed: the navigator observes the rendered Web UI. */
export const inject: string[] = []

/** Host half. The browser half is registered by the dsh client injector. */
export function apply(_ctx: Context): void {
  // Intentionally empty. Keeping this half makes the package compatible with
  // the normal DSH bundle lifecycle while all state stays in the browser.
}
