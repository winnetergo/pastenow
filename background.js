// 备用入口：右键菜单（主入口是浮动工具栏）
const DEFAULT_COLOR = "#F39C12";

// ===================== Inbox 工具 =====================

function todayStr() {
  const d = new Date();
  return d.getFullYear() + "-" +
         String(d.getMonth() + 1).padStart(2, "0") + "-" +
         String(d.getDate()).padStart(2, "0");
}

/** 检查并执行每日自动清空 */
function checkInboxAutoClear() {
  chrome.storage.sync.get({ inboxSettings: { autoClearDaily: true, maxDailyItems: 50, maxEnabled: true } }, data => {
    const settings = data.inboxSettings;
    if (!settings.autoClearDaily) return;

    const today = todayStr();
    chrome.storage.local.get({ inboxLastDate: null }, data2 => {
      const lastDate = data2.inboxLastDate;
      if (lastDate !== today) {
        // 新的一天 → 清空旧条目
        chrome.storage.local.set({ inboxItems: [], inboxLastDate: today }, () => {
          console.log("[PasteNow] Inbox 已自动清空（新的一天）");
        });
      }
    });
  });
}

/** 添加一条记录到 Inbox（含上限检查） */
function addToInbox(item, callback) {
  chrome.storage.sync.get({ inboxSettings: { autoClearDaily: true, maxDailyItems: 50, maxEnabled: true } }, data => {
    const settings = data.inboxSettings;
    const today = todayStr();

    chrome.storage.local.get({ inboxItems: [] }, data2 => {
      let items = data2.inboxItems;

      if (!settings.autoClearDaily) {
        // 不自动清空 → 总上限 1000 条
        if (items.length >= 1000) {
          if (callback) callback({ success: false, reason: "total_limit", limit: 1000 });
          return;
        }
      } else if (settings.maxEnabled) {
        // 自动清空 + 每日上限开启 → 检查今日条数
        const todayItems = items.filter(i => i.date === today);
        if (todayItems.length >= settings.maxDailyItems) {
          if (callback) callback({ success: false, reason: "daily_limit", limit: settings.maxDailyItems });
          return;
        }
      }

      // 构造 Inbox 条目
      const inboxItem = {
        id: item.id || "inbox-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6),
        text: item.text || "",
        mdText: item.mdText || item.text || "",
        title: item.title || "",
        url: item.url || "",
        color: item.color || "#F39C12",
        colorName: item.colorName || "橙",
        tags: Array.isArray(item.tags) ? item.tags : [],
        timestamp: Date.now(),
        date: today
      };

      // 去重：同一页面同一段文字不重复添加
      const isDuplicate = items.some(existing =>
        existing.text === inboxItem.text &&
        existing.url === inboxItem.url &&
        existing.date === today
      );
      if (isDuplicate) {
        if (callback) callback({ success: false, reason: "duplicate" });
        return;
      }

      items.unshift(inboxItem);  // 最新的在前面
      chrome.storage.local.set({ inboxItems: items }, () => {
        if (callback) callback({ success: true, count: items.length });
      });
    });
  });
}

// ===================== 初始化 =====================

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: "pastenow-mark",
      title: "用 PasteNow 标记",
      contexts: ["selection"]
    });
    chrome.contextMenus.create({
      id: "pastenow-copy-all",
      title: "PasteNow: 复制全部标记",
      contexts: ["page", "selection"]
    });
  });
  // 初始化 Inbox 自动清空
  checkInboxAutoClear();
});

// 每次浏览器启动 / service worker 唤醒时检查
chrome.runtime.onStartup?.addListener(checkInboxAutoClear);

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (!tab || !tab.id) return;
  chrome.storage.sync.get({ highlightColor: DEFAULT_COLOR }, items => {
    const color = items.highlightColor;
    const action = info.menuItemId === "pastenow-mark" ? "pastenow-mark" : "pastenow-copy-all";
    chrome.tabs.sendMessage(tab.id, { action, color });
  });
});

// ===================== Inbox 消息处理 =====================
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "pastenow-save-to-inbox") {
    addToInbox(msg.item, result => {
      sendResponse(result);
    });
    return true;  // 异步响应
  }

  if (msg.action === "pastenow-get-inbox-count") {
    chrome.storage.local.get({ inboxItems: [] }, data => {
      const today = todayStr();
      const todayItems = data.inboxItems.filter(i => i.date === today);
      sendResponse({ total: data.inboxItems.length, today: todayItems.length });
    });
    return true;
  }

  if (msg.action === "pastenow-check-inbox-limit") {
    chrome.storage.sync.get({ inboxSettings: { autoClearDaily: true, maxDailyItems: 50, maxEnabled: true } }, data => {
      sendResponse(data.inboxSettings);
    });
    return true;
  }
});
