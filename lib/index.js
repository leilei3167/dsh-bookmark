//#region src/index.ts
/** Stable Cordis plugin id. It must match cordis.patch.yml. */
const name = "bookmark";
/** No host service is needed: the navigator observes the rendered Web UI. */
const inject = [];
/** Host half. The browser half is registered by the dsh client injector. */
function apply(_ctx) {}
//#endregion
export { apply, inject, name };

//# sourceMappingURL=index.js.map