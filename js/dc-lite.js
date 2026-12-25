/* dc-lite.js — 輕量模板執行器：支援 {{ }}、<sc-for>、<sc-if>、事件與 setState */
(function () {
  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(p) { this.state = Object.assign({}, this.state, typeof p === 'function' ? p(this.state) : p); this.__render && this.__render(); }
    forceUpdate() { this.__render && this.__render(); }
  }
  const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  function lookup(expr, scope) {
    expr = expr.trim();
    if (expr === 'true') return true;
    if (expr === 'false') return false;
    if (expr === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(expr)) return Number(expr);
    if (/^(['"]).*\1$/.test(expr)) return expr.slice(1, -1);
    const parts = expr.split('.');
    let v;
    for (let i = scope.length - 1; i >= 0; i--) { if (scope[i] && parts[0] in scope[i]) { v = scope[i][parts[0]]; break; } }
    for (let k = 1; k < parts.length && v != null; k++) v = v[parts[k]];
    return v;
  }
  function interp(str, scope) { return str.replace(HOLE, (_, e) => { const v = lookup(e, scope); return v == null ? '' : String(v); }); }
  function whole(str) { const m = str.match(/^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/); return m ? m[1] : null; }
  function build(node, scope, out) {
    if (node.nodeType === 3) { out.push(document.createTextNode(interp(node.nodeValue, scope))); return; }
    if (node.nodeType !== 1) return;
    const tag = node.tagName.toLowerCase();
    if (tag === 'sc-for') {
      const list = lookup(whole(node.getAttribute('list')) || '', scope) || [];
      const as = node.getAttribute('as') || 'item';
      list.forEach((it, i) => { const s = scope.concat([{ [as]: it, $index: i }]); node.childNodes.forEach(c => build(c, s, out)); });
      return;
    }
    if (tag === 'sc-if') {
      if (lookup(whole(node.getAttribute('value')) || '', scope)) node.childNodes.forEach(c => build(c, scope, out));
      return;
    }
    const el = document.createElementNS(node.namespaceURI, node.localName);
    el.__on = {};
    for (const a of Array.from(node.attributes)) {
      if (a.name.startsWith('hint-')) continue;
      const w = whole(a.value);
      if (a.name.startsWith('on') && w) { const fn = lookup(w, scope); if (typeof fn === 'function') el.__on[a.name.slice(2)] = fn; continue; }
      if (w) { const v = lookup(w, scope); if (v === false || v == null) continue; el.setAttribute(a.name, v === true ? '' : String(v)); }
      else el.setAttribute(a.name, interp(a.value, scope));
    }
    const kids = [];
    (node.content || node).childNodes.forEach(c => build(c, scope, kids));
    kids.forEach(k => el.appendChild(k));
    out.push(el);
  }
  function bind(el) {
    if (el.nodeType !== 1) return;
    el.__bound = el.__bound || {};
    for (const t in el.__on) if (!el.__bound[t]) { el.__bound[t] = true; el.addEventListener(t, e => { const f = el.__on && el.__on[t]; if (f) f(e); }); }
    el.childNodes.forEach(bind);
  }
  function morph(parent, nodes) {
    const old = Array.from(parent.childNodes);
    nodes.forEach((n, i) => {
      const o = old[i];
      if (!o) { parent.appendChild(n); bind(n); return; }
      if (o.nodeType !== n.nodeType || (o.nodeType === 1 && o.tagName !== n.tagName)) { parent.replaceChild(n, o); bind(n); return; }
      if (o.nodeType === 3) { if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue; return; }
      for (const a of Array.from(o.attributes)) if (!n.hasAttribute(a.name)) o.removeAttribute(a.name);
      for (const a of Array.from(n.attributes)) if (o.getAttribute(a.name) !== a.value) o.setAttribute(a.name, a.value);
      o.__on = n.__on; bind(o);
      morph(o, Array.from(n.childNodes));
    });
    for (let i = old.length - 1; i >= nodes.length; i--) parent.removeChild(old[i]);
  }
  function start() {
    const tpl = document.getElementById('dc-template');
    const src = document.querySelector('script[data-dc-script]');
    const Comp = new Function('DCLogic', src.textContent + '\n;return Component;')(DCLogic);
    const root = document.getElementById('dc-root');
    const c = new Comp({});
    let queued = false;
    const render = () => { const out = []; tpl.content.childNodes.forEach(n => build(n, [c.renderVals()], out)); morph(root, out); };
    c.__render = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; render(); }); };
    render();
    if (c.componentDidMount) c.componentDidMount();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
