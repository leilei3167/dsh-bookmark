import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client'
import { ConversationNavigator } from './navigator.ts'

/** Browser plugin entry used by the DSH Web client injector. */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => {
    const navigator = new ConversationNavigator(ctx)
    navigator.mount()
    return () => navigator.dispose()
  }, 'dsh-bookmark: mount')
}
