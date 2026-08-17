import { ConversationNavigator } from "./navigator.js";
/** Client service required for switching sessions and reading history. */
export const inject = ['sessions'];
/** Browser plugin entry used by the DSH Web client injector. */
export function apply(ctx) {
    ctx.effect(() => {
        const navigator = new ConversationNavigator(ctx);
        navigator.mount();
        return () => navigator.dispose();
    }, 'dsh-bookmark: mount');
}
