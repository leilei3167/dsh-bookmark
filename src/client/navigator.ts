import type { ClientContext, ConversationSnapshot, SessionId } from '@deepseek-ai/dsh-client-runtime/client'

export interface ConversationEntry {
  /** Stable DSH chat key when the row comes from the conversation snapshot. */
  key?: string
  element?: HTMLElement
  preview: string
  responsePreview?: string
  role: 'user' | 'assistant' | 'tool' | 'unknown'
}

interface RenderedEntry extends ConversationEntry {
  button: HTMLButtonElement
}

const ROOT_ATTRIBUTE = 'data-dsh-bookmark'
const MAX_PREVIEW_LENGTH = 160

/** Selectors ordered from the most explicit DSH contract to safe fallbacks. */
const MESSAGE_SELECTORS = [
  '[data-chat-anchor-key][data-chat-flow-kind="user"], [data-chat-anchor-key][data-chat-flow-kind="steering"]',
  '[data-message-id]',
  '[data-role="message"]',
  '[data-testid*="message" i]',
  '[data-testid*="turn" i]',
  'article',
]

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
`

function cleanText(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

export function truncatePreview(value: string, max = MAX_PREVIEW_LENGTH): string {
  const text = cleanText(value)
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}

export function inferRole(element: HTMLElement): ConversationEntry['role'] {
  const value = [
    element.dataset.chatFlowKind,
    element.dataset.role,
    element.getAttribute('data-message-role'),
    element.getAttribute('data-author'),
    element.getAttribute('aria-label'),
    element.className,
  ].filter(Boolean).join(' ').toLowerCase()
  if (/user|human|我|用户/.test(value)) return 'user'
  if (/tool|command|terminal|工具/.test(value)) return 'tool'
  if (/assistant|agent|model|ai|助手/.test(value)) return 'assistant'
  return 'unknown'
}

function stringsFromUnknown(value: unknown, output: string[] = [], depth = 0): string[] {
  if (depth > 4 || output.length >= 8 || value === null || value === undefined) return output
  if (typeof value === 'string') {
    const text = cleanText(value)
    if (text.length > 1 && !/^data:|^[a-f0-9-]{20,}$/i.test(text)) output.push(text)
    return output
  }
  if (Array.isArray(value)) {
    for (const item of value) stringsFromUnknown(item, output, depth + 1)
    return output
  }
  if (typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      if (/^(id|key|seq|time|turn|step|target|kind|type|role)$/i.test(key)) continue
      stringsFromUnknown(item, output, depth + 1)
    }
  }
  return output
}

function previewFromSnapshotNode(node: { data?: unknown; kind?: string }): string {
  const data = node.data
  if (typeof data === 'object' && data !== null) {
    const shaped = data as { content?: unknown; blocks?: unknown }
    const content = stringsFromUnknown(shaped.content)
    if (content.length > 0) return truncatePreview(content.join(' '))
    const blocks = stringsFromUnknown(shaped.blocks)
      .filter((text) => !/^(text|reasoning|image|tool-call|other|running|settled|interrupted)$/i.test(text))
    if (blocks.length > 0) return truncatePreview(blocks.join(' '))
  }
  return truncatePreview(stringsFromUnknown(data)[0] ?? node.kind ?? '消息')
}

function followingAssistantPreview(element: HTMLElement): string | undefined {
  let sibling = element.nextElementSibling
  while (sibling instanceof HTMLElement) {
    const kind = sibling.dataset.chatFlowKind ?? ''
    if (kind === 'user' || kind === 'steering') return undefined
    if (kind === 'assistant-step') {
      const text = truncatePreview(sibling.innerText || sibling.textContent || '')
      return text === '' ? undefined : text
    }
    sibling = sibling.nextElementSibling
  }
  return undefined
}

function isVisible(element: HTMLElement): boolean {
  const style = window.getComputedStyle(element)
  const rect = element.getBoundingClientRect()
  return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0
}

/** Extract message cards without relying on volatile framework class names. */
export function collectConversationEntries(root: ParentNode = document): ConversationEntry[] {
  let nodes: Element[] = []
  for (const selector of MESSAGE_SELECTORS) {
    const matches = Array.from(root.querySelectorAll(selector))
      .filter((node) => node instanceof HTMLElement && !node.closest(`[${ROOT_ATTRIBUTE}]`))
    if (matches.length > 0) {
      nodes = matches
      break
    }
  }
  const seen = new Set<HTMLElement>()
  return nodes
    .filter((node): node is HTMLElement => node instanceof HTMLElement && isVisible(node))
    .filter((node) => {
      // Avoid nested article/message wrappers: retain the outer card that owns
      // the visible text, but never duplicate the same element.
      if (seen.has(node)) return false
      seen.add(node)
      return cleanText(node.innerText || node.textContent || '') !== ''
    })
    .map((element) => ({
      key: element.dataset.chatAnchorKey,
      element,
      preview: truncatePreview(element.innerText || element.textContent || ''),
      responsePreview: followingAssistantPreview(element),
      role: inferRole(element),
    }))
}

function roleLabel(role: ConversationEntry['role']): string {
  if (role === 'user') return '用户'
  if (role === 'assistant') return '助手'
  if (role === 'tool') return '工具'
  return '消息'
}

function widthForPreview(preview: string): number {
  return Math.max(42, Math.min(52, Math.round(38 + Math.sqrt(preview.length) * 2)))
}

export class ConversationNavigator {
  private readonly ctx: ClientContext
  private root: HTMLDivElement | undefined
  private rail: HTMLDivElement | undefined
  private entries: RenderedEntry[] = []
  private observer: MutationObserver | undefined
  private hostResizeObserver: ResizeObserver | undefined
  private intersectionObserver: IntersectionObserver | undefined
  private refreshTimer: number | undefined
  private disposed = false
  private snapshot: ConversationSnapshot | undefined
  private sessionUnsubscribe: (() => void) | undefined
  private listUnsubscribe: (() => void) | undefined
  private currentSessionId: SessionId | undefined

  constructor(ctx: ClientContext) {
    this.ctx = ctx
  }

  mount(): void {
    if (this.root !== undefined || typeof document === 'undefined') return
    this.injectStyles()
    const root = document.createElement('div')
    root.setAttribute(ROOT_ATTRIBUTE, 'root')
    root.setAttribute('aria-label', '对话定位导航')
    const rail = document.createElement('div')
    rail.setAttribute(ROOT_ATTRIBUTE, 'rail')
    rail.addEventListener('mouseleave', () => this.clearHoverCascade())
    root.append(rail)
    document.body.appendChild(root)
    this.root = root
    this.rail = rail
    this.updatePlacement()
    this.refresh()
    this.bindCurrentSession()
    this.observer = new MutationObserver(() => this.scheduleRefresh())
    this.observer.observe(document.body, { childList: true, subtree: true, characterData: true })
    window.addEventListener('scroll', this.onScroll, { passive: true })
    window.addEventListener('resize', this.onResize, { passive: true })
  }

  dispose(): void {
    this.disposed = true
    this.observer?.disconnect()
    this.hostResizeObserver?.disconnect()
    this.intersectionObserver?.disconnect()
    if (this.refreshTimer !== undefined) window.clearTimeout(this.refreshTimer)
    window.removeEventListener('scroll', this.onScroll)
    window.removeEventListener('resize', this.onResize)
    this.root?.remove()
    this.root = undefined
    this.rail = undefined
    this.sessionUnsubscribe?.()
    this.sessionUnsubscribe = undefined
    this.listUnsubscribe?.()
    this.listUnsubscribe = undefined
  }

  private bindCurrentSession(): void {
    const sessions = this.ctx.sessions
    if (sessions === undefined) return
    const sync = (): void => {
      const current = sessions.list.getSnapshot().current
      if (current === this.currentSessionId && this.sessionUnsubscribe !== undefined) return
      this.sessionUnsubscribe?.()
      this.sessionUnsubscribe = undefined
      this.currentSessionId = current
      this.snapshot = undefined
      if (current === undefined) {
        this.refresh()
        return
      }
      const binding = sessions.binding(current)
      const session = binding?.session
      if (session === undefined) {
        this.refresh()
        return
      }
      const update = (): void => {
        this.snapshot = session.getSnapshot()
        this.refresh()
      }
      this.sessionUnsubscribe = session.subscribe(update)
      update()
    }
    this.listUnsubscribe = sessions.list.subscribe(sync)
    sync()
  }

  private injectStyles(): void {
    if (document.head.querySelector('style[data-dsh-bookmark-style]') !== null) return
    const style = document.createElement('style')
    style.dataset.dshBookmarkStyle = 'true'
    style.textContent = STYLE
    document.head.appendChild(style)
  }

  private scheduleRefresh = (): void => {
    if (this.refreshTimer !== undefined || this.disposed) return
    this.refreshTimer = window.setTimeout(() => {
      this.refreshTimer = undefined
      this.refresh()
    }, 80)
  }

  /** Keep the rail inside the conversation column, never over the workspace/sidebar. */
  private updatePlacement(): void {
    if (this.root === undefined) return
    const host = document.querySelector<HTMLElement>('[data-conversation-scroll]')
    if (host === null) {
      this.root.style.removeProperty('--dsh-bookmark-left')
      this.root.style.removeProperty('--dsh-bookmark-top')
      this.hostResizeObserver?.disconnect()
      this.hostResizeObserver = undefined
      return
    }
    const hostRect = host.getBoundingClientRect()
    // The rail belongs in the narrow gutter immediately right of the workspace
    // sidebar, matching Codex's fixed conversation-edge outline.
    const railLeft = hostRect.left + 8
    this.root.style.setProperty('--dsh-bookmark-left', `${Math.max(8, railLeft)}px`)
    this.root.style.top = `${hostRect.top + hostRect.height / 2}px`
    this.root.style.maxHeight = `${Math.max(160, Math.min(hostRect.height * .76, 720))}px`
    if (typeof ResizeObserver !== 'undefined' && this.hostResizeObserver === undefined) {
      this.hostResizeObserver = new ResizeObserver(() => this.updatePlacement())
      this.hostResizeObserver.observe(host)
    }
  }

  private refresh(): void {
    if (this.rail === undefined || this.disposed) return
    this.updatePlacement()
    const entries = this.snapshotEntries() ?? collectConversationEntries()
    if (entries.length === this.entries.length && entries.every((entry, index) => entry.key === this.entries[index]?.key && entry.element === this.entries[index]?.element && entry.preview === this.entries[index]?.preview && entry.responsePreview === this.entries[index]?.responsePreview)) {
      this.updateActive()
      return
    }
    this.intersectionObserver?.disconnect()
    this.rail.replaceChildren()
    this.entries = entries.map((entry, index) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.setAttribute(ROOT_ATTRIBUTE, 'item')
      button.setAttribute('aria-label', `跳转到第 ${index + 1} 条${roleLabel(entry.role)}消息`)
      button.dataset.index = String(index)
      button.style.setProperty('--dsh-bookmark-expanded-width', `${widthForPreview(entry.preview)}px`)
      const bar = document.createElement('span')
      bar.setAttribute(ROOT_ATTRIBUTE, 'bar')
      const tooltip = document.createElement('span')
      tooltip.setAttribute(ROOT_ATTRIBUTE, 'tooltip')
      const title = document.createElement('span')
      title.setAttribute(ROOT_ATTRIBUTE, 'tooltip-title')
      title.textContent = entry.preview
      const text = document.createElement('span')
      text.setAttribute(ROOT_ATTRIBUTE, 'tooltip-text')
      text.textContent = entry.responsePreview ?? '点击跳转到这条消息'
      tooltip.append(title, text)
      button.append(bar, tooltip)
      button.addEventListener('mouseenter', () => {
        this.applyHoverCascade(index)
        this.keepTooltipInViewport(tooltip)
      })
      button.addEventListener('focus', () => {
        this.applyHoverCascade(index)
        this.keepTooltipInViewport(tooltip)
      })
      button.addEventListener('blur', () => this.clearHoverCascade())
      button.addEventListener('click', () => this.scrollTo(index))
      button.addEventListener('keydown', (event) => this.onKeyDown(event, index))
      this.rail?.appendChild(button)
      return { ...entry, button }
    })
    if (typeof IntersectionObserver !== 'undefined') {
      this.intersectionObserver = new IntersectionObserver(() => this.updateActive(), { threshold: [0, .2, .6, 1] })
      for (const entry of this.entries) if (entry.element !== undefined) this.intersectionObserver.observe(entry.element)
    }
    this.updateActive()
  }

  private keepTooltipInViewport(tooltip: HTMLElement): void {
    tooltip.style.setProperty('--dsh-bookmark-tooltip-y', '0px')
    window.requestAnimationFrame(() => {
      if (!tooltip.isConnected) return
      const rect = tooltip.getBoundingClientRect()
      const margin = 12
      let shift = 0
      if (rect.top < margin) shift = margin - rect.top
      else if (rect.bottom > window.innerHeight - margin) shift = window.innerHeight - margin - rect.bottom
      tooltip.style.setProperty('--dsh-bookmark-tooltip-y', `${Math.round(shift)}px`)
    })
  }

  private applyHoverCascade(index: number): void {
    this.entries.forEach((entry, entryIndex) => {
      const distance = Math.abs(entryIndex - index)
      if (distance <= 3) entry.button.dataset.hoverDistance = String(distance)
      else delete entry.button.dataset.hoverDistance
    })
  }

  private clearHoverCascade(): void {
    this.entries.forEach((entry) => delete entry.button.dataset.hoverDistance)
  }

  private snapshotEntries(): ConversationEntry[] | undefined {
    const snapshot = this.snapshot
    if (snapshot === undefined || snapshot.chat.order.length === 0) return undefined
    const entries: ConversationEntry[] = []
    for (let index = 0; index < snapshot.chat.order.length; index += 1) {
      const key = snapshot.chat.order[index]
      const node = snapshot.chat.nodes.get(key)
      if (node === undefined || (node.kind !== 'user' && node.kind !== 'steering')) continue
      let responsePreview: string | undefined
      for (let next = index + 1; next < snapshot.chat.order.length; next += 1) {
        const following = snapshot.chat.nodes.get(snapshot.chat.order[next])
        if (following === undefined) continue
        if (following.kind === 'user' || following.kind === 'steering') break
        if (following.kind === 'assistant-step') {
          responsePreview = previewFromSnapshotNode(following)
          break
        }
      }
      entries.push({
        key,
        element: this.findAnchor(key),
        preview: previewFromSnapshotNode(node),
        responsePreview,
        role: 'user',
      })
    }
    return entries.length === 0 ? undefined : entries
  }

  private findAnchor(key: string): HTMLElement | undefined {
    const rows = document.querySelectorAll<HTMLElement>('[data-chat-anchor-key]')
    for (const row of rows) if (row.dataset.chatAnchorKey === key) return row
    return undefined
  }

  private scrollTo(index: number): void {
    const entry = this.entries[index]
    if (entry === undefined) return
    const element = entry.element ?? (entry.key === undefined ? undefined : this.findAnchor(entry.key))
    if (element !== undefined) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' })
    } else if (this.snapshot?.hasMore && this.currentSessionId !== undefined) {
      const session = this.ctx.sessions?.binding(this.currentSessionId)?.session
      if (session !== undefined) void session.loadOlder().then(() => this.scheduleRefresh()).catch(() => { /* the host exposes the error in its session snapshot */ })
    }
    this.setActive(index)
  }

  private onKeyDown(event: KeyboardEvent, index: number): void {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    const next = Math.max(0, Math.min(this.entries.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1)))
    this.entries[next]?.button.focus()
    this.scrollTo(next)
  }

  private setActive(index: number): void {
    this.entries.forEach((entry, entryIndex) => entry.button.setAttribute('aria-current', entryIndex === index ? 'true' : 'false'))
  }

  private updateActive = (): void => {
    if (this.entries.length === 0) return
    const anchor = window.innerHeight * .34
    let bestIndex = 0
    let bestDistance = Number.POSITIVE_INFINITY
    this.entries.forEach((entry, index) => {
      if (entry.element === undefined) return
      const rect = entry.element.getBoundingClientRect()
      const distance = Math.abs((rect.top + Math.min(rect.height, window.innerHeight) * .15) - anchor)
      if (distance < bestDistance) { bestDistance = distance; bestIndex = index }
    })
    this.setActive(bestIndex)
  }

  private onScroll = (): void => this.updateActive()
  private onResize = (): void => {
    this.updatePlacement()
    this.scheduleRefresh()
  }
}
