import { ConversationNavigator } from "./navigator.js";
/** Browser plugin entry used by the DSH Web client injector. */
export function apply(ctx) {
    ctx.effect(() => {
        const navigator = new ConversationNavigator(ctx);
        navigator.mount();
        return () => navigator.dispose();
    }, 'dsh-bookmark: mount');
}
