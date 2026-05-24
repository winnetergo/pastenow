(() => {
  "use strict";

  // ====== DOM Refs ======
  const container    = document.getElementById("inboxContainer");
  const emptyState   = document.getElementById("emptyState");
  const countBadge   = document.getElementById("countBadge");
  const maxHint      = document.getElementById("maxHint");
  const searchInput  = document.getElementById("searchInput");
  const dateFilter   = document.getElementById("dateFilter");
  const tagFilters   = document.getElementById("tagFilters");
  const clearFilterBtn = document.getElementById("clearFilterBtn");
  const autoClearChk = document.getElementById("autoClearCheck");
  const maxLimitChk  = document.getElementById("maxLimitCheck");
  const maxLimitInp  = document.getElementById("maxLimitInput");
  const exportBtn    = document.getElementById("exportBtn");
  const clearBtn     = document.getElementById("clearInboxBtn");
  const refreshBtn   = document.getElementById("refreshBtn");
  const backBtn      = document.getElementById("backBtn");

  let allItems = [];            // 全部 inbox 条目
  let filteredItems = [];       // 全部过滤后的条目
  let settings = { autoClearDaily: true, maxDailyItems: 50, maxEnabled: true };
  let activeTag = "";           // 当前选中的标签

  // ====== Toast ======
  function toast(msg, bg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.style.background = bg || "#333";
    el.style.opacity = "1";
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.style.opacity = "0"; }, 1800);
  }

  // ====== 获取今日日期字符串 ======
  function todayStr() {
    const d = new Date();
    return d.getFullYear() + "-" +
           String(d.getMonth() + 1).padStart(2, "0") + "-" +
           String(d.getDate()).padStart(2, "0");
  }

  // ====== 收集所有可用标签 ======
  function collectTags() {
    const set = new Set();
    allItems.forEach(item => (item.tags || []).forEach(t => set.add(t)));
    return [...set].sort();
  }

  // ====== 渲染标签筛选器 ======
  function renderTagFilters() {
    const tags = collectTags();
    tagFilters.innerHTML = `<span class="ftag ftag-all ${activeTag === "" ? "on" : ""}" data-tag="">全部</span>`;
    tags.forEach(t => {
      const el = document.createElement("span");
      el.className = `ftag ${activeTag === t ? "on" : ""}`;
      el.dataset.tag = t;
      el.textContent = "#" + t;
      el.addEventListener("click", () => {
        activeTag = activeTag === t ? "" : t;
        render();
      });
      tagFilters.appendChild(el);
    });
    // 更新清除筛选按钮
    clearFilterBtn.classList.toggle("show", activeTag !== "" || dateFilter.value !== "all");
  }

  // ====== 判断日期是否在范围内 ======
  function isDateInRange(itemDate, range) {
    if (range === "all") return true;
    const now = new Date();
    const d = new Date(itemDate);
    if (range === "today") {
      return d.toDateString() === now.toDateString();
    }
    const diffDays = Math.floor((now - d) / (1000 * 60 * 60 * 24));
    if (range === "7days") return diffDays <= 7;
    if (range === "30days") return diffDays <= 30;
    return true;
  }

  // ====== 加载设置 ======
  function loadSettings(cb) {
    chrome.storage.sync.get({
      inboxSettings: { autoClearDaily: true, maxDailyItems: 50, maxEnabled: true }
    }, data => {
      settings = data.inboxSettings;
      autoClearChk.checked = settings.autoClearDaily;
      maxLimitChk.checked = settings.maxEnabled;
      maxLimitInp.value = settings.maxDailyItems || 50;
      updateSettingsUI();
      if (cb) cb();
    });
  }

  // ====== 根据 autoClear 状态更新设置 UI ======
  function updateSettingsUI() {
    const dailyMode = autoClearChk.checked;
    maxLimitChk.disabled = !dailyMode;
    maxLimitInp.disabled = !dailyMode || !maxLimitChk.checked;
    if (!dailyMode) {
      maxLimitChk.checked = false;
    }
  }

  // ====== 保存设置 ======
  function saveSettings() {
    const dailyMode = autoClearChk.checked;
    settings.autoClearDaily = dailyMode;
    settings.maxEnabled = dailyMode ? maxLimitChk.checked : false;
    settings.maxDailyItems = dailyMode ? (parseInt(maxLimitInp.value) || 50) : 50;
    updateSettingsUI();
    chrome.storage.sync.set({ inboxSettings: settings }, () => {
      toast("设置已保存", "#27AE60");
      loadItems(render);
    });
  }

  // ====== 设置事件 ======
  autoClearChk.addEventListener("change", saveSettings);
  maxLimitChk.addEventListener("change", () => {
    maxLimitInp.disabled = !maxLimitChk.checked;
    saveSettings();
  });
  maxLimitInp.addEventListener("change", saveSettings);

  // ====== 渲染 ======
  function render() {
    const q = searchInput.value.trim().toLowerCase();
    const dateRange = dateFilter.value;

    // 依次应用：搜索 → 日期 → 标签
    let filtered = [...allItems];

    // 1. 搜索过滤
    if (q) {
      filtered = filtered.filter(item =>
        item.text.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q) ||
        (item.tags || []).some(t => t.toLowerCase().includes(q))
      );
    }

    // 2. 日期过滤
    if (dateRange !== "all") {
      filtered = filtered.filter(item => isDateInRange(item.date, dateRange));
    }

    // 3. 标签过滤
    if (activeTag) {
      filtered = filtered.filter(item => (item.tags || []).includes(activeTag));
    }

    filteredItems = filtered;

    // 统计
    const totalCount = allItems.length;
    document.getElementById("totalCount").textContent = totalCount;

    if (settings.autoClearDaily) {
      const today = todayStr();
      const todayItems = allItems.filter(item => item.date === today);
      if (settings.maxEnabled) {
        maxHint.textContent = `/ ${settings.maxDailyItems} 条/天`;
      } else {
        maxHint.textContent = "";
      }
    } else {
      maxHint.textContent = `/ ${Math.max(0, 1000 - totalCount)} 剩余 · 上限 1000 条`;
    }
    countBadge.textContent = `${totalCount} 条`;

    // 渲染标签筛选器
    renderTagFilters();

    if (filteredItems.length === 0) {
      emptyState.style.display = "";
      container.querySelectorAll(".card, .card-date-divider, .load-more").forEach(el => el.remove());
      return;
    }
    emptyState.style.display = "none";

    // 按日期分组（降序）
    const groups = {};
    filteredItems.forEach(item => {
      const d = item.date || todayStr();
      if (!groups[d]) groups[d] = [];
      groups[d].push(item);
    });
    const sortedDates = Object.keys(groups).sort((a, b) => b.localeCompare(a));

    // 清除旧卡片
    container.querySelectorAll(".card, .card-date-divider, .load-more").forEach(el => el.remove());

    const today = todayStr();

    // 重建
    sortedDates.forEach(date => {
      const divider = document.createElement("div");
      divider.className = "card-date-divider";
      const d = new Date(date);
      const label = date === today ? "今天" :
                    d.toLocaleDateString("zh-CN", { month: "long", day: "numeric", weekday: "short" });
      divider.textContent = `📅 ${label}（${groups[date].length} 条）`;
      container.appendChild(divider);

      groups[date].forEach(item => {
        const card = document.createElement("div");
        card.className = "card";
        card.style.borderLeftColor = item.color || "#ddd";

        // 文字（防御：确保有内容）
        const displayText = item.text || item.mdText || "(空内容)";
        const header = document.createElement("div");
        header.className = "card-header";

        const textEl = document.createElement("div");
        textEl.className = "card-text";
        textEl.textContent = displayText;

        header.appendChild(textEl);
        card.appendChild(header);

        // 标签
        const tags = item.tags || [];
        if (tags.length > 0) {
          const tagEl = document.createElement("div");
          tagEl.className = "card-tags";
          tags.forEach(t => {
            const s = document.createElement("span");
            s.className = "tag";
            s.textContent = "#" + t;
            tagEl.appendChild(s);
          });
          card.appendChild(tagEl);
        }

        // 元信息
        const meta = document.createElement("div");
        meta.className = "card-meta";
        meta.innerHTML = `
          <span class="source">📄 <a href="${item.url}" target="_blank" title="${item.title}">${item.title}</a></span>
          <span class="time">🕐 ${formatTime(item.timestamp || item.date)}</span>
        `;
        card.appendChild(meta);

        // 操作按钮
        const actions = document.createElement("div");
        actions.className = "card-actions";
        actions.innerHTML = `
          <button class="copy-btn" title="复制">📋</button>
          <button class="del-btn" title="删除">✕</button>
        `;

        actions.querySelector(".copy-btn").addEventListener("click", e => {
          e.stopPropagation();
          const tagStr = tags.length > 0 ? ' ' + tags.map(t => '#' + t).join(' ') : '';
          const md = `${item.text}${tagStr}\n[${item.title}](${item.url})`;
          copyToClipboard(md);
          toast("已复制", "#27AE60");
        });

        actions.querySelector(".del-btn").addEventListener("click", e => {
          e.stopPropagation();
          deleteItem(item.id);
        });

        card.appendChild(actions);
        container.appendChild(card);
      });
    });
  }

  // ====== 格式化时间 ======
  function formatTime(ts) {
    if (!ts) return "";
    const d = new Date(ts);
    const now = new Date();
    const isToday = d.toDateString() === now.toDateString();
    const time = d.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
    if (isToday) return time;
    return `${d.getMonth() + 1}/${d.getDate()} ${time}`;
  }

  // ====== 复制到剪贴板 ======
  function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.cssText = "position:fixed;left:-9999px;";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
  }

  // ====== 删除单条 ======
  function deleteItem(id) {
    chrome.storage.local.get({ inboxItems: [] }, data => {
      const items = data.inboxItems.filter(item => item.id !== id);
      chrome.storage.local.set({ inboxItems: items }, () => {
        allItems = items;
        render();
        toast("已删除 1 条", "#E74C3C");
      });
    });
  }

  // ====== 清空 Inbox ======
  function clearInbox() {
    if (allItems.length === 0) { toast("Inbox 已是空", "#999"); return; }
    if (!confirm("确定要清空 Inbox 中的所有标记吗？")) return;
    chrome.storage.local.set({ inboxItems: [] }, () => {
      allItems = [];
      render();
      toast("已清空 Inbox", "#E74C3C");
    });
  }

  // ====== 导出全部 ======
  function exportAll() {
    if (allItems.length === 0) { toast("暂无内容可导出", "#999"); return; }
    // 按日期分组生成 Markdown
    const groups = {};
    allItems.forEach(item => {
      const d = item.date || "未知日期";
      if (!groups[d]) groups[d] = [];
      groups[d].push(item);
    });
    const dates = Object.keys(groups).sort((a, b) => b.localeCompare(a));

    let md = "# PasteNow Inbox 导出\n\n";
    dates.forEach(date => {
      md += `## ${date}\n\n`;
      groups[date].forEach((item, i) => {
        const tagStr = (item.tags || []).length > 0
          ? ' ' + item.tags.map(t => '#' + t).join(' ')
          : '';
        md += `${i + 1}. ${item.text}${tagStr}\n   [${item.title}](${item.url})\n\n`;
      });
    });

    copyToClipboard(md);
    toast(`已导出 ${allItems.length} 条到剪贴板`, "#27AE60");
  }

  // ====== 搜索 ======
  let searchTimer = null;
  searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(render, 200);
  });

  // ====== 加载 Inbox 条目 ======
  function loadItems(cb) {
    chrome.storage.local.get({ inboxItems: [] }, data => {
      // 防御：确保每条都有 text 字段
      allItems = (data.inboxItems || []).map(item => ({
        ...item,
        text: item.text || item.mdText || "",
        tags: Array.isArray(item.tags) ? item.tags : []
      }));
      if (cb) cb();
    });
  }

  // ====== 筛选事件 ======
  dateFilter.addEventListener("change", render);
  clearFilterBtn.addEventListener("click", () => {
    dateFilter.value = "all";
    activeTag = "";
    render();
  });

  // ====== 按钮事件 ======
  clearBtn.addEventListener("click", clearInbox);
  exportBtn.addEventListener("click", exportAll);
  refreshBtn.addEventListener("click", () => {
    loadItems(render);
    toast("已刷新", "#3498DB");
  });

  // ====== 返回按钮 ======
  backBtn.addEventListener("click", e => {
    e.preventDefault();
    if (history.length > 1) {
      history.back();
    } else {
      // 回退到 popup 或者关闭
      window.close();
    }
  });

  // ====== 初始化 ======
  loadSettings(() => {
    loadItems(render);
  });

  // 监听 storage 变化（来自 content.js 的添加）
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.inboxItems) {
      allItems = changes.inboxItems.newValue || [];
      render();
    }
  });

})();
