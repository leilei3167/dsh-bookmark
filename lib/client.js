window.__ModuleLoader__.load({
  id: "dsh-bookmark",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
    //#region src/client/navigator.ts
    const ROOT_ATTRIBUTE = "data-dsh-bookmark";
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
      width: 44px;
      max-height: min(76vh, 720px);
      padding: 8px 6px;
      color: var(--dsh-bookmark-ink);
      font: 12px/1.35 ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      user-select: none;
      pointer-events: none;
    }
    [data-dsh-bookmark="rail"] {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 6px;
      max-height: min(70vh, 660px);
      overflow: visible;
      padding: 2px 0;
    }
    [data-dsh-bookmark="item"] {
      position: relative;
      display: flex;
      align-items: center;
      width: 100%;
      min-height: 7px;
      padding: 0;
      border: 0;
      background: transparent;
      pointer-events: auto;
      cursor: pointer;
    }
    [data-dsh-bookmark="bar"] {
      display: block;
      width: 12px;
      height: 3px;
      min-width: 12px;
      border-radius: 999px;
      background: var(--dsh-bookmark-muted);
      transition: width .16s ease, height .16s ease, background-color .16s ease, transform .16s ease;
    }
    [data-dsh-bookmark="item"]:hover [data-dsh-bookmark="bar"],
    [data-dsh-bookmark="item"][aria-current="true"] [data-dsh-bookmark="bar"] {
      background: var(--dsh-bookmark-ink);
    }
    [data-dsh-bookmark="item"]:hover [data-dsh-bookmark="bar"],
    [data-dsh-bookmark="item"]:focus-visible [data-dsh-bookmark="bar"] {
      width: var(--dsh-bookmark-expanded-width, 48px);
    }
    [data-dsh-bookmark="item"][data-hover-distance="1"] [data-dsh-bookmark="bar"] {
      width: 26px;
    }
    [data-dsh-bookmark="item"][data-hover-distance="2"] [data-dsh-bookmark="bar"] {
      width: 20px;
    }
    [data-dsh-bookmark="item"][data-hover-distance="3"] [data-dsh-bookmark="bar"] {
      width: 16px;
    }
    [data-dsh-bookmark="item"][data-hover-distance="0"] [data-dsh-bookmark="bar"] {
      width: var(--dsh-bookmark-expanded-width, 48px);
    }
    [data-dsh-bookmark="tooltip"] {
      position: absolute;
      left: 34px;
      top: 50%;
      z-index: 2;
      box-sizing: border-box;
      width: min(360px, calc(100vw - var(--dsh-bookmark-left, 12px) - 46px));
      max-height: 210px;
      overflow: hidden;
      padding: 14px 16px 16px;
      border: 1px solid rgba(0, 0, 0, .14);
      border-radius: 18px;
      background: var(--dsh-bookmark-panel);
      box-shadow: 0 16px 30px rgba(0, 0, 0, .12), 0 3px 8px rgba(0, 0, 0, .06);
      color: #242424;
      white-space: normal;
      opacity: 0;
      transform: translateY(calc(-50% + var(--dsh-bookmark-tooltip-y, 0px))) translateX(-5px);
      pointer-events: none;
      transition: opacity .14s ease, transform .14s ease;
    }
    [data-dsh-bookmark="item"]:hover [data-dsh-bookmark="tooltip"],
    [data-dsh-bookmark="item"]:focus-visible [data-dsh-bookmark="tooltip"] {
      opacity: 1;
      transform: translateY(calc(-50% + var(--dsh-bookmark-tooltip-y, 0px))) translateX(0);
    }
    [data-dsh-bookmark="tooltip-title"] {
      display: block;
      overflow: hidden;
      margin-bottom: 6px;
      color: #242424;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 15px;
      font-weight: 650;
      line-height: 1.4;
    }
    [data-dsh-bookmark="tooltip-text"] {
      display: -webkit-box;
      overflow: hidden;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 3;
      color: #8b8b8b;
      font-size: 14px;
      font-weight: 500;
      line-height: 1.55;
    }
    [data-dsh-bookmark="empty"] {
      width: 24px;
      color: #999;
      font-size: 11px;
      line-height: 1.25;
    }
    @media (max-width: 720px) {
      [data-dsh-bookmark="root"] { left: 4px; width: 42px; padding: 8px 4px; }
      [data-dsh-bookmark="tooltip"] { left: 30px; width: min(300px, calc(100vw - 44px)); }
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
      return Math.max(42, Math.min(52, Math.round(38 + Math.sqrt(preview.length) * 2)));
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
      snapshot;
      sessionUnsubscribe;
      listUnsubscribe;
      currentSessionId;
      constructor(ctx) {
        this.ctx = ctx;
      }
      mount() {
        if (this.root !== void 0 || typeof document === "undefined") return;
        this.injectStyles();
        const root = document.createElement("div");
        root.setAttribute(ROOT_ATTRIBUTE, "root");
        root.setAttribute("aria-label", "对话定位导航");
        const rail = document.createElement("div");
        rail.setAttribute(ROOT_ATTRIBUTE, "rail");
        rail.addEventListener("mouseleave", () => this.clearHoverCascade());
        root.append(rail);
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
          button.style.setProperty("--dsh-bookmark-expanded-width", `${widthForPreview(entry.preview)}px`);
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
          button.addEventListener("mouseenter", () => {
            this.applyHoverCascade(index);
            this.keepTooltipInViewport(tooltip);
          });
          button.addEventListener("focus", () => {
            this.applyHoverCascade(index);
            this.keepTooltipInViewport(tooltip);
          });
          button.addEventListener("blur", () => this.clearHoverCascade());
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
      keepTooltipInViewport(tooltip) {
        tooltip.style.setProperty("--dsh-bookmark-tooltip-y", "0px");
        window.requestAnimationFrame(() => {
          if (!tooltip.isConnected) return;
          const rect = tooltip.getBoundingClientRect();
          const margin = 12;
          let shift = 0;
          if (rect.top < margin) shift = margin - rect.top;
          else if (rect.bottom > window.innerHeight - margin) shift = window.innerHeight - margin - rect.bottom;
          tooltip.style.setProperty("--dsh-bookmark-tooltip-y", `${Math.round(shift)}px`);
        });
      }
      applyHoverCascade(index) {
        this.entries.forEach((entry, entryIndex) => {
          const distance = Math.abs(entryIndex - index);
          if (distance <= 3) entry.button.dataset.hoverDistance = String(distance);
          else delete entry.button.dataset.hoverDistance;
        });
      }
      clearHoverCascade() {
        this.entries.forEach((entry) => delete entry.button.dataset.hoverDistance);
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
