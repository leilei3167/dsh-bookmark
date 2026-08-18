window.__ModuleLoader__.load({
  id: "dsh-bookmark",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
    //#region src/client/navigator.ts
    const ROOT_ATTRIBUTE = "data-dsh-bookmark";
    const STORAGE_KEY = "dsh-bookmark.hidden";
    const MAX_PREVIEW_LENGTH = 160;
    /** Selectors ordered from the most explicit DSH contract to safe fallbacks. */
    const MESSAGE_SELECTORS = [
      "[data-chat-anchor-key][data-chat-flow-kind=\"user\"], [data-chat-anchor-key][data-chat-flow-kind=\"steering\"]",
      "[data-message-id]",
      "[data-role=\"message\"]",
      "[data-testid*=\"message\" i]",
      "[data-testid*=\"turn\" i]",
      "article"
    ];
    const STYLE = `
    [data-dsh-bookmark="root"] {
      --dsh-bookmark-ink: #1f1f1f;
      --dsh-bookmark-muted: #c9c9c9;
      --dsh-bookmark-panel: rgba(255, 255, 255, .92);
      position: fixed;
      z-index: 2147482000;
      left: var(--dsh-bookmark-left, 12px);
      top: 50%;
      transform: translateY(-50%);
      width: 76px;
      max-height: min(76vh, 720px);
      padding: 12px 10px;
      color: var(--dsh-bookmark-ink);
      font: 12px/1.35 ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      user-select: none;
      pointer-events: none;
    }
    [data-dsh-bookmark="rail"] {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;
      max-height: min(70vh, 660px);
      overflow: hidden;
      padding: 4px 0;
    }
    [data-dsh-bookmark="item"] {
      position: relative;
      display: flex;
      align-items: center;
      width: 100%;
      min-height: 10px;
      padding: 0;
      border: 0;
      background: transparent;
      pointer-events: auto;
      cursor: pointer;
    }
    [data-dsh-bookmark="bar"] {
      display: block;
      width: var(--dsh-bookmark-width, 32px);
      height: 4px;
      min-width: 8px;
      border-radius: 999px;
      background: var(--dsh-bookmark-muted);
      transition: width .16s ease, height .16s ease, background-color .16s ease, transform .16s ease;
    }
    [data-dsh-bookmark="item"]:hover [data-dsh-bookmark="bar"],
    [data-dsh-bookmark="item"][aria-current="true"] [data-dsh-bookmark="bar"] {
      height: 5px;
      background: var(--dsh-bookmark-ink);
    }
    [data-dsh-bookmark="item"][aria-current="true"] [data-dsh-bookmark="bar"] {
      transform: translateX(2px);
    }
    [data-dsh-bookmark="tooltip"] {
      position: absolute;
      left: 42px;
      top: 50%;
      z-index: 2;
      width: min(360px, calc(100vw - 92px));
      max-height: 120px;
      overflow: hidden;
      padding: 14px 16px;
      border: 1px solid rgba(0, 0, 0, .14);
      border-radius: 18px;
      background: var(--dsh-bookmark-panel);
      box-shadow: 0 16px 30px rgba(0, 0, 0, .12), 0 3px 8px rgba(0, 0, 0, .06);
      color: #242424;
      white-space: normal;
      opacity: 0;
      transform: translateY(-50%) translateX(-5px);
      pointer-events: none;
      transition: opacity .14s ease, transform .14s ease;
    }
    [data-dsh-bookmark="item"]:hover [data-dsh-bookmark="tooltip"],
    [data-dsh-bookmark="item"]:focus-visible [data-dsh-bookmark="tooltip"] {
      opacity: 1;
      transform: translateY(-50%) translateX(0);
    }
    [data-dsh-bookmark="tooltip-title"] {
      display: block;
      margin-bottom: 7px;
      color: #242424;
      font-size: 14px;
      font-weight: 650;
      line-height: 1.35;
    }
    [data-dsh-bookmark="tooltip-title"]::before {
      content: '›';
      margin-right: 6px;
      font-size: 20px;
      line-height: 0;
    }
    [data-dsh-bookmark="tooltip-text"] {
      display: -webkit-box;
      overflow: hidden;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 4;
      color: #8b8b8b;
      font-size: 13px;
      font-weight: 550;
      line-height: 1.35;
    }
    [data-dsh-bookmark="toggle"] {
      position: absolute;
      top: 100%;
      left: 0;
      width: 22px;
      height: 22px;
      margin-top: 12px;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: var(--dsh-bookmark-panel);
      color: #777;
      box-shadow: 0 2px 10px rgba(0, 0, 0, .1);
      pointer-events: auto;
      cursor: pointer;
    }
    [data-dsh-bookmark="toggle"]:hover,
    [data-dsh-bookmark="toggle"]:focus-visible { color: var(--dsh-bookmark-ink); }
    [data-dsh-bookmark="empty"] {
      width: 24px;
      color: #999;
      font-size: 11px;
      line-height: 1.25;
    }
    [data-dsh-bookmark="root"][data-hidden="true"] {
      width: 24px;
      padding: 0;
    }
    [data-dsh-bookmark="root"][data-hidden="true"] [data-dsh-bookmark="rail"] { display: none; }
    @media (max-width: 720px) {
      [data-dsh-bookmark="root"] { left: 4px; width: 42px; padding: 8px 4px; }
      [data-dsh-bookmark="tooltip"] { left: 30px; width: min(300px, calc(100vw - 44px)); }
      [data-dsh-bookmark="toggle"] { left: 4px; }
    }
    @media (prefers-reduced-motion: reduce) {
      [data-dsh-bookmark="bar"], [data-dsh-bookmark="tooltip"] { transition: none; }
    }
    `;
    function cleanText(value) {
      return value.replace(/\s+/g, " ").trim();
    }
    function truncatePreview(value, max = MAX_PREVIEW_LENGTH) {
      const text = cleanText(value);
      return text.length > max ? `${text.slice(0, max - 1)}…` : text;
    }
    function inferRole(element) {
      const value = [
        element.dataset.chatFlowKind,
        element.dataset.role,
        element.getAttribute("data-message-role"),
        element.getAttribute("data-author"),
        element.getAttribute("aria-label"),
        element.className
      ].filter(Boolean).join(" ").toLowerCase();
      if (/user|human|我|用户/.test(value)) return "user";
      if (/tool|command|terminal|工具/.test(value)) return "tool";
      if (/assistant|agent|model|ai|助手/.test(value)) return "assistant";
      return "unknown";
    }
    function stringsFromUnknown(value, output = [], depth = 0) {
      if (depth > 4 || output.length >= 8 || value === null || value === void 0) return output;
      if (typeof value === "string") {
        const text = cleanText(value);
        if (text.length > 1 && !/^data:|^[a-f0-9-]{20,}$/i.test(text)) output.push(text);
        return output;
      }
      if (Array.isArray(value)) {
        for (const item of value) stringsFromUnknown(item, output, depth + 1);
        return output;
      }
      if (typeof value === "object") for (const [key, item] of Object.entries(value)) {
        if (/^(id|key|seq|time|turn|step|target|kind|type|role)$/i.test(key)) continue;
        stringsFromUnknown(item, output, depth + 1);
      }
      return output;
    }
    function previewFromSnapshotNode(node) {
      const data = node.data;
      if (typeof data === "object" && data !== null) {
        const shaped = data;
        const content = stringsFromUnknown(shaped.content);
        if (content.length > 0) return truncatePreview(content.join(" "));
        const blocks = stringsFromUnknown(shaped.blocks).filter((text) => !/^(text|reasoning|image|tool-call|other|running|settled|interrupted)$/i.test(text));
        if (blocks.length > 0) return truncatePreview(blocks.join(" "));
      }
      return truncatePreview(stringsFromUnknown(data)[0] ?? node.kind ?? "消息");
    }
    function followingAssistantPreview(element) {
      let sibling = element.nextElementSibling;
      while (sibling instanceof HTMLElement) {
        const kind = sibling.dataset.chatFlowKind ?? "";
        if (kind === "user" || kind === "steering") return void 0;
        if (kind === "assistant-step") {
          const text = truncatePreview(sibling.innerText || sibling.textContent || "");
          return text === "" ? void 0 : text;
        }
        sibling = sibling.nextElementSibling;
      }
    }
    function isVisible(element) {
      const style = window.getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 && rect.height > 0;
    }
    /** Extract message cards without relying on volatile framework class names. */
    function collectConversationEntries(root = document) {
      let nodes = [];
      for (const selector of MESSAGE_SELECTORS) {
        const matches = Array.from(root.querySelectorAll(selector)).filter((node) => node instanceof HTMLElement && !node.closest(`[${ROOT_ATTRIBUTE}]`));
        if (matches.length > 0) {
          nodes = matches;
          break;
        }
      }
      const seen = /* @__PURE__ */ new Set();
      return nodes.filter((node) => node instanceof HTMLElement && isVisible(node)).filter((node) => {
        if (seen.has(node)) return false;
        seen.add(node);
        return cleanText(node.innerText || node.textContent || "") !== "";
      }).map((element) => ({
        key: element.dataset.chatAnchorKey,
        element,
        preview: truncatePreview(element.innerText || element.textContent || ""),
        responsePreview: followingAssistantPreview(element),
        role: inferRole(element)
      }));
    }
    function roleLabel(role) {
      if (role === "user") return "用户";
      if (role === "assistant") return "助手";
      if (role === "tool") return "工具";
      return "消息";
    }
    function widthForPreview(preview) {
      return Math.max(12, Math.min(58, Math.round(12 + Math.sqrt(preview.length) * 4.2)));
    }
    var ConversationNavigator = class {
      ctx;
      root;
      rail;
      entries = [];
      observer;
      hostResizeObserver;
      intersectionObserver;
      refreshTimer;
      disposed = false;
      hidden = false;
      snapshot;
      sessionUnsubscribe;
      listUnsubscribe;
      currentSessionId;
      constructor(ctx) {
        this.ctx = ctx;
      }
      mount() {
        if (this.root !== void 0 || typeof document === "undefined") return;
        this.hidden = this.readHidden();
        this.injectStyles();
        const root = document.createElement("div");
        root.setAttribute(ROOT_ATTRIBUTE, "root");
        root.dataset.hidden = String(this.hidden);
        root.setAttribute("aria-label", "对话定位导航");
        const rail = document.createElement("div");
        rail.setAttribute(ROOT_ATTRIBUTE, "rail");
        const toggle = document.createElement("button");
        toggle.type = "button";
        toggle.setAttribute(ROOT_ATTRIBUTE, "toggle");
        toggle.setAttribute("aria-label", this.hidden ? "显示对话定位导航" : "隐藏对话定位导航");
        toggle.textContent = this.hidden ? "›" : "‹";
        toggle.addEventListener("click", () => this.toggleHidden(toggle));
        root.append(rail, toggle);
        document.body.appendChild(root);
        this.root = root;
        this.rail = rail;
        this.updatePlacement();
        this.refresh();
        this.bindCurrentSession();
        this.observer = new MutationObserver(() => this.scheduleRefresh());
        this.observer.observe(document.body, {
          childList: true,
          subtree: true,
          characterData: true
        });
        window.addEventListener("scroll", this.onScroll, { passive: true });
        window.addEventListener("resize", this.onResize, { passive: true });
      }
      dispose() {
        this.disposed = true;
        this.observer?.disconnect();
        this.hostResizeObserver?.disconnect();
        this.intersectionObserver?.disconnect();
        if (this.refreshTimer !== void 0) window.clearTimeout(this.refreshTimer);
        window.removeEventListener("scroll", this.onScroll);
        window.removeEventListener("resize", this.onResize);
        this.root?.remove();
        this.root = void 0;
        this.rail = void 0;
        this.sessionUnsubscribe?.();
        this.sessionUnsubscribe = void 0;
        this.listUnsubscribe?.();
        this.listUnsubscribe = void 0;
      }
      bindCurrentSession() {
        const sessions = this.ctx.sessions;
        if (sessions === void 0) return;
        const sync = () => {
          const current = sessions.list.getSnapshot().current;
          if (current === this.currentSessionId && this.sessionUnsubscribe !== void 0) return;
          this.sessionUnsubscribe?.();
          this.sessionUnsubscribe = void 0;
          this.currentSessionId = current;
          this.snapshot = void 0;
          if (current === void 0) {
            this.refresh();
            return;
          }
          const session = sessions.binding(current)?.session;
          if (session === void 0) {
            this.refresh();
            return;
          }
          const update = () => {
            this.snapshot = session.getSnapshot();
            this.refresh();
          };
          this.sessionUnsubscribe = session.subscribe(update);
          update();
        };
        this.listUnsubscribe = sessions.list.subscribe(sync);
        sync();
      }
      injectStyles() {
        if (document.head.querySelector("style[data-dsh-bookmark-style]") !== null) return;
        const style = document.createElement("style");
        style.dataset.dshBookmarkStyle = "true";
        style.textContent = STYLE;
        document.head.appendChild(style);
      }
      readHidden() {
        try {
          return window.localStorage.getItem(STORAGE_KEY) === "1";
        } catch {
          return false;
        }
      }
      toggleHidden(toggle) {
        this.hidden = !this.hidden;
        if (this.root !== void 0) this.root.dataset.hidden = String(this.hidden);
        toggle.textContent = this.hidden ? "›" : "‹";
        toggle.setAttribute("aria-label", this.hidden ? "显示对话定位导航" : "隐藏对话定位导航");
        try {
          window.localStorage.setItem(STORAGE_KEY, this.hidden ? "1" : "0");
        } catch {}
      }
      scheduleRefresh = () => {
        if (this.refreshTimer !== void 0 || this.disposed) return;
        this.refreshTimer = window.setTimeout(() => {
          this.refreshTimer = void 0;
          this.refresh();
        }, 80);
      };
      /** Keep the rail inside the conversation column, never over the workspace/sidebar. */
      updatePlacement() {
        if (this.root === void 0) return;
        const host = document.querySelector("[data-conversation-scroll]");
        if (host === null) {
          this.root.style.removeProperty("--dsh-bookmark-left");
          this.root.style.removeProperty("--dsh-bookmark-top");
          this.hostResizeObserver?.disconnect();
          this.hostResizeObserver = void 0;
          return;
        }
        const hostRect = host.getBoundingClientRect();
        const railLeft = hostRect.left + 8;
        this.root.style.setProperty("--dsh-bookmark-left", `${Math.max(8, railLeft)}px`);
        this.root.style.top = `${hostRect.top + hostRect.height / 2}px`;
        this.root.style.maxHeight = `${Math.max(160, Math.min(hostRect.height * .76, 720))}px`;
        if (typeof ResizeObserver !== "undefined" && this.hostResizeObserver === void 0) {
          this.hostResizeObserver = new ResizeObserver(() => this.updatePlacement());
          this.hostResizeObserver.observe(host);
        }
      }
      refresh() {
        if (this.rail === void 0 || this.disposed) return;
        this.updatePlacement();
        const entries = this.snapshotEntries() ?? collectConversationEntries();
        if (entries.length === this.entries.length && entries.every((entry, index) => entry.key === this.entries[index]?.key && entry.element === this.entries[index]?.element && entry.preview === this.entries[index]?.preview && entry.responsePreview === this.entries[index]?.responsePreview)) {
          this.updateActive();
          return;
        }
        this.intersectionObserver?.disconnect();
        this.rail.replaceChildren();
        this.entries = entries.map((entry, index) => {
          const button = document.createElement("button");
          button.type = "button";
          button.setAttribute(ROOT_ATTRIBUTE, "item");
          button.setAttribute("aria-label", `跳转到第 ${index + 1} 条${roleLabel(entry.role)}消息`);
          button.dataset.index = String(index);
          button.style.setProperty("--dsh-bookmark-width", `${widthForPreview(entry.preview)}px`);
          const bar = document.createElement("span");
          bar.setAttribute(ROOT_ATTRIBUTE, "bar");
          const tooltip = document.createElement("span");
          tooltip.setAttribute(ROOT_ATTRIBUTE, "tooltip");
          const title = document.createElement("span");
          title.setAttribute(ROOT_ATTRIBUTE, "tooltip-title");
          title.textContent = entry.preview;
          const text = document.createElement("span");
          text.setAttribute(ROOT_ATTRIBUTE, "tooltip-text");
          text.textContent = entry.responsePreview ?? "点击跳转到这条消息";
          tooltip.append(title, text);
          button.append(bar, tooltip);
          button.addEventListener("click", () => this.scrollTo(index));
          button.addEventListener("keydown", (event) => this.onKeyDown(event, index));
          this.rail?.appendChild(button);
          return {
            ...entry,
            button
          };
        });
        if (typeof IntersectionObserver !== "undefined") {
          this.intersectionObserver = new IntersectionObserver(() => this.updateActive(), { threshold: [
            0,
            .2,
            .6,
            1
          ] });
          for (const entry of this.entries) if (entry.element !== void 0) this.intersectionObserver.observe(entry.element);
        }
        this.updateActive();
      }
      snapshotEntries() {
        const snapshot = this.snapshot;
        if (snapshot === void 0 || snapshot.chat.order.length === 0) return void 0;
        const entries = [];
        for (let index = 0; index < snapshot.chat.order.length; index += 1) {
          const key = snapshot.chat.order[index];
          const node = snapshot.chat.nodes.get(key);
          if (node === void 0 || node.kind !== "user" && node.kind !== "steering") continue;
          let responsePreview;
          for (let next = index + 1; next < snapshot.chat.order.length; next += 1) {
            const following = snapshot.chat.nodes.get(snapshot.chat.order[next]);
            if (following === void 0) continue;
            if (following.kind === "user" || following.kind === "steering") break;
            if (following.kind === "assistant-step") {
              responsePreview = previewFromSnapshotNode(following);
              break;
            }
          }
          entries.push({
            key,
            element: this.findAnchor(key),
            preview: previewFromSnapshotNode(node),
            responsePreview,
            role: "user"
          });
        }
        return entries.length === 0 ? void 0 : entries;
      }
      findAnchor(key) {
        const rows = document.querySelectorAll("[data-chat-anchor-key]");
        for (const row of rows) if (row.dataset.chatAnchorKey === key) return row;
      }
      scrollTo(index) {
        const entry = this.entries[index];
        if (entry === void 0) return;
        const element = entry.element ?? (entry.key === void 0 ? void 0 : this.findAnchor(entry.key));
        if (element !== void 0) element.scrollIntoView({
          behavior: "smooth",
          block: "center"
        });
        else if (this.snapshot?.hasMore && this.currentSessionId !== void 0) {
          const session = this.ctx.sessions?.binding(this.currentSessionId)?.session;
          if (session !== void 0) session.loadOlder().then(() => this.scheduleRefresh()).catch(() => {});
        }
        this.setActive(index);
      }
      onKeyDown(event, index) {
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        event.preventDefault();
        const next = Math.max(0, Math.min(this.entries.length - 1, index + (event.key === "ArrowDown" ? 1 : -1)));
        this.entries[next]?.button.focus();
        this.scrollTo(next);
      }
      setActive(index) {
        this.entries.forEach((entry, entryIndex) => entry.button.setAttribute("aria-current", entryIndex === index ? "true" : "false"));
      }
      updateActive = () => {
        if (this.entries.length === 0) return;
        const anchor = window.innerHeight * .34;
        let bestIndex = 0;
        let bestDistance = Number.POSITIVE_INFINITY;
        this.entries.forEach((entry, index) => {
          if (entry.element === void 0) return;
          const rect = entry.element.getBoundingClientRect();
          const distance = Math.abs(rect.top + Math.min(rect.height, window.innerHeight) * .15 - anchor);
          if (distance < bestDistance) {
            bestDistance = distance;
            bestIndex = index;
          }
        });
        this.setActive(bestIndex);
      };
      onScroll = () => this.updateActive();
      onResize = () => {
        this.updatePlacement();
        this.scheduleRefresh();
      };
    };
    //#endregion
    //#region src/client/index.ts
    /** Client service required for switching sessions and reading history. */
    const inject = ["sessions"];
    /** Browser plugin entry used by the DSH Web client injector. */
    function apply(ctx) {
      ctx.effect(() => {
        const navigator = new ConversationNavigator(ctx);
        navigator.mount();
        return () => navigator.dispose();
      }, "dsh-bookmark: mount");
    }
    //#endregion
    
    exports.apply = apply;
    exports.inject = inject;
    return module.exports;
  }
});
