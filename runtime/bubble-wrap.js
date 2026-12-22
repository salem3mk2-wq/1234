(function(root) {
  "use strict";
  const closing = /^[。，、？！：；」』）…♡♥❤!?,.;:)]/u;
  const opening = /[「『（(]$/u;
  const phrase = /[。！？…，、；：—!?.,;:]$/u;
  const visible = s => Array.from(s.replace(/[\p{P}\p{Z}\p{M}\s♡♥❤]/gu, "")).length;
  const tokens = s => s.match(/\{[^{}]*\}|「[^「」]{0,6}」|『[^『』]{0,6}』|\d+(?:[,，.]\d+)*(?:萬元|分鐘|回合|小時|元|塊|萬|億|秒|分|局|個|次|點|步|天|顆|人|級|張|倍|%|％)?|…+|—+|[^]/gu) || [];
  function wrap(text, capacity, measure = s => Array.from(s).length, tail = 0) {
    if (/[｜|\n]/u.test(text)) return text.split(/([｜|\n])/u).flatMap(s => /^[｜|\n]$/u.test(s) ? [s] : wrap(s, capacity, measure, tail));
    const units = tokens(text), n = units.length, sums = [0];
    for (const s of units) sums.push(sums[sums.length - 1] + measure(s));
    const total = sums[n] + tail;
    if (total <= capacity || !n) return [text];
    const legal = i => i === n || (!closing.test(units[i]) && !opening.test(units[i - 1]));
    // Minimize column count first, then variance with a phrase-boundary preference.
    for (let count = Math.max(2, Math.ceil(total / capacity)); count <= n; count++) {
      const target = total / count;
      let previous = new Map([[0, {cost:0, lines:[]}]]);
      for (let column = 0; column < count; column++) {
        const next = new Map();
        for (const [start, state] of previous) for (let end = start + 1; end <= n; end++) {
          const length = sums[end] - sums[start] + (end === n ? tail : 0);
          if (length > capacity + .01) break;
          if (!legal(end) || (column === count - 1 ? end !== n : end === n)) continue;
          const line = units.slice(start, end).join("");
          if (end === n && visible(line) < 4) continue;
          const boundary = phrase.test(units[end - 1]) || (end < n && /^[「『（]/u.test(units[end]));
          const cost = state.cost + ((length - target) / target) ** 2 + (boundary ? 0 : .08);
          if (!next.has(end) || cost < next.get(end).cost) next.set(end, {cost, lines:[...state.lines, line]});
        }
        previous = next;
        if (!previous.size) break;
      }
      if (previous.has(n)) return previous.get(n).lines;
    }
    // Preserve indivisible over-capacity values verbatim.
    return [text];
  }
  function capacity(node, style = getComputedStyle(node)) {
    const vertical = style.writingMode.startsWith("vertical");
    const parent = node.offsetParent || node.parentElement;
    if (!parent) return NaN;
    const limit = vertical ? style.maxHeight : style.maxWidth;
    let extent = parseFloat(limit);
    const simpleCalc = /^calc\(([\d.]+)% - ([\d.]+)px\)$/.exec(limit);
    if (simpleCalc) extent = Number(simpleCalc[1]) * (vertical ? parent.clientHeight : parent.clientWidth) / 100 - Number(simpleCalc[2]);
    if (limit.startsWith("calc(") && !simpleCalc) {
      const probe = node.cloneNode(false);
      probe.style.cssText += vertical ? ";height:100000px;visibility:hidden;transition:none;animation:none" : ";width:100000px;visibility:hidden;transition:none;animation:none";
      node.parentElement.append(probe);
      extent = vertical ? probe.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom) : probe.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      probe.remove();
    }
    if (limit.endsWith("%")) extent *= (vertical ? parent.clientHeight : parent.clientWidth) / 100;
    if ((!limit.startsWith("calc(") || simpleCalc) && style.boxSizing === "border-box") extent -= vertical
      ? parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) + parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth)
      : parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) + parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth);
    return extent;
  }
  const api = {wrap, tokens, visible, capacity};
  if (typeof module === "object" && module.exports) module.exports = api;
  if (!root.document) return;
  root.ChessBubbleWrap = api;
  const selector = ".portrait-callout,.service-thought,.stroke-fx-whisper,.losing-pressure-sigil";
  const signatures = new WeakMap(), watched = new WeakSet();
  let queued = false;
  const observer = new MutationObserver(schedule), resize = new ResizeObserver(schedule);
  function observe() {
    observer.observe(document.documentElement, {subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:["lang","class","style","hidden"]});
  }
  function unwrap(node) {
    for (const span of node.querySelectorAll("[data-bubble-line]")) span.replaceWith(...span.childNodes);
    for (const br of node.querySelectorAll("br[data-bubble-break]")) br.remove();
    node.normalize();
  }
  function layout(node) {
    const english = document.documentElement.lang.startsWith("en") || node.closest('[lang="en"]');
    if (english) {
      if (node.dataset.bubbleWrapped) {unwrap(node); delete node.dataset.bubbleWrapped;}
      signatures.delete(node); return;
    }
    if (!watched.has(node)) {resize.observe(node); watched.add(node);}
    const style = getComputedStyle(node), vertical = style.writingMode.startsWith("vertical");
    const extent = capacity(node, style);
    const suffix = getComputedStyle(node, "::after").content;
    const decoration = suffix && suffix.startsWith('"') ? suffix.slice(1, -1) : "";
    const key = [node.textContent, english, vertical, extent, style.font, style.letterSpacing, decoration].join("\0");
    if (signatures.get(node) === key && (!node.dataset.bubbleWrapped || node.querySelector("[data-bubble-line]"))) return;
    unwrap(node); signatures.set(node,key); delete node.dataset.bubbleWrapped;
    if (english || !Number.isFinite(extent) || extent <= 0 || !node.textContent) return;
    const context = document.createElement("canvas").getContext("2d"); context.font = style.font;
    const em = parseFloat(style.fontSize), spacing = parseFloat(style.letterSpacing) || 0;
    const measure = s => vertical ? Array.from(s).length * (em + spacing) : context.measureText(s).width + Array.from(s).length * spacing;
    const lines = wrap(node.textContent, extent, measure, measure(decoration));
    if (lines.length < 2) return;
    node.dataset.bubbleWrapped = "1";
    // Ranges preserve existing decorated hearts and other inline elements.
    for (let i = 0; i < lines.length; i++) {
      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, {acceptNode: t => !t.length || t.parentElement.closest("[data-bubble-line]") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT});
      const first = walker.nextNode(); if (!first) break;
      let last = first, remaining = lines[i].length;
      while (last && remaining > last.length) {remaining -= last.length; last = walker.nextNode();}
      if (!last) break;
      const range = document.createRange();
      let startNode = first;
      while (startNode.parentNode !== node && !startNode.previousSibling) startNode = startNode.parentNode;
      range.setStartBefore(startNode);
      if (remaining === last.length) {
        let endNode = last;
        while (endNode.parentNode !== node && !endNode.nextSibling) endNode = endNode.parentNode;
        range.setEndAfter(endNode);
      } else range.setEnd(last, remaining);
      const span = document.createElement("span"); span.dataset.bubbleLine = "";
      span.style.cssText = "white-space:nowrap;word-break:keep-all;overflow-wrap:normal";
      span.append(range.extractContents()); range.insertNode(span);
      if (i < lines.length - 1) {const br = document.createElement("br"); br.dataset.bubbleBreak = ""; span.after(br);}
    }
  }
  function refresh() {
    queued = false; observer.disconnect();
    try {document.querySelectorAll(selector).forEach(layout);} finally {observe();}
  }
  function schedule() {if (!queued) {queued = true; requestAnimationFrame(refresh);}}
  document.addEventListener("DOMContentLoaded", () => {observe(); schedule();});
  root.addEventListener("resize", schedule); document.fonts.ready.then(schedule);
})(typeof window === "object" ? window : globalThis);
