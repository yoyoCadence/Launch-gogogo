(function attachLaunchGoGoGoCore(global) {
  const BALANCE_DEDUCTING_PAYMENT_METHODS = ["prepaidBalance", "unpaid"];
  const BACKUP_SCHEMA_VERSION = 1;

  function todayString(date = new Date()) {
    return date.toISOString().slice(0, 10);
  }

  function money(value) {
    return `$${Number(value || 0).toLocaleString("zh-TW")}`;
  }

  function signedMoney(value) {
    return `${value >= 0 ? "" : "-"}$${Math.abs(value || 0).toLocaleString("zh-TW")}`;
  }

  function parseMoney(value) {
    return Math.round(Number(value || 0));
  }

  // The week (Monday to Sunday) or calendar month that contains a YYYY-MM-DD date, as date strings.
  function periodRange(period, date) {
    const [y, m, d] = String(date).split("-").map(Number);
    const at = new Date(Date.UTC(y, m - 1, d));
    if (Number.isNaN(at.getTime())) throw new Error("日期格式不正確。");
    const iso = (t) => t.toISOString().slice(0, 10);
    if (period === "month") {
      return { start: iso(new Date(Date.UTC(y, m - 1, 1))), end: iso(new Date(Date.UTC(y, m, 0))) };
    }
    const offset = (at.getUTCDay() + 6) % 7; // Monday = 0
    const start = new Date(at.getTime() - offset * 86400000);
    return { start: iso(start), end: iso(new Date(start.getTime() + 6 * 86400000)) };
  }

  // Spending in one week or month: meal totals, top stores, money in, and who owes money now.
  function periodReport({ coworkers = [], stores = [], transactions = [] }, { period = "week", date } = {}) {
    const { start, end } = periodRange(period, date || todayString());
    const inPeriod = transactions.filter((entry) => entry.date >= start && entry.date <= end);
    const meals = inPeriod.filter((entry) => entry.type === "mealOrder");
    const sum = (items) => items.reduce((total, entry) => total + Number(entry.amount || 0), 0);
    const byStore = new Map();
    for (const meal of meals) {
      const row = byStore.get(meal.storeId) || { storeId: meal.storeId, count: 0, total: 0 };
      row.count += 1;
      row.total += Number(meal.amount || 0);
      byStore.set(meal.storeId, row);
    }
    const storeName = (id) => stores.find((store) => store.id === id)?.name || "已刪店家";
    const topStores = Array.from(byStore.values())
      .map((row) => ({ ...row, name: storeName(row.storeId) }))
      .sort((a, b) => b.count - a.count || b.total - a.total || a.name.localeCompare(b.name, "zh-Hant"))
      .slice(0, 3);
    const debts = coworkers
      .filter((coworker) => Number(coworker.balance || 0) < 0)
      .map((coworker) => ({ id: coworker.id, name: coworker.name, owes: -Number(coworker.balance || 0) }))
      .sort((a, b) => b.owes - a.owes || String(a.name).localeCompare(String(b.name), "zh-Hant"));
    return {
      period, start, end,
      mealCount: meals.length,
      mealTotal: sum(meals),
      lunchTotal: sum(meals.filter((meal) => meal.mealType === "lunch")),
      dinnerTotal: sum(meals.filter((meal) => meal.mealType === "dinner")),
      unpaidMealCount: meals.filter((meal) => meal.paymentMethod === "unpaid").length,
      topupTotal: sum(inPeriod.filter((entry) => entry.type === "topup")),
      paymentTotal: sum(inPeriod.filter((entry) => entry.type === "payment")),
      topStores,
      debts,
      debtTotal: debts.reduce((total, row) => total + row.owes, 0)
    };
  }

  // A manual balance adjustment: a whole, non-zero amount that may be negative.
  function parseAdjustmentAmount(value) {
    const text = String(value ?? "").trim();
    if (!/^[-+]?\d+$/.test(text)) throw new Error("調整金額請填整數，可以是負數。");
    const amount = Number(text);
    if (!Number.isSafeInteger(amount) || amount === 0) throw new Error("調整金額不能是 0。");
    return amount;
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#039;"
    }[char]));
  }

  function defaultMealType(date = new Date()) {
    return date.getHours() < 14 ? "lunch" : "dinner";
  }

  function googleSearchUrl(name) {
    return `https://www.google.com/search?q=${encodeURIComponent(name.trim())}`;
  }

  function storeStats(store, mealType) {
    return mealType === "lunch"
      ? { count: store.lunchUsedCount || 0, last: store.lunchLastUsedDate || "" }
      : { count: store.dinnerUsedCount || 0, last: store.dinnerLastUsedDate || "" };
  }

  function calculateDerivedData({ coworkers = [], stores = [], transactions = [] }) {
    const coworkerMap = new Map(coworkers.map((coworker) => [coworker.id, { ...coworker, balance: 0 }]));
    const storeMap = new Map(stores.map((store) => [store.id, {
      ...store,
      lunchUsedCount: 0,
      dinnerUsedCount: 0,
      lunchLastUsedDate: "",
      dinnerLastUsedDate: ""
    }]));

    const chronological = [...transactions].sort((a, b) => `${a.date}${a.createdAt}`.localeCompare(`${b.date}${b.createdAt}`));
    chronological.forEach((entry) => {
      const coworker = coworkerMap.get(entry.coworkerId);
      if (coworker) {
        if (entry.type === "topup") coworker.balance += entry.amount;
        if (entry.type === "payment") coworker.balance += entry.amount;
        if (entry.type === "adjustment") coworker.balance += entry.amount;
        if (entry.type === "mealOrder" && BALANCE_DEDUCTING_PAYMENT_METHODS.includes(entry.paymentMethod)) {
          coworker.balance -= entry.amount;
        }
      }

      if (entry.type === "mealOrder" && entry.storeId && ["lunch", "dinner"].includes(entry.mealType)) {
        const store = storeMap.get(entry.storeId);
        if (!store) return;
        const flag = entry.mealType === "lunch" ? "availableForLunch" : "availableForDinner";
        const countKey = entry.mealType === "lunch" ? "lunchUsedCount" : "dinnerUsedCount";
        const dateKey = entry.mealType === "lunch" ? "lunchLastUsedDate" : "dinnerLastUsedDate";
        store[flag] = true;
        store[countKey] += 1;
        if (!store[dateKey] || entry.date > store[dateKey]) store[dateKey] = entry.date;
      }
    });

    return {
      coworkers: Array.from(coworkerMap.values()),
      stores: Array.from(storeMap.values())
    };
  }

  function sortStores(stores = [], mealType, sortValue) {
    const availableKey = mealType === "lunch" ? "availableForLunch" : "availableForDinner";
    return stores.filter((store) => store[availableKey]).sort((a, b) => {
      const aStats = storeStats(a, mealType);
      const bStats = storeStats(b, mealType);
      if (sortValue === "rating") return (b.rating || 0) - (a.rating || 0) || a.name.localeCompare(b.name, "zh-Hant");
      if (sortValue === "recent") return (bStats.last || "").localeCompare(aStats.last || "");
      if (sortValue === "oldest") return (aStats.last || "0000-00-00").localeCompare(bStats.last || "0000-00-00");
      if (sortValue === "count") return bStats.count - aStats.count;
      return 0;
    });
  }

  function createBackupPayload({ coworkers = [], stores = [], transactions = [] }, exportedAt = new Date().toISOString()) {
    return {
      app: "Launch-GoGoGo",
      schemaVersion: BACKUP_SCHEMA_VERSION,
      exportedAt,
      data: {
        coworkers,
        stores,
        transactions
      }
    };
  }

  function validateBackupPayload(payload) {
    const errors = [];
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return { ok: false, errors: ["備份檔必須是 JSON object。"] };
    }
    if (payload.app !== "Launch-GoGoGo") errors.push("備份檔 app 名稱不符合。");
    if (payload.schemaVersion !== BACKUP_SCHEMA_VERSION) errors.push("備份檔版本不支援。");
    if (!payload.data || typeof payload.data !== "object" || Array.isArray(payload.data)) {
      errors.push("備份檔缺少 data 區塊。");
      return { ok: false, errors };
    }

    const { coworkers, stores, transactions } = payload.data;
    validateArray("coworkers", coworkers, validateCoworker, errors);
    validateArray("stores", stores, validateStore, errors);
    validateArray("transactions", transactions, validateTransaction, errors);

    return { ok: errors.length === 0, errors };
  }

  function validateArray(name, value, validator, errors) {
    if (!Array.isArray(value)) {
      errors.push(`${name} 必須是陣列。`);
      return;
    }
    value.forEach((item, index) => {
      const itemErrors = validator(item);
      itemErrors.forEach((error) => errors.push(`${name}[${index}] ${error}`));
    });
  }

  function validateCoworker(item) {
    const errors = validateBaseRecord(item);
    if (!isNonEmptyString(item?.name)) errors.push("name 必須是非空字串。");
    if (!Number.isInteger(item?.balance)) errors.push("balance 必須是整數。");
    if (item?.group !== undefined && typeof item.group !== "string") errors.push("group 必須是字串。");
    if (item?.playerCharacter !== undefined && typeof item.playerCharacter !== "string") errors.push("playerCharacter 必須是字串。");
    if (item?.playerGender !== undefined && typeof item.playerGender !== "string") errors.push("playerGender 必須是字串。");
    if (item?.avatarDataUrl !== undefined && typeof item.avatarDataUrl !== "string") errors.push("avatarDataUrl 必須是字串。");
    if (item?.avatarDataUrl && !item.avatarDataUrl.startsWith("data:image/")) errors.push("avatarDataUrl 必須是圖片 data URL。");
    return errors;
  }

  function validateStore(item) {
    const errors = validateBaseRecord(item);
    if (!isNonEmptyString(item?.name)) errors.push("name 必須是非空字串。");
    if (!Number.isInteger(item?.rating) || item.rating < 1 || item.rating > 5) errors.push("rating 必須是 1 到 5 的整數。");
    if (item?.restaurantType !== undefined && typeof item.restaurantType !== "string") errors.push("restaurantType 必須是字串。");
    ["availableForLunch", "availableForDinner"].forEach((key) => {
      if (typeof item?.[key] !== "boolean") errors.push(`${key} 必須是 boolean。`);
    });
    ["lunchUsedCount", "dinnerUsedCount"].forEach((key) => {
      if (!Number.isInteger(item?.[key]) || item[key] < 0) errors.push(`${key} 必須是非負整數。`);
    });
    return errors;
  }

  function validateTransaction(item) {
    const errors = validateBaseRecord(item);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(item?.date || "")) errors.push("date 必須是 YYYY-MM-DD。");
    if (!["topup", "payment", "mealOrder", "adjustment"].includes(item?.type)) errors.push("type 不支援。");
    if (!(item?.mealType === null || ["lunch", "dinner"].includes(item?.mealType))) errors.push("mealType 不支援。");
    if (!isNonEmptyString(item?.coworkerId)) errors.push("coworkerId 必須是非空字串。");
    if (!(item?.storeId === null || typeof item?.storeId === "string")) errors.push("storeId 必須是字串或 null。");
    if (!Number.isInteger(item?.amount)) errors.push("amount 必須是整數。");
    if (!(item?.paymentMethod === null || ["prepaidBalance", "cashToday", "unpaid"].includes(item?.paymentMethod))) errors.push("paymentMethod 不支援。");
    return errors;
  }

  function validateBaseRecord(item) {
    const errors = [];
    if (!item || typeof item !== "object" || Array.isArray(item)) return ["必須是 object。"];
    if (!isNonEmptyString(item.id)) errors.push("id 必須是非空字串。");
    if (!isNonEmptyString(item.createdAt)) errors.push("createdAt 必須是非空字串。");
    if (!isNonEmptyString(item.updatedAt)) errors.push("updatedAt 必須是非空字串。");
    return errors;
  }

  function isNonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
  }

  const api = {
    calculateDerivedData,
    createBackupPayload,
    defaultMealType,
    escapeHtml,
    googleSearchUrl,
    money,
    parseAdjustmentAmount,
    parseMoney,
    periodRange,
    periodReport,
    signedMoney,
    sortStores,
    storeStats,
    todayString,
    validateBackupPayload
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  global.LaunchGoGoGoCore = api;
})(typeof globalThis !== "undefined" ? globalThis : window);
