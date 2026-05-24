(() => {
  "use strict";

  // ===================== 常量 =====================
  const COLORS = [
    { tag: "橙", hex: "#F39C12" },
    { tag: "绿", hex: "#2ECC71" },
    { tag: "蓝", hex: "#3498DB" },
    { tag: "紫", hex: "#9B59B6" },
    { tag: "红", hex: "#E74C3C" }
  ];
  let cid = 0;
  const marks = [];

  // ===================== 注入样式 =====================
  const style = document.createElement("style");
  style.id = "pn-s";
  style.textContent = `
    pn-hl{margin:0;padding:0;border:none;outline:none;background:transparent;color:inherit;font:inherit;text-decoration:inherit;letter-spacing:inherit;word-spacing:inherit;line-height:inherit;text-align:inherit;vertical-align:baseline;text-indent:inherit;text-transform:inherit;white-space:inherit;word-break:inherit;display:inline;opacity:1;visibility:visible;box-shadow:none;text-shadow:none;position:static;float:none;clear:none;cursor:text;user-select:text;-webkit-text-fill-color:currentColor;}
    #pn-tl{all:initial;position:fixed;z-index:2147483647;display:flex;align-items:center;gap:5px;background:#1E2A3A;border-radius:9px;padding:6px 9px;box-shadow:0 4px 16px rgba(0,0,0,.35);font-family:-apple-system,"Microsoft YaHei",sans-serif;opacity:0;transform:translateY(6px);transition:opacity 0.15s,transform 0.15s;pointer-events:none;}
    #pn-tl.on{opacity:1;transform:translateY(0);pointer-events:auto;}
    #pn-tl .d{width:20px;height:20px;border-radius:50%;cursor:pointer;border:2px solid transparent;transition:all .12s;flex-shrink:0;}
    #pn-tl .d:hover{transform:scale(1.3);border-color:#fff;}
    #pn-tl .l{width:1px;height:22px;background:rgba(255,255,255,.18);flex-shrink:0;}
    #pn-tl .b{background:none;border:none;cursor:pointer;font-size:14px;padding:3px 6px;border-radius:5px;transition:background .12s;color:#eee;line-height:1;white-space:nowrap;}
    #pn-tl .b:hover{background:rgba(255,255,255,.12);}
    #pn-tl .b.h{color:#F39C12;font-weight:700;}
    #pn-tl .b span{font-size:10px;margin-left:2px;}
    #pn-toast{position:fixed;bottom:30px;left:50%;transform:translateX(-50%);color:#fff;padding:9px 22px;border-radius:9px;font-size:13px;font-family:-apple-system,"Microsoft YaHei",sans-serif;z-index:2147483647;box-shadow:0 4px 16px rgba(0,0,0,.25);opacity:0;transition:opacity .25s;pointer-events:none;}
    #pn-tag-popup{all:initial;position:fixed;z-index:2147483646;background:#1E2A3A;border-radius:9px;padding:10px 12px;box-shadow:0 4px 16px rgba(0,0,0,.35);font-family:-apple-system,"Microsoft YaHei",sans-serif;min-width:210px;max-width:300px;opacity:0;transform:translateY(6px);transition:opacity 0.15s,transform 0.15s;pointer-events:none;}
    #pn-tag-popup.on{opacity:1;transform:translateY(0);pointer-events:auto;}
    #pn-tag-popup .ptt{font-size:11px;color:#aaa;margin-bottom:6px;letter-spacing:.3px;}
    #pn-tag-popup .ptl{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px;max-height:120px;overflow-y:auto;}
    #pn-tag-popup .ptc{display:inline-block;padding:3px 9px;border-radius:10px;font-size:11px;cursor:pointer;border:1px solid rgba(255,255,255,.2);color:#ccc;transition:all .12s;background:transparent;user-select:none;}
    #pn-tag-popup .ptc:hover{border-color:#F39C12;color:#fff;}
    #pn-tag-popup .ptc.on{background:#F39C12;border-color:#F39C12;color:#fff;font-weight:600;}
    #pn-tag-popup .ptir{display:flex;gap:4px;margin-bottom:6px;}
    #pn-tag-popup .pti{flex:1;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);border-radius:5px;color:#eee;padding:4px 8px;font-size:12px;outline:none;min-width:0;}
    #pn-tag-popup .pti:focus{border-color:#F39C12;}
    #pn-tag-popup .pti::placeholder{color:#555;}
    #pn-tag-popup .ptab{background:none;border:1px solid rgba(255,255,255,.2);border-radius:5px;color:#ddd;padding:4px 8px;font-size:11px;cursor:pointer;white-space:nowrap;transition:background .12s;}
    #pn-tag-popup .ptab:hover{background:rgba(255,255,255,.1);}
    #pn-tag-popup .ptd{width:100%;padding:5px 0;border:none;border-radius:5px;background:#F39C12;color:#fff;font-size:12px;font-weight:600;cursor:pointer;transition:opacity .12s;}
    #pn-tag-popup .ptd:hover{opacity:.85;}
  `;
  document.head.appendChild(style);

  // ===================== 白名单检测 =====================
  let enabled = false, promptBar = null;
  const pStyle = document.createElement("style"); pStyle.id = "pn-ps";
  pStyle.textContent = `#pn-prom{all:initial;position:fixed;top:0;left:0;right:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;gap:8px;padding:8px 12px;background:linear-gradient(135deg,#1E2A3A,#2C3E50);color:#fff;font:13px/1.5 -apple-system,"Microsoft YaHei",sans-serif;box-shadow:0 3px 12px rgba(0,0,0,.3);transform:translateY(-100%);transition:transform .3s;}
    #pn-prom.on{transform:translateY(0);} #pn-prom span{flex:1;text-align:center;}
    #pn-prom .pb{background:none;border:1px solid rgba(255,255,255,.3);border-radius:5px;color:#fff;padding:4px 12px;font-size:12px;cursor:pointer;transition:background .15s;white-space:nowrap;}
    #pn-prom .pb:hover{background:rgba(255,255,255,.12);}
    #pn-prom .pb-pri{background:#F39C12;border-color:#F39C12;font-weight:600;}
    #pn-prom .pb-pri:hover{background:#e08e0b;}`;
  document.head.appendChild(pStyle);

  function getDomain() { return location.hostname; }
  function checkWhitelist() {
    const d = getDomain();
    chrome.storage.sync.get({ whitelist: [] }, data => {
      if (data.whitelist.includes(d)) { enable(); return; }
      try { chrome.storage.session.get({ pastenowSession: [] }, d2 => { if (d2.pastenowSession.includes(d)) { enable(); return; } showPrompt(); }); }
      catch (_) { showPrompt(); }
    });
  }
  function enable() {
    enabled = true;
    if (promptBar) { const b = promptBar; promptBar = null; b.classList.remove("on"); setTimeout(() => { try { b.remove(); } catch (_) {} }, 300); }
  }
  function showPrompt() {
    if (promptBar) return;
    const bar = document.createElement("div"); bar.id = "pn-prom";
    bar.innerHTML = `<span>📋 <b>PasteNow</b> 想在此页面启用标注功能</span><button class="pb" id="pn-prom-session">仅本次</button><button class="pb pb-pri" id="pn-prom-whitelist">始终允许</button>`;
    document.body.prepend(bar); requestAnimationFrame(() => bar.classList.add("on")); promptBar = bar;
    const d = getDomain();
    document.getElementById("pn-prom-session").addEventListener("click", () => { chrome.storage.session.get({ pastenowSession: [] }, data => { const l = data.pastenowSession; if (!l.includes(d)) { l.push(d); chrome.storage.session.set({ pastenowSession: l }); } }); enable(); });
    document.getElementById("pn-prom-whitelist").addEventListener("click", () => { chrome.storage.sync.get({ whitelist: [] }, data => { const l = data.whitelist; if (!l.includes(d)) { l.push(d); chrome.storage.sync.set({ whitelist: l }); } }); enable(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", checkWhitelist); else checkWhitelist();

  // ===================== 辅助 =====================
  function hexToRgba(hex, a) { const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16); return `rgba(${r},${g},${b},${a})`; }

  // ===================== 浮动工具栏 =====================
  let tl = null;
  function tlEl() { if (!tl) { tl = document.createElement("div"); tl.id = "pn-tl"; document.body.appendChild(tl); } return tl; }
  function tlHide() { tlEl().classList.remove("on"); }

  function tlShow(range) {
    const t = tlEl(); t.innerHTML = ""; t.classList.remove("on");
    COLORS.forEach(c => { const d = document.createElement("div"); d.className = "d"; d.style.background = c.hex; d.title = c.tag; d.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); doMark(c.hex, c.tag); tlHide(); }); t.appendChild(d); });
    const l = document.createElement("div"); l.className = "l"; t.appendChild(l);
    const b1 = document.createElement("button"); b1.className = "b"; b1.innerHTML = `📋<span>单条</span>`; b1.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); copyNow(); tlHide(); }); t.appendChild(b1);
    if (marks.length) { const bAll = document.createElement("button"); bAll.className = "b h"; bAll.innerHTML = `📋<span>全部 ${marks.length}</span>`; bAll.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); copyAll(); tlHide(); }); t.appendChild(bAll); }
    const hitMark = (() => { for (const m of marks) { for (const el of m.elements) { if (el && range.intersectsNode(el)) return m; } } return null; })();
    if (hitMark) { const l2 = document.createElement("div"); l2.className = "l"; t.appendChild(l2); const bDel = document.createElement("button"); bDel.className = "b"; bDel.innerHTML = `🗑️<span>清除</span>`; bDel.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); removeMark(hitMark.id); tlHide(); toast("已清除 1 条", "#E74C3C"); }); t.appendChild(bDel); }
    t.style.top = "-999px"; t.style.left = "-999px";
    requestAnimationFrame(() => { try { const r = range.getBoundingClientRect(); if (!r || (r.width===0&&r.height===0)) { t.classList.remove("on"); return; } const th = t.offsetHeight, sb = innerHeight - r.bottom; let top, left = r.left + r.width/2 - t.offsetWidth/2; top = (sb >= th+8 || sb >= r.top) ? r.bottom+8 : r.top-th-8; if (top<4) top=4; if (top+th>innerHeight-4) top=innerHeight-th-4; if (left<4) left=4; if (left+t.offsetWidth>innerWidth-4) left=innerWidth-t.offsetWidth-4; t.style.top=top+"px"; t.style.left=left+"px"; t.classList.add("on"); } catch (_) { t.classList.remove("on"); } });
  }

  // ===================== 选择检测 =====================
  let selTimer = null, toolbarOpen = false, lastRange = null;
  let savedSelSnapshot = null;
  let pendingRange = null, pendingText = "";

  function captureSelection(sel) {
    if (!sel || !sel.rangeCount) return null;
    const text = sel.toString().trim(); if (!text) return null;
    try { const r = sel.getRangeAt(0); if (r.collapsed) return null;
      const sc = r.startContainer, ec = r.endContainer;
      const beforeCtx = (sc.nodeType===Node.TEXT_NODE) ? sc.textContent.substring(Math.max(0,r.startOffset-30),r.startOffset).trim() : "";
      const afterCtx = (ec.nodeType===Node.TEXT_NODE) ? ec.textContent.substring(r.endOffset,Math.min(ec.textContent.length,r.endOffset+30)).trim() : "";
      return { text, range: r.cloneRange(), beforeCtx, afterCtx };
    } catch (_) { return null; }
  }
  function onPointerUp() { if (!enabled) return; const s = captureSelection(getSelection()); if (s) { s.time = Date.now(); savedSelSnapshot = s; } }

  function repositionToolbar() {
    if (!toolbarOpen || !lastRange || !tl) return;
    const r = lastRange.getBoundingClientRect(); if (!r || (r.width===0&&r.height===0)) return;
    const th = tl.offsetHeight, sb = innerHeight - r.bottom;
    let top, left = r.left + r.width/2 - tl.offsetWidth/2;
    top = (sb >= th+8 || sb >= r.top) ? r.bottom+8 : r.top-th-8;
    if (top<4) top=4; if (top+th>innerHeight-4) top=innerHeight-th-4;
    if (left<4) left=4; if (left+tl.offsetWidth>innerWidth-4) left=innerWidth-tl.offsetWidth-4;
    tl.style.top=top+"px"; tl.style.left=left+"px";
  }

  function onSelectionChange() {
    const sel = getSelection();
    const snap = captureSelection(sel); if (snap) { snap.time = Date.now(); savedSelSnapshot = snap; }
    const text = sel ? sel.toString().trim() : "";
    if (!text) {
      if (savedSelSnapshot && (Date.now() - (savedSelSnapshot.time||0) < 800)) return;
      if (toolbarOpen) { tlHide(); toolbarOpen = false; lastRange = null; pendingRange = null; pendingText = ""; }
      clearTimeout(selTimer); selTimer = null; return;
    }
    if (!enabled) return;
    clearTimeout(selTimer);
    selTimer = setTimeout(() => {
      let range = null, selText = text;
      try { if (sel.rangeCount>0) { const r = sel.getRangeAt(0); if (!r.collapsed) range = r; } } catch (_) {}
      if (!range && savedSelSnapshot && savedSelSnapshot.text === text) { range = savedSelSnapshot.range; selText = savedSelSnapshot.text; }
      if (!range) { tlHide(); toolbarOpen = false; lastRange = null; return; }
      if (selText.length > 600) { tlHide(); toolbarOpen = false; lastRange = null; toast("选中文字过长（超过 600 字符），请缩短后重试", "#E74C3C"); return; }
      if (toolbarOpen && lastRange) { lastRange = range; repositionToolbar(); }
      else { lastRange = range; try { pendingRange = range.cloneRange(); } catch (_) { pendingRange = range; } pendingText = selText; try { tlShow(range); } catch (_) {} toolbarOpen = true; }
    }, toolbarOpen ? 80 : 250);
  }

  document.addEventListener("selectionchange", onSelectionChange);
  document.addEventListener("pointerup", onPointerUp, { capture: true, passive: true });
  document.addEventListener("mouseup", onPointerUp, { capture: true, passive: true });
  document.addEventListener("pointerdown", e => { if (tl && !tl.contains(e.target)) { tlHide(); toolbarOpen = false; lastRange = null; pendingRange = null; pendingText = ""; } });
  document.addEventListener("scroll", () => { if (toolbarOpen) { tlHide(); toolbarOpen = false; lastRange = null; pendingRange = null; pendingText = ""; } }, { passive: true });

  // ===================== 高亮标记 =====================
  function doMark(color, colorName) {
    let sel = getSelection(), text = sel ? sel.toString().trim() : "", range = null, snapshot = null;
    if (text && sel.rangeCount>0) { try { range = sel.getRangeAt(0); } catch (_) {} }
    if ((!range || range.collapsed) && pendingText) { text = pendingText; if (savedSelSnapshot && savedSelSnapshot.text===text) snapshot = savedSelSnapshot; if (pendingRange && !pendingRange.collapsed) range = pendingRange; }
    if (text) { const rec = recoverRange(range, snapshot); if (rec) range = rec; else return; }
    if (!range || range.collapsed) return;

    const overlap = (() => { for (const m of marks) { for (const el of m.elements) { if (el && range.intersectsNode(el)) return m; } } return null; })();
    if (overlap) { overlap.color = color; overlap.colorName = colorName; (overlap.elements||[]).forEach(el => { if (el&&el.parentNode) el.style.backgroundColor = hexToRgba(color,0.45); }); sel.removeAllRanges(); toast(`已改色 · 共 ${marks.length} 条`, color); return; }

    const id = "pn-" + (++cid) + "-" + Date.now().toString(36);
    try {
      if (range.startContainer.nodeType===Node.TEXT_NODE && range.startOffset>0) { range.startContainer.splitText(range.startOffset); range.setStart(range.startContainer.nextSibling||range.startContainer,0); }
      if (range.endContainer.nodeType===Node.TEXT_NODE && range.endOffset<range.endContainer.textContent.length) { range.endContainer.splitText(range.endOffset); }
    } catch (_) { return; }

    const textNodes = [], root = range.commonAncestorContainer;
    if (root.nodeType===Node.TEXT_NODE) textNodes.push(root);
    else { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); while (w.nextNode()) { if (range.intersectsNode(w.currentNode)) textNodes.push(w.currentNode); } }
    const filtered = textNodes.filter(n => n.textContent.trim().length>0);
    if (!filtered.length) { sel.removeAllRanges(); return; }

    const elements = [];
    filtered.forEach((node, i) => { const hl = document.createElement("pn-hl"); hl.setAttribute("id", id+"-"+i); hl.style.cssText = `background-color:${hexToRgba(color,0.45)};padding:2px 6px;border-radius:4px;`; node.parentNode.replaceChild(hl, node); hl.appendChild(node); elements.push(hl); });

    const markRect = range.getBoundingClientRect(); sel.removeAllRanges();
    const mdText = getSelectionMarkdown(range) || text;
    const md = { id, text, mdText, title: document.title.trim(), url: location.href, color, colorName, tags: [] };
    marks.push({ ...md, elements });
    toast(`已标记 · ${marks.length} 条`, color); saveToInbox(md); showTagPopup(id, markRect);
  }

  function recoverRange(range, snapshot) {
    const text = snapshot ? snapshot.text : (range ? range.toString() : ""); if (!text) return null;
    if (range && !range.collapsed) { try { if (range.startContainer && range.startContainer.isConnected && document.contains(range.startContainer) && isNodeVisible(range.startContainer) && range.toString().trim()===text) return range; } catch (_) {} }
    return searchTextInDOM(text, snapshot?snapshot.beforeCtx:"", snapshot?snapshot.afterCtx:"");
  }

  function isNodeVisible(node) { let el = node.nodeType===Node.TEXT_NODE ? node.parentNode : node; while (el && el.nodeType===Node.ELEMENT_NODE && el!==document.body) { const t = el.nodeName; if (t==='SCRIPT'||t==='STYLE'||t==='NOSCRIPT'||t==='PN-HL') return false; const cs = getComputedStyle(el); if (cs.display==='none'||cs.visibility==='hidden') return false; el = el.parentNode; } return true; }

  function searchTextInDOM(text, beforeCtx, afterCtx) {
    if (!text) return null;
    const allNodes = [];
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: n => { let p = n.parentNode; while (p && p!==document.body&&p!==document.documentElement) { const t = p.nodeName; if (t==='SCRIPT'||t==='STYLE'||t==='NOSCRIPT'||t==='PN-HL') return NodeFilter.FILTER_REJECT; if (p.nodeType===Node.ELEMENT_NODE) { const cs = getComputedStyle(p); if (cs.display==='none'||cs.visibility==='hidden') return NodeFilter.FILTER_REJECT; } p = p.parentNode; } return NodeFilter.FILTER_ACCEPT; }});
    while (tw.nextNode()) allNodes.push(tw.currentNode);

    const ctxBefore = (idx, len) => { let r="", rem=len; for (let i=idx-1; i>=0&&rem>0; i--) { const t=allNodes[i].textContent||""; const p=t.substring(Math.max(0,t.length-rem)); r=p+r; rem-=p.length; } return r; };
    const ctxAfter = (idx, len) => { let r="", rem=len; for (let i=idx+1; i<allNodes.length&&rem>0; i++) { const t=allNodes[i].textContent||""; const p=t.substring(0,rem); r+=p; rem-=p.length; } return r; };

    if (beforeCtx || afterCtx) { for (let i=0; i<allNodes.length; i++) { const nt = allNodes[i].textContent||""; let idx = 0; while ((idx = nt.indexOf(text, idx)) !== -1) { if (beforeCtx) { let b = nt.substring(Math.max(0,idx-beforeCtx.length),idx); if (b.length<beforeCtx.length) b = ctxBefore(i, beforeCtx.length-b.length)+b; if (b!==beforeCtx) { idx++; continue; } } if (afterCtx) { let a = nt.substring(idx+text.length, idx+text.length+afterCtx.length); if (a.length<afterCtx.length) a += ctxAfter(i, afterCtx.length-a.length); if (a!==afterCtx) { idx++; continue; } } try { const r = document.createRange(); r.setStart(allNodes[i], idx); r.setEnd(allNodes[i], idx+text.length); return r; } catch (_) {} idx++; } } }

    for (let i=0; i<allNodes.length; i++) { const idx = (allNodes[i].textContent||"").indexOf(text); if (idx!==-1) { try { const r = document.createRange(); r.setStart(allNodes[i], idx); r.setEnd(allNodes[i], idx+text.length); return r; } catch (_) {} } }
    return null;
  }

  function removeMark(id) { const idx = marks.findIndex(m => m.id===id); if (idx===-1) return; const e = marks[idx]; marks.splice(idx,1); (e.elements||[]).forEach(el => { if (el&&el.parentNode) { const p=el.parentNode; while (el.firstChild) p.insertBefore(el.firstChild,el); p.removeChild(el); p.normalize(); } }); }
  function clearAll() { const ps = new Set(); document.querySelectorAll("pn-hl").forEach(el => { const p=el.parentNode; if (!p) return; while (el.firstChild) p.insertBefore(el.firstChild,el); p.removeChild(el); ps.add(p); }); ps.forEach(p => p.normalize()); marks.length = 0; toast("已清除全部标记", "#E67E22"); }
  function getList() { return marks.map(m => ({ id: m.id, text: m.text, mdText: m.mdText||m.text, title: m.title, url: m.url, color: m.color, tags: m.tags||[] })); }

  // ===================== Markdown =====================
  function fragmentToMarkdown(node) { if (node.nodeType===Node.TEXT_NODE) return node.textContent; if (node.nodeType!==Node.ELEMENT_NODE) return ''; const tag=node.tagName.toLowerCase(); let c=''; for (const ch of node.childNodes) c+=fragmentToMarkdown(ch); switch(tag) { case 'br': return '\n'; case 'p':case 'div':case 'h1':case 'h2':case 'h3':case 'h4':case 'h5':case 'h6': return c+'\n\n'; case 'pre': return '```'+((node.className||'').match(/language-(\w+)/)||['',''])[1]+'\n'+node.textContent+'\n```\n\n'; case 'code': return (node.parentNode&&node.parentNode.tagName==='PRE')?c:'`'+c+'`'; case 'a': return '['+c+']('+(node.href||'')+')'; case 'img': return '!['+(node.alt||'')+']('+(node.src||'')+')'; case 'strong':case 'b': return '**'+c+'**'; case 'em':case 'i': return '*'+c+'*'; case 'del':case 's': return '~~'+c+'~~'; case 'li': return ((node.parentNode&&node.parentNode.tagName==='OL')?'1. ':'- ')+c+'\n'; case 'ul':case 'ol': return '\n'+c; default: return c; } }
  function getSelectionMarkdown(altRange) { let r=altRange||null; if (!r) { const s=getSelection(); if (s&&s.rangeCount) { try { r=s.getRangeAt(0); } catch (_) {} } } if (!r) return null; try { return fragmentToMarkdown(r.cloneContents()).trim(); } catch (_) { return null; } }
  function saveToInbox(md) { try { chrome.runtime.sendMessage({ action:"pastenow-save-to-inbox", item:md }, r => { if (r&&!r.success) { if (r.reason==="daily_limit") toast(`今日 Inbox 已达上限（${r.limit} 条）`, "#E74C3C"); else if (r.reason==="total_limit") toast(`Inbox 已满（上限 ${r.limit} 条），请清理后再标记`, "#E74C3C"); } }); } catch (_) {} }

  // ===================== 复制 =====================
  function copyNow() { let sel=getSelection(), text=sel?sel.toString().trim():"", range=null, snapshot=null; if (text&&sel.rangeCount>0) { try { range=sel.getRangeAt(0); } catch (_) {} } if ((!range||range.collapsed)&&pendingText) { text=pendingText; range=pendingRange; if (savedSelSnapshot&&savedSelSnapshot.text===text) snapshot=savedSelSnapshot; } if (text) { const rec=recoverRange(range,snapshot); range=rec||range; } if (!text) return; let tags=[], mdText=""; if (range) { for (const m of marks) { for (const el of m.elements) { if (el&&range.intersectsNode(el)) { tags=m.tags||[]; mdText=m.mdText||""; break; } } if (tags.length||mdText) break; } } if (!mdText) mdText=getSelectionMarkdown(range)||text; const ts=tags.length?' '+tags.map(t=>'#'+t).join(' '):''; writeClip(`${mdText}${ts}\n[${document.title.trim()}](${location.href})`); toast("已复制", "#27AE60"); }
  function copyAll() { if (!marks.length) { toast("暂无标记","#95a5a6"); return; } const f=marks[0], same=marks.every(m=>m.url===f.url&&m.title===f.title); let md; if (same) md=marks.map((m,i)=>`${i+1}. ${m.mdText||m.text}${(m.tags&&m.tags.length)?' '+m.tags.map(t=>'#'+t).join(' '):''}`).join("\n")+`\n\n[${f.title}](${f.url})`; else md=marks.map((m,i)=>`${i+1}. ${m.mdText||m.text}${(m.tags&&m.tags.length)?' '+m.tags.map(t=>'#'+t).join(' '):''}\n   [${m.title}](${m.url})`).join("\n\n"); writeClip(md); toast(`已复制 ${marks.length} 条`,"#27AE60"); }
  function writeClip(text) { if (navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(()=>fallbackCopy(text)); else fallbackCopy(text); }
  function fallbackCopy(text) { try { const ta=document.createElement("textarea"); ta.value=text; ta.style.cssText="position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;padding:0;border:none;outline:none;"; ta.readOnly=true; document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0,text.length); if (!document.execCommand("copy")) tryRangeCopy(text); document.body.removeChild(ta); } catch (_) { tryRangeCopy(text); } }
  function tryRangeCopy(text) { try { const ta=document.createElement("textarea"); ta.value=text; ta.style.cssText="position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;"; document.body.appendChild(ta); const r=document.createRange(); r.selectNodeContents(ta); const s=getSelection(); if (s) { s.removeAllRanges(); s.addRange(r); document.execCommand("copy"); s.removeAllRanges(); } document.body.removeChild(ta); } catch (_) {} }

  // ===================== Toast =====================
  function toast(msg, bg) { const old=document.getElementById("pn-toast"); if (old) old.remove(); const t=document.createElement("div"); t.id="pn-toast"; t.textContent=msg; t.style.background=bg||"#333"; document.body.appendChild(t); requestAnimationFrame(()=>t.style.opacity="1"); setTimeout(()=>{ t.style.opacity="0"; setTimeout(()=>t.remove(),300); },1600); }

  // ===================== 标签管理 =====================
  let savedTags=[]; function loadTags(cb) { chrome.storage.sync.get({ pnTags:[] }, d => { savedTags=d.pnTags; if (cb) cb(savedTags); }); } function saveTags(tags,cb) { savedTags=tags; chrome.storage.sync.set({ pnTags:tags }, cb||(()=>{})); }
  let tagPopup=null, selectedTags=[], currentMarkId=null;
  function showTagPopup(markId, anchorRect) { if (tagPopup) { tagPopup.remove(); tagPopup=null; } if (!anchorRect||anchorRect.width===0) return; loadTags(()=>{ selectedTags=[]; currentMarkId=markId; const popup=document.createElement("div"); popup.id="pn-tag-popup"; let lh=savedTags.length?savedTags.map(t=>`<span class="ptc" data-tag="${t}">#${t}</span>`).join(''):'<span style="font-size:11px;color:#555;width:100%;">暂无预设标签，输入新标签添加</span>'; popup.innerHTML=`<div class="ptt">🏷️ 选择标签（点击选中，可多选）</div><div class="ptl">${lh}</div><div class="ptir"><input class="pti" id="pn-ti" placeholder="输入新标签，回车添加" maxlength="20"><button class="ptab" id="pn-ta">+ 添加</button></div><button class="ptd" id="pn-td">✓ 完成</button>`; document.body.appendChild(popup); tagPopup=popup; popup.querySelectorAll(".ptc").forEach(ch=>ch.addEventListener("click",()=>{ const t=ch.dataset.tag,ix=selectedTags.indexOf(t); if (ix===-1) { selectedTags.push(t); ch.classList.add("on"); } else { selectedTags.splice(ix,1); ch.classList.remove("on"); } })); const inp=popup.querySelector("#pn-ti"); function add(){ let v=inp.value.trim().replace(/[#\s]/g,'').slice(0,15); if (!v) return; if (!savedTags.includes(v)) { savedTags.push(v); saveTags(savedTags); const l=popup.querySelector(".ptl"),em=l.querySelector('span:not(.ptc)'); if (em) em.remove(); const ch=document.createElement("span"); ch.className="ptc on"; ch.dataset.tag=v; ch.textContent='#'+v; ch.addEventListener("click",()=>{ const ix2=selectedTags.indexOf(v); if (ix2===-1) { selectedTags.push(v); ch.classList.add("on"); } else { selectedTags.splice(ix2,1); ch.classList.remove("on"); } }); l.appendChild(ch); } if (!selectedTags.includes(v)) { selectedTags.push(v); popup.querySelectorAll(".ptc").forEach(c2=>{ if (c2.dataset.tag===v) c2.classList.add("on"); }); } inp.value=""; inp.focus(); } popup.querySelector("#pn-ta").addEventListener("click",add); inp.addEventListener("keydown",e=>{ if (e.key==="Enter") { e.preventDefault(); add(); } }); popup.querySelector("#pn-td").addEventListener("click",()=>{ const mk=marks.find(m=>m.id===markId); if (mk) mk.tags=[...selectedTags]; popup.remove(); tagPopup=null; currentMarkId=null; if (selectedTags.length) toast('标签: '+selectedTags.map(t=>'#'+t).join(' '),"#F39C12"); }); popup.style.top="-999px"; popup.style.left="-999px"; requestAnimationFrame(()=>{ const r=anchorRect,ph=popup.offsetHeight,pw=popup.offsetWidth; let top=(innerHeight-r.bottom>=ph+8||innerHeight-r.bottom>=r.top)?r.bottom+8:r.top-ph-8; let left=r.left+r.width/2-pw/2; if (top<4) top=4; if (top+ph>innerHeight-4) top=innerHeight-ph-4; if (left<4) left=4; if (left+pw>innerWidth-4) left=innerWidth-pw-4; popup.style.top=top+"px"; popup.style.left=left+"px"; popup.classList.add("on"); }); }); }
  document.addEventListener("pointerdown",e=>{ if (tagPopup&&!tagPopup.contains(e.target)) { if (currentMarkId&&selectedTags.length) { const mk=marks.find(m=>m.id===currentMarkId); if (mk) mk.tags=[...selectedTags]; } tagPopup.remove(); tagPopup=null; currentMarkId=null; } });

  // ===================== 消息监听 =====================
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => { switch (msg.action) { case "pastenow-enable": enable(); sendResponse({ ok:true }); break; case "pastenow-mark": doMark(msg.color||"#F39C12", msg.colorName||"橙"); sendResponse({ ok:true }); break; case "pastenow-copy-all": copyAll(); sendResponse({ ok:true }); break; case "pastenow-clear-all": clearAll(); sendResponse({ ok:true }); break; case "pastenow-copy-single": writeClip(msg.markdown); toast("已复制 1 条","#27AE60"); sendResponse({ ok:true }); break; case "pastenow-get-list": sendResponse({ highlights: getList() }); break; case "pastenow-remove": removeMark(msg.id); sendResponse({ ok:true }); break; } return true; });
})();
