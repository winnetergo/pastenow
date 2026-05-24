const copyBtn    = document.getElementById("copyBtn");
const clearBtn   = document.getElementById("clearBtn");
const emptyTip   = document.getElementById("emptyTip");
const listCon    = document.getElementById("listCon");
const countL     = document.getElementById("countL");
const domainLbl  = document.getElementById("domainLabel");
const domainBdg  = document.getElementById("domainBadge");
const wlActions  = document.getElementById("wlActions");
const wlRemove   = document.getElementById("wlRemove");
const sessionBtn = document.getElementById("sessionBtn");
const whitelistBtn = document.getElementById("whitelistBtn");
const removeBtn  = document.getElementById("removeBtn");

// Inbox
const inboxLink  = document.getElementById("inboxLink");
const inboxBadge = document.getElementById("inboxBadge");

// 标签 DOM
const tagSection = document.getElementById("tagSection");
const tagList    = document.getElementById("tagList");
const tagCount   = document.getElementById("tagCount");
const tagInput   = document.getElementById("tagInput");
const tagAddBtn  = document.getElementById("tagAddBtn");

let currentDomain = "";

// ====== 标签页工具 ======
function sid(cb) {
  chrome.tabs.query({ active: true, currentWindow: true }, t => cb(t[0]?.id, t[0]));
}
function send(msg, cb) {
  sid((id) => { if (id) chrome.tabs.sendMessage(id, msg, cb || (()=>{})); });
}

// ====== 白名单管理 ======
function getDomain(url) {
  try { return new URL(url).hostname; } catch (_) { return ""; }
}

function updateWhitelistUI() {
  sid((_id, tab) => {
    if (!tab || !tab.url) { domainLbl.textContent = "无法获取页面信息"; return; }
    currentDomain = getDomain(tab.url);
    domainLbl.textContent = currentDomain;

    chrome.storage.sync.get({ whitelist: [] }, data => {
      const wl = data.whitelist;
      const inWhitelist = wl.includes(currentDomain);

      if (inWhitelist) {
        domainBdg.textContent = "✅ 已白名单";
        domainBdg.className = "wl-badge on";
        wlActions.style.display = "none";
        wlRemove.style.display = "";
      } else {
        domainBdg.textContent = "未启用";
        domainBdg.className = "wl-badge";
        wlActions.style.display = "";
        wlRemove.style.display = "none";
      }
    });
  });
}

sessionBtn.addEventListener("click", () => {
  // 仅当前使用 → 通知 content script 激活，加入 session 存储
  chrome.storage.session.get({ pastenowSession: [] }, data => {
    const list = data.pastenowSession;
    if (!list.includes(currentDomain)) {
      list.push(currentDomain);
      chrome.storage.session.set({ pastenowSession: list }, () => {
        send({ action: "pastenow-enable" });
        domainBdg.textContent = "✅ 已启用（本次）";
        domainBdg.className = "wl-badge on";
        wlActions.style.display = "none";
      });
    } else {
      send({ action: "pastenow-enable" });
    }
  });
});

whitelistBtn.addEventListener("click", () => {
  // 允许一直使用 → 加入白名单
  chrome.storage.sync.get({ whitelist: [] }, data => {
    const list = data.whitelist;
    if (!list.includes(currentDomain)) {
      list.push(currentDomain);
      chrome.storage.sync.set({ whitelist: list }, () => {
        send({ action: "pastenow-enable" });
        domainBdg.textContent = "✅ 已白名单";
        domainBdg.className = "wl-badge on";
        wlActions.style.display = "none";
        wlRemove.style.display = "";
      });
    }
  });
});

removeBtn.addEventListener("click", () => {
  chrome.storage.sync.get({ whitelist: [] }, data => {
    const list = data.whitelist.filter(d => d !== currentDomain);
    chrome.storage.sync.set({ whitelist: list }, () => {
      updateWhitelistUI();
    });
  });
});

// ====== Inbox 入口 ======
const EXTENSION_URL = chrome.runtime.getURL("inbox.html");

inboxLink.addEventListener("click", e => {
  e.preventDefault();
  chrome.tabs.create({ url: EXTENSION_URL });
});

function updateInboxBadge() {
  chrome.runtime.sendMessage({ action: "pastenow-get-inbox-count" }, resp => {
    if (resp) {
      inboxBadge.textContent = resp.today || 0;
    }
  });
}

// ====== 标签管理 ======
let allTags = [];

function loadTagsUI() {
  chrome.storage.sync.get({ pnTags: [] }, data => {
    allTags = data.pnTags;
    renderTagsUI();
  });
}

function renderTagsUI() {
  tagList.innerHTML = "";
  tagCount.textContent = `${allTags.length} 个`;

  if (allTags.length === 0) {
    const empty = document.createElement("div");
    empty.className = "tags-empty";
    empty.textContent = "暂无预设标签，在上方添加";
    tagList.appendChild(empty);
    return;
  }

  allTags.forEach(t => {
    const chip = document.createElement("span");
    chip.className = "tag-chip";
    chip.textContent = `#${t}`;

    const del = document.createElement("button");
    del.className = "tag-del";
    del.textContent = "✕";
    del.title = "删除标签";
    del.addEventListener("click", e => {
      e.stopPropagation();
      allTags = allTags.filter(x => x !== t);
      chrome.storage.sync.set({ pnTags: allTags }, renderTagsUI);
    });

    chip.appendChild(del);
    tagList.appendChild(chip);
  });
}

function addTagUI(val) {
  val = val.replace(/[#\s]/g, '').slice(0, 15);
  if (!val) return;
  if (allTags.includes(val)) return;
  allTags.push(val);
  chrome.storage.sync.set({ pnTags: allTags }, renderTagsUI);
}

tagAddBtn.addEventListener("click", () => {
  addTagUI(tagInput.value);
  tagInput.value = "";
  tagInput.focus();
});

tagInput.addEventListener("keydown", e => {
  if (e.key === "Enter") {
    e.preventDefault();
    addTagUI(tagInput.value);
    tagInput.value = "";
  }
});

// ====== 标记列表 ======
function refresh() {
  send({ action: "pastenow-get-list" }, resp => {
    const list = (resp && resp.highlights) || [];
    const has = list.length > 0;
    emptyTip.style.display = has ? "none" : "";
    copyBtn.disabled = !has;
    clearBtn.disabled = !has;
    countL.textContent = has ? `${list.length} 条` : "";

    listCon.innerHTML = "";
    if (!has) return;

    list.forEach(item => {
      const d = document.createElement("div");
      d.className = "item";
      d.style.borderLeftColor = item.color || "#ccc";

      const t = document.createElement("div");
      t.className = "t";
      t.textContent = item.text.length > 45 ? item.text.slice(0, 45) + "…" : item.text;

      // 显示标签
      const tags = item.tags || [];
      if (tags.length > 0) {
        const tagRow = document.createElement("span");
        tagRow.style.cssText = "display:block;font-size:10px;color:#F39C12;margin-top:2px;";
        tagRow.textContent = tags.map(t => '#' + t).join(' ');
        t.appendChild(tagRow);
      }

      const s = document.createElement("span");
      s.className = "s";
      s.textContent = item.title;
      t.appendChild(s);

      const a = document.createElement("div");
      a.className = "a";

      // 单条复制时带上标签
      const tagStr = tags.length > 0 ? ' ' + tags.map(t => '#' + t).join(' ') : '';

      const c1 = document.createElement("button");
      c1.className = "c1";
      c1.textContent = "📋";
      c1.title = "复制单条";
      c1.addEventListener("click", () => {
        const copyText = item.mdText || item.text;
        send({ action: "pastenow-copy-single", markdown: `${copyText}${tagStr}\n[${item.title}](${item.url})` });
      });

      const d2 = document.createElement("button");
      d2.className = "d";
      d2.textContent = "✕";
      d2.title = "删除";
      d2.addEventListener("click", () => send({ action: "pastenow-remove", id: item.id }, refresh));

      a.appendChild(c1);
      a.appendChild(d2);
      d.appendChild(t);
      d.appendChild(a);
      listCon.appendChild(d);
    });
  });
}

copyBtn.addEventListener("click", () => send({ action: "pastenow-copy-all" }));
clearBtn.addEventListener("click", () => send({ action: "pastenow-clear-all" }, refresh));

updateWhitelistUI();
loadTagsUI();
refresh();
updateInboxBadge();
setInterval(refresh, 1500);
setInterval(updateInboxBadge, 5000);
