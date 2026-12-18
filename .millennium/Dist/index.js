const MILLENNIUM_IS_CLIENT_MODULE = true;
const pluginName = "game-tags";
function InitializePlugins() {
    var _a, _b;
    /**
     * This function is called n times depending on n plugin count,
     * Create the plugin list if it wasn't already created
     */
    (_a = (window.PLUGIN_LIST || (window.PLUGIN_LIST = {})))[pluginName] || (_a[pluginName] = {});
    (_b = (window.MILLENNIUM_PLUGIN_SETTINGS_STORE || (window.MILLENNIUM_PLUGIN_SETTINGS_STORE = {})))[pluginName] || (_b[pluginName] = {});
    window.MILLENNIUM_SIDEBAR_NAVIGATION_PANELS || (window.MILLENNIUM_SIDEBAR_NAVIGATION_PANELS = {});
    /**
     * Accepted IPC message types from Millennium backend.
     */
    let IPCType;
    (function (IPCType) {
        IPCType[IPCType["CallServerMethod"] = 0] = "CallServerMethod";
    })(IPCType || (IPCType = {}));
    let MillenniumStore = window.MILLENNIUM_PLUGIN_SETTINGS_STORE[pluginName];
    let IPCMessageId = `Millennium.Internal.IPC.[${pluginName}]`;
    let isClientModule = MILLENNIUM_IS_CLIENT_MODULE;
    const ComponentTypeMap = {
        DropDown: ['string', 'number', 'boolean'],
        NumberTextInput: ['number'],
        StringTextInput: ['string'],
        FloatTextInput: ['number'],
        CheckBox: ['boolean'],
        NumberSlider: ['number'],
        FloatSlider: ['number'],
    };
    MillenniumStore.ignoreProxyFlag = false;
    function DelegateToBackend(pluginName, name, value) {
        return MILLENNIUM_BACKEND_IPC.postMessage(IPCType.CallServerMethod, {
            pluginName,
            methodName: '__builtins__.__update_settings_value__',
            argumentList: { name, value },
        });
    }
    async function ClientInitializeIPC() {
        /** Wait for the MainWindowBrowser to not be undefined */
        while (typeof MainWindowBrowserManager === 'undefined') {
            await new Promise((resolve) => setTimeout(resolve, 0));
        }
        MainWindowBrowserManager?.m_browser?.on('message', (messageId, data) => {
            if (messageId !== IPCMessageId) {
                return;
            }
            const { name, value } = JSON.parse(data);
            MillenniumStore.ignoreProxyFlag = true;
            MillenniumStore.settingsStore[name] = value;
            DelegateToBackend(pluginName, name, value);
            MillenniumStore.ignoreProxyFlag = false;
        });
    }
    if (isClientModule) {
        ClientInitializeIPC();
    }
    const StartSettingPropagation = (name, value) => {
        if (MillenniumStore.ignoreProxyFlag) {
            return;
        }
        if (isClientModule) {
            DelegateToBackend(pluginName, name, value);
            /** If the browser doesn't exist yet, no use sending anything to it. */
            if (typeof MainWindowBrowserManager !== 'undefined') {
                MainWindowBrowserManager?.m_browser?.PostMessage(IPCMessageId, JSON.stringify({ name, value }));
            }
        }
        else {
            /** Send the message to the SharedJSContext */
            SteamClient.BrowserView.PostMessageToParent(IPCMessageId, JSON.stringify({ name, value }));
        }
    };
    function clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }
    const DefinePluginSetting = (obj) => {
        return new Proxy(obj, {
            set(target, property, value) {
                if (!(property in target)) {
                    throw new TypeError(`Property ${String(property)} does not exist on plugin settings`);
                }
                const settingType = ComponentTypeMap[target[property].type];
                const range = target[property]?.range;
                /** Clamp the value between the given range */
                if (settingType.includes('number') && typeof value === 'number') {
                    if (range) {
                        value = clamp(value, range[0], range[1]);
                    }
                    value || (value = 0); // Fallback to 0 if the value is undefined or null
                }
                /** Check if the value is of the proper type */
                if (!settingType.includes(typeof value)) {
                    throw new TypeError(`Expected ${settingType.join(' or ')}, got ${typeof value}`);
                }
                target[property].value = value;
                StartSettingPropagation(String(property), value);
                return true;
            },
            get(target, property) {
                if (property === '__raw_get_internals__') {
                    return target;
                }
                if (property in target) {
                    return target[property].value;
                }
                return undefined;
            },
        });
    };
    MillenniumStore.DefinePluginSetting = DefinePluginSetting;
    MillenniumStore.settingsStore = DefinePluginSetting({});
}
InitializePlugins()
const __call_server_method__ = (methodName, kwargs) => Millennium.callServerMethod(pluginName, methodName, kwargs)
function __wrapped_callable__(route) {
    if (route.startsWith('webkit:')) {
        return MILLENNIUM_API.callable((methodName, kwargs) => MILLENNIUM_API.__INTERNAL_CALL_WEBKIT_METHOD__(pluginName, methodName, kwargs), route.replace(/^webkit:/, ''));
    }
    return MILLENNIUM_API.callable(__call_server_method__, route);
}
let PluginEntryPointMain = function() { var millennium_main = (function (exports, client) {
var __gt = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // frontend/index.tsx
  var index_exports = {};
  __export(index_exports, {
    default: () => index_default
  });
  var { definePlugin, findClassModule } = window.MILLENNIUM_API;
  var { useState } = window.SP_REACT;
  var STORAGE_KEY = "game-tags:data";
  var BAR_ID = "game-tags-bar";
  var POPOVER_ID = "game-tags-popover";
  var DEFAULT_TAGS = [
    { id: "completed", name: "Beaten", color: "#4caf50" },
    { id: "playing", name: "Playing", color: "#2196f3" },
    { id: "backlog", name: "Backlog", color: "#9e9e9e" },
    { id: "dropped", name: "Dropped", color: "#e53935" },
    { id: "100", name: "Completed", color: "#ffc107" },
    { id: "favorite", name: "Favorite", color: "#e91e63" }
  ];
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (Array.isArray(d.tags) && d.games) return d;
      }
    } catch {
    }
    return { tags: DEFAULT_TAGS.map((t) => ({ ...t })), games: {} };
  }
  function save(d) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(d));
    } catch (e) {
      console.error("Game Tags: failed to save", e);
    }
    window.dispatchEvent(new CustomEvent("game-tags:changed"));
  }
  function newTagId(name) {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now().toString(36);
  }
  function toggleTag(appId, tagId) {
    const d = load();
    const cur = new Set(d.games[appId] ?? []);
    cur.has(tagId) ? cur.delete(tagId) : cur.add(tagId);
    d.games[appId] = [...cur];
    save(d);
  }
  var PlayBar = findClassModule?.((m) => !!(m.GameStat && m.PlayBarLabel)) ?? null;
  function currentAppId() {
    const pathname = window.MainWindowBrowserManager?.m_lastLocation?.pathname;
    const m = pathname?.match(/\/app\/(\d+)/);
    return m ? parseInt(m[1], 10) : null;
  }
  var doc = document;
  // Steam used to put readable class names (LibraryItemBox, contextMenuItem...) on its elements next to the hashed ones, and
  // later builds dropped them. Its CSS modules still map readable name -> current hash, so every lookup goes through that map
  // and also accepts the readable name, which keeps working whichever way a future Steam build goes. `near` is another name
  // from the same CSS module, to pick the right module when several define the same name.
  var steamClassCache = new Map();
  function steamClass(name, near) {
    const key = name + "|" + (near ?? "");
    if (steamClassCache.has(key)) return steamClassCache.get(key);
    let hash = null;
    try {
      const m = window.MILLENNIUM_API?.findClassModule?.((m2) => typeof m2?.[name] === "string" && (!near || typeof m2[near] === "string"));
      hash = m?.[name] ?? null;
    } catch {
    }
    if (hash) steamClassCache.set(key, hash); // a miss is retried later, the module may not be loaded yet
    return hash;
  }
  function classSelectors(name, near) {
    const hash = steamClass(name, near);
    const list = ["." + name];
    if (hash && hash !== name) for (const h of hash.split(" ").filter(Boolean)) list.push("." + CSS.escape(h));
    return list;
  }
  function sel(name, near) {
    return classSelectors(name, near).join(", ");
  }
  function isSel(name, near) {
    return ":is(" + sel(name, near) + ")";
  }
  function hasSteamClass(el, name, near) {
    if (!el?.classList) return false;
    if (el.classList.contains(name)) return true;
    const hash = steamClass(name, near);
    return Boolean(hash) && hash.split(" ").some((h) => h && el.classList.contains(h));
  }
  // `a:has(b), a:has(b):hover ...` for every spelling of a Steam class (readable + hashed)
  function cssFor(name, near, build) {
    return classSelectors(name, near).map(build).join(", ");
  }
  function allDocs() {
    const docs = [document];
    const popups = window.g_PopupManager?.GetPopups?.() ?? [];
    for (const p of popups) {
      try {
        const d = p?.window?.document;
        if (d && d !== document) docs.push(d);
      } catch {
      }
    }
    return docs;
  }
  function findTarget() {
    for (const d of allDocs()) {
      const links = d.querySelector(sel("LinksSectionBody"));
      if (links) {
        doc = d;
        return links;
      }
    }
    if (!PlayBar?.GameStatsSection) return null;
    for (const d of allDocs()) {
      const rows = d.querySelectorAll("." + PlayBar.GameStatsSection);
      if (rows.length) {
        doc = d;
        return rows[rows.length - 1];
      }
    }
    return null;
  }
  function makeChip(tag, d = doc) {
    const chip = d.createElement("span");
    chip.textContent = tag.name;
    chip.style.cssText = `background:linear-gradient(180deg,rgba(255,255,255,.22),rgba(0,0,0,.18)),${tag.color};color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:999px;padding:3px 12px;font-size:12px;font-weight:700;letter-spacing:.04em;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.45);text-shadow:0 1px 1px rgba(0,0,0,.45)`;
    return chip;
  }
  function closePopover() {
    allDocs().forEach((d) => d.getElementById(POPOVER_ID)?.remove());
  }
  var TAG_PALETTE = ["#4caf50", "#2196f3", "#9e9e9e", "#e53935", "#ffc107", "#e91e63", "#26a69a", "#5c6bc0", "#ab47bc", "#ff7043", "#8d6e63", "#26c6da", "#7e57c2", "#66bb6a"];
  var POP_CSS = `
#game-tags-popover{animation:gt-pop .14s ease-out;font-family:"Motiva Sans",Arial,sans-serif}
@keyframes gt-pop{from{opacity:0;transform:translateY(-6px) scale(.98)}to{opacity:1;transform:none}}
#game-tags-popover *{box-sizing:border-box}
#game-tags-popover ::-webkit-scrollbar{width:8px}
#game-tags-popover ::-webkit-scrollbar-thumb{background:#3d566e;border-radius:4px}
#game-tags-popover .gt-row{display:flex;align-items:center;gap:10px;padding:6px 8px;border-radius:7px;cursor:pointer;transition:background .12s}
#game-tags-popover .gt-row:hover{background:rgba(255,255,255,.07)}
#game-tags-popover .gt-act{opacity:0;transition:opacity .12s}
#game-tags-popover .gt-row:hover .gt-act,#game-tags-popover .gt-row.gt-open .gt-act{opacity:1}
#game-tags-popover .gt-ib{width:24px;height:24px;border-radius:6px;display:flex;align-items:center;justify-content:center;color:#9fb0c3;cursor:pointer;font-size:12px;border:none;background:transparent;padding:0}
#game-tags-popover .gt-ib:hover{background:rgba(255,255,255,.12);color:#fff}
#game-tags-popover .gt-ib.gt-dis{opacity:.25;pointer-events:none}
#game-tags-popover input[type=color]::-webkit-color-swatch-wrapper{padding:0}
#game-tags-popover input[type=color]::-webkit-color-swatch{border:2px solid #fff;border-radius:50%}
#game-tags-popover .gt-sw{width:20px;height:20px;border-radius:50%;cursor:pointer;border:2px solid transparent;transition:transform .1s}
#game-tags-popover .gt-sw:hover{transform:scale(1.15)}
#game-tags-popover .gt-sw.gt-on{border-color:#fff}
#game-tags-popover .gt-in{width:100%;background:#0d151d;border:1px solid #34495e;color:#e6eaee;border-radius:6px;padding:6px 9px;font-size:13px;outline:none}
#game-tags-popover .gt-in:focus{border-color:#66c0f4}
#game-tags-popover .gt-btn{border:none;border-radius:6px;padding:6px 12px;font-size:12px;font-weight:700;cursor:pointer;color:#fff;background:#3d566e}
#game-tags-popover .gt-btn:hover{background:#4d6a86}
#game-tags-popover .gt-btn.gt-pri{background:#1a9fff}
#game-tags-popover .gt-btn.gt-pri:hover{background:#44b4ff}
#game-tags-popover .gt-btn.gt-danger{background:#8c2f2f}
#game-tags-popover .gt-btn.gt-danger:hover{background:#c0392b}
`;
  function openPopover(appId, anchor) {
    closePopover();
    if (!doc.getElementById("game-tags-pop-style")) {
      const st = doc.createElement("style");
      st.id = "game-tags-pop-style";
      st.textContent = POP_CSS;
      doc.head.append(st);
    }
    const mk = (tagName, css, text) => {
      const e = doc.createElement(tagName);
      if (css) e.style.cssText = css;
      if (text != null) e.textContent = text;
      return e;
    };
    const pop = mk("div", "");
    pop.id = POPOVER_ID;
    const r = anchor.getBoundingClientRect();
    const vh = doc.defaultView?.innerHeight ?? 800;
    pop.style.cssText = `position:fixed;z-index:99999;left:0;${(vh - r.bottom - 16 >= 400 || vh - r.bottom >= r.top) ? `top:${r.bottom + 8}px;max-height:${Math.max(240, vh - r.bottom - 24)}px;` : `bottom:${vh - r.top + 8}px;max-height:${Math.max(240, r.top - 24)}px;`}width:310px;display:flex;flex-direction:column;background:linear-gradient(180deg,#243445,#172230);border:1px solid #3d566e;border-radius:12px;box-shadow:0 14px 40px rgba(0,0,0,.7);color:#dcdedf;font-size:13px;overflow:hidden`;
    let query = "";
    let editing = null;
    let confirmDel = null;
    let creating = false;
    let newColor = TAG_PALETTE[load().tags.length % TAG_PALETTE.length];
    let newName = "";

    // header
    const head = mk("div", "padding:12px 12px 8px;border-bottom:1px solid rgba(255,255,255,.07)");
    const titleRow = mk("div", "display:flex;align-items:center;justify-content:space-between;margin-bottom:8px");
    titleRow.append(mk("div", "font-size:14px;font-weight:700;color:#fff;letter-spacing:.02em", "Tags"));
    const countEl = mk("div", "font-size:11px;color:#8aa0b5");
    titleRow.append(countEl);
    const search = mk("input");
    search.className = "gt-in";
    search.placeholder = "Search or create a tag…";
    head.append(titleRow, search);

    const list = mk("div", "flex:1;overflow-y:auto;padding:6px");
    const foot = mk("div", "padding:8px;border-top:1px solid rgba(255,255,255,.07);background:rgba(0,0,0,.14)");
    pop.append(head, list, foot);

    const patch = (id, p) => {
      const d = load();
      d.tags = d.tags.map((t) => t.id === id ? { ...t, ...p } : t);
      save(d);
    };
    const createTag = (name, color) => {
      name = name.trim();
      if (!name) return;
      const d = load();
      const tag = { id: newTagId(name), name, color };
      d.tags.push(tag);
      d.games[appId] = [...d.games[appId] ?? [], tag.id];
      save(d);
    };
    const swatches = (current, onPick) => {
      const wrap = mk("div", "display:flex;flex-wrap:wrap;gap:6px;align-items:center");
      TAG_PALETTE.forEach((c) => {
        const s = mk("div", `background:${c}`);
        s.className = "gt-sw" + (c.toLowerCase() === String(current).toLowerCase() ? " gt-on" : "");
        s.onclick = (e) => {
          e.stopPropagation();
          onPick(c);
        };
        wrap.append(s);
      });
      const custom = mk("input");
      custom.type = "color";
      custom.title = "Custom colour";
      custom.value = /^#[0-9a-f]{6}$/i.test(current) ? current : "#7e57c2";
      custom.style.cssText = "width:24px;height:24px;padding:0;border:none;background:transparent;cursor:pointer";
      custom.onchange = () => onPick(custom.value);
      custom.onclick = (e) => e.stopPropagation();
      wrap.append(custom);
      return wrap;
    };
    const renderList = () => {
      list.innerHTML = "";
      const d = load();
      const on = new Set(d.games[appId] ?? []);
      countEl.textContent = `${on.size} on this game`;
      const q = query.trim().toLowerCase();
      const shown = d.tags.filter((t) => !q || t.name.toLowerCase().includes(q));
      shown.forEach((tag) => {
        const idx = d.tags.findIndex((t) => t.id === tag.id);
        const used = Object.values(d.games).filter((v) => v.includes(tag.id)).length;
        const block = mk("div");
        const row = mk("div");
        row.className = "gt-row" + (editing === tag.id ? " gt-open" : "");
        const box = mk("div", `width:18px;height:18px;border-radius:5px;flex:0 0 18px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;color:#fff;transition:all .12s;${on.has(tag.id) ? `background:${tag.color};border:1px solid ${tag.color}` : "background:#0d151d;border:1px solid #4a6178"}`, on.has(tag.id) ? "✓" : "");
        const chip = makeChip(tag);
        chip.dataset.chip = "1";
        chip.style.fontSize = "12px";
        const spacer = mk("div", "flex:1");
        const acts = mk("div", "display:flex;align-items:center;gap:2px");
        acts.className = "gt-act";
        const edit = mk("button", "", "✎");
        edit.className = "gt-ib";
        edit.title = "Edit tag";
        edit.onclick = (e) => {
          e.stopPropagation();
          editing = editing === tag.id ? null : tag.id;
          confirmDel = null;
          renderList();
        };
        acts.append(edit);
        const usedEl = mk("div", "font-size:11px;color:#6f8498;min-width:14px;text-align:right", String(used));
        usedEl.title = `${used} game${used === 1 ? "" : "s"}`;
        row.append(box, chip, spacer, acts, usedEl);
        row.onclick = () => {
          toggleTag(appId, tag.id);
          renderList();
        };
        block.append(row);
        if (editing === tag.id) {
          const panel = mk("div", "margin:2px 6px 8px 34px;padding:10px;border-radius:8px;background:rgba(0,0,0,.25);border:1px solid rgba(255,255,255,.06);display:flex;flex-direction:column;gap:10px");
          panel.onclick = (e) => e.stopPropagation();
          const nameIn = mk("input");
          nameIn.className = "gt-in";
          nameIn.value = tag.name;
          nameIn.placeholder = "Tag name";
          nameIn.oninput = () => {
            if (!nameIn.value.trim()) return;
            patch(tag.id, { name: nameIn.value });
            const nc = makeChip({ ...tag, name: nameIn.value, color: load().tags.find((t) => t.id === tag.id)?.color ?? tag.color });
            nc.dataset.chip = "1";
            nc.style.fontSize = "12px";
            row.querySelector("[data-chip]")?.replaceWith(nc);
          };
          nameIn.onkeydown = (e) => {
            e.stopPropagation();
            if (e.key === "Enter") {
              editing = null;
              renderList();
            }
          };
          const sw = swatches(tag.color, (c) => {
            patch(tag.id, { color: c });
            renderList();
          });
          const bottom = mk("div", "display:flex;align-items:center;gap:6px");
          const up = mk("button", "", "▲");
          up.className = "gt-ib" + (idx === 0 ? " gt-dis" : "");
          up.title = "Move up (changes dot/pill order)";
          const down = mk("button", "", "▼");
          down.className = "gt-ib" + (idx === d.tags.length - 1 ? " gt-dis" : "");
          down.title = "Move down (changes dot/pill order)";
          const move = (delta) => {
            const dd = load();
            const i = dd.tags.findIndex((t) => t.id === tag.id);
            const j = i + delta;
            if (j < 0 || j >= dd.tags.length) return;
            [dd.tags[i], dd.tags[j]] = [dd.tags[j], dd.tags[i]];
            save(dd);
            renderList();
          };
          up.onclick = () => move(-1);
          down.onclick = () => move(1);
          const del = mk("button", "margin-left:auto", confirmDel === tag.id ? `Really delete? (${used} game${used === 1 ? "" : "s"})` : "Delete tag");
          del.className = "gt-btn" + (confirmDel === tag.id ? " gt-danger" : "");
          del.onclick = () => {
            if (confirmDel !== tag.id) {
              confirmDel = tag.id;
              renderList();
              return;
            }
            const dd = load();
            dd.tags = dd.tags.filter((t) => t.id !== tag.id);
            Object.keys(dd.games).forEach((k) => dd.games[k] = dd.games[k].filter((t) => t !== tag.id));
            save(dd);
            editing = confirmDel = null;
            renderList();
          };
          bottom.append(up, down, del);
          panel.append(nameIn, sw, bottom);
          block.append(panel);
          setTimeout(() => {
            if (!nameIn.matches(":focus")) nameIn.focus();
          }, 0);
        }
        list.append(block);
      });
      if (q && !d.tags.some((t) => t.name.toLowerCase() === q)) {
        const c = mk("div");
        c.className = "gt-row";
        c.append(mk("div", "width:18px;text-align:center;color:#66c0f4;font-weight:900;font-size:16px", "+"), mk("div", "color:#cfe3f5", `Create “${query.trim()}”`));
        c.onclick = () => {
          createTag(query, TAG_PALETTE[d.tags.length % TAG_PALETTE.length]);
          query = search.value = "";
          renderList();
        };
        list.append(c);
        list.dataset.createRow = "1";
      } else {
        delete list.dataset.createRow;
      }
      if (!shown.length && !q) list.append(mk("div", "padding:18px;text-align:center;color:#7f93a7", "No tags yet. Create your first one below."));
    };
    const renderFoot = () => {
      foot.innerHTML = "";
      if (!creating) {
        const b = mk("button", "width:100%", "+ New tag");
        b.className = "gt-btn";
        b.onclick = () => {
          creating = true;
          renderFoot();
        };
        foot.append(b);
        return;
      }
      const box = mk("div", "display:flex;flex-direction:column;gap:10px;padding:2px");
      const inp = mk("input");
      inp.className = "gt-in";
      inp.placeholder = "Tag name";
      inp.value = newName;
      const preview = mk("div", "min-height:24px;display:flex;align-items:center");
      const drawPreview = () => {
        preview.innerHTML = "";
        preview.append(makeChip({ name: inp.value.trim() || "Preview", color: newColor }));
      };
      drawPreview();
      inp.oninput = () => {
        newName = inp.value;
        drawPreview();
      };
      const submit = () => {
        if (!inp.value.trim()) return;
        createTag(inp.value, newColor);
        newName = "";
        creating = false;
        newColor = TAG_PALETTE[load().tags.length % TAG_PALETTE.length];
        renderList();
        renderFoot();
      };
      inp.onkeydown = (e) => {
        e.stopPropagation();
        if (e.key === "Enter") submit();
      };
      const sw = swatches(newColor, (c) => {
        newColor = c;
        renderFoot();
      });
      const btns = mk("div", "display:flex;gap:6px;justify-content:flex-end");
      const cancel = mk("button", "", "Cancel");
      cancel.className = "gt-btn";
      cancel.onclick = () => {
        creating = false;
        renderFoot();
      };
      const ok = mk("button", "", "Create & add");
      ok.className = "gt-btn gt-pri";
      ok.onclick = submit;
      btns.append(cancel, ok);
      box.append(inp, preview, sw, btns);
      foot.append(box);
      setTimeout(() => inp.focus(), 0);
    };
    search.oninput = () => {
      query = search.value;
      editing = null;
      renderList();
    };
    search.onkeydown = (e) => {
      e.stopPropagation();
      if (e.key === "Enter" && list.dataset.createRow) {
        createTag(query, TAG_PALETTE[load().tags.length % TAG_PALETTE.length]);
        query = search.value = "";
        renderList();
      }
    };
    renderList();
    renderFoot();
    doc.body.append(pop);
    const vw = doc.defaultView?.innerWidth ?? 1e3;
    pop.style.left = `${Math.max(8, Math.min(r.right - pop.offsetWidth, vw - pop.offsetWidth - 8))}px`;
    const away = (e) => {
      if (!pop.contains(e.target) && e.target !== anchor) {
        closePopover();
        doc.removeEventListener("mousedown", away, true);
        doc.removeEventListener("keydown", esc, true);
      }
    };
    const esc = (e) => {
      if (e.key === "Escape") {
        closePopover();
        doc.removeEventListener("mousedown", away, true);
        doc.removeEventListener("keydown", esc, true);
      }
    };
    doc.addEventListener("mousedown", away, true);
    doc.addEventListener("keydown", esc, true);
  }
  function buildBar(appId) {
    const bar = doc.createElement("div");
    bar.id = BAR_ID;
    bar.dataset.appId = String(appId);
    bar.style.cssText = "display:flex;flex-wrap:nowrap;align-items:center;gap:5px;margin-left:auto;padding:0 12px;flex-shrink:0;pointer-events:auto";
    const d = load();
    const byId = new Map(d.tags.map((t) => [t.id, t]));
    for (const id of d.games[appId] ?? []) {
      const tag = byId.get(id);
      if (tag) bar.append(makeChip(tag));
    }
    const btn = doc.createElement("button");
    btn.textContent = "+ Tag";
    btn.title = "Edit tags for this game";
    btn.style.cssText = "background:transparent;border:1px dashed #6b7c8f;color:#9fb0c3;border-radius:10px;padding:1px 9px;font-size:12px;cursor:pointer";
    btn.onclick = () => openPopover(appId, btn);
    bar.append(btn);
    return bar;
  }
  var LIB_CLASS = "game-tags-lib";
  function appIdOf(item) {
    const imgs = item.querySelectorAll('img[src*="/assets/"], img[src*="/customimages/"], img[src*="/steam/apps/"]');
    for (const img of imgs) {
      const m = img.src.match(/\/(?:assets|customimages)\/(\d+)|\/steam\/apps\/(\d+)\//);
      if (m) return parseInt(m[1] ?? m[2], 10);
    }
    return null;
  }
  function decorateLibrary(d, data) {
    // the Downloads page lists games as tiles too, but tags aren't needed there
    try {
      if (!/Big Picture/i.test(d.title || "") && String(window.MainWindowBrowserManager?.m_lastLocation?.pathname ?? "").startsWith("/library/downloads")) {
        d.querySelectorAll("." + LIB_CLASS).forEach((e) => e.remove());
        return;
      }
    } catch {
    }
    const byId = new Map(data.tags.map((t) => [t.id, t]));
    const items = d.querySelectorAll(sel("GameListEntryContainer") + ", " + sel("LibraryItemBox", "Landscape"));
    items.forEach((item) => {
      try {
        const el = item;
        const isTile = hasSteamClass(el, "LibraryItemBox", "Landscape");
        const appId = appIdOf(el);
        // always in the tag list's order, not the order they were added to this game, so every row lines up the same
        const own = new Set(appId === null ? [] : data.games[appId] ?? []);
        const tags = data.tags.filter((t2) => own.has(t2.id));
        let tileTop = isTile && !hasSteamClass(el, "Landscape", "LibraryItemBox") && el.parentElement?.querySelector(sel("AppPortraitBannerContainer")) ? 32 : 6;
        // wide cards on the desktop already have room next to the other pills, so only portrait/Big Picture tiles dodge them
        const wideDesktop = isTile && !/Big Picture/i.test(d.title || "") && (() => {
          const w = el.getBoundingClientRect();
          return w.width > w.height * 1.2;
        })();
        if (isTile && !wideDesktop) {
          // sit below any other overlay pill on the tile (LuaTools, "New to library", download labels...)
          const tr = el.getBoundingClientRect();
          (el.parentElement ?? el).querySelectorAll("*").forEach((n) => {
            if (n.closest("." + LIB_CLASS) || !n.textContent.trim()) return;
            if (n.childElementCount && !(n.className && /ltt-card/.test(String(n.className)))) {
              const pos = d.defaultView.getComputedStyle(n).position;
              if (pos !== "absolute" && pos !== "fixed") return;
            }
            const r = n.getBoundingClientRect();
            if (r.left + r.width / 2 < tr.left || r.left + r.width / 2 > tr.right || r.top < tr.top - 4 || r.height < 8 || r.height > 40 || r.top - tr.top > tr.height * 0.45) return;
            tileTop = Math.max(tileTop, Math.ceil(r.bottom - tr.top) + 4);
          });
        }
        const sig = appId + "|" + tileTop + "|" + tags.map((t) => t.id + t.name + t.color).join(",");
        const cur = el.querySelector(":scope > ." + LIB_CLASS);
        if (cur?.dataset.sig === sig) return;
        cur?.remove();
        if (!tags.length) return;
        const box = d.createElement("div");
        box.className = LIB_CLASS;
        box.dataset.sig = sig;
        if (d.defaultView?.getComputedStyle(el).position === "static") el.style.position = "relative";
        if (isTile) {
          const top = tileTop;
          box.style.cssText = `position:absolute;right:4px;top:${top}px;display:flex;flex-direction:column;align-items:flex-end;gap:3px;pointer-events:none;z-index:5`;
          const pills = d.createElement("div");
          pills.style.cssText = "display:contents";
          box.append(pills);
          // at most 3 named pills so the art stays visible; any more collapse into small dots underneath
          tags.slice(0, 3).forEach((tag) => {
            const chip = makeChip(tag, d);
            chip.style.fontSize = "10px";
            chip.style.padding = "1px 8px";
            pills.append(chip);
          });
          if (tags.length > 3) {
            const more = d.createElement("div");
            more.style.cssText = "display:flex;flex-wrap:wrap;justify-content:flex-end;gap:4px;width:51px;box-sizing:content-box;margin-right:3px";
            tags.slice(3).forEach((tag) => {
              const dot = d.createElement("span");
              dot.style.cssText = `box-sizing:border-box;flex:0 0 9px;width:9px;height:9px;border-radius:50%;background:${tag.color};border:1px solid rgba(255,255,255,.55);box-shadow:0 1px 3px rgba(0,0,0,.5)`;
              more.append(dot);
            });
            box.append(more);
          }
        } else {
          box.style.cssText = "position:absolute;right:8px;top:50%;transform:translateY(-50%);display:flex;gap:3px;pointer-events:none";
          tags.forEach((tag) => {
            const dot = d.createElement("span");
            dot.title = tag.name;
            dot.style.cssText = `width:8px;height:8px;border-radius:50%;background:${tag.color}`;
            box.append(dot);
          });
        }
        el.append(box);
      } catch (e) {
        window.__gtErr = String(e);
      }
    });
  }
  var { Menu, showContextMenu } = window.MILLENNIUM_API;
  // Library Filters > "Tags": a section in Steam's own filter pane with one checkbox per tag (plus Untagged), and a tag in the
  // search box, like Steam's own filters. The rule is applied by Steam's own filter machinery: the filter class every library
  // filter extends gets MatchesImpl / MatchesScoredImpl / bIsEmpty wrapped, and the on/off state is a numeric key in the
  // observable m_filterSpec, so the game list and collection pages redraw by themselves. The chosen tags are remembered here
  // (Steam drops unknown keys when it loads its saved filter) and the key is put back every pass.
  var FILTER_KEY = "gameTagsFilter";
  var FILTER_STORE = "game-tags:filter";
  var UNTAGGED = "__untagged__";
  var filterCount = 1;
  var searchHadKey = false;
  var selectedTags = () => {
    try {
      const v = JSON.parse(localStorage.getItem(FILTER_STORE) || "[]");
      return Array.isArray(v) ? v : [];
    } catch {
      return [];
    }
  };
  var setSelectedTags = (list) => {
    try {
      if (list.length) localStorage.setItem(FILTER_STORE, JSON.stringify(list));
      else localStorage.removeItem(FILTER_STORE);
    } catch {
    }
  };
  var filterOn = (f) => !!f?.m_filterSpec?.[FILTER_KEY]; // reading it lets MobX track it
  var libraryFilter = () => window.uiStore?.collectionsAppFilter || null;
  var searchFilter = () => window.uiStore?.BIsSearchActive?.() ? window.uiStore.currentAppFilter : null;
  function filterBase() {
    let proto = libraryFilter() && Object.getPrototypeOf(libraryFilter());
    let base = null;
    while (proto && proto !== Object.prototype) {
      if (Object.prototype.hasOwnProperty.call(proto, "MatchesImpl")) base = proto;
      proto = Object.getPrototypeOf(proto);
    }
    return base;
  }
  function appMatchesTags(app) {
    const want = selectedTags();
    if (!want.length) return true;
    const own = load().games[app?.appid] ?? [];
    return want.some((id) => id === UNTAGGED ? own.length === 0 : own.includes(id));
  }
  function patchAppFilter() {
    const base = filterBase();
    if (!base) return null;
    if (base.__gtFilter) return base;
    const matches = base.MatchesImpl, scored = base.MatchesScoredImpl;
    const empty = Object.getOwnPropertyDescriptor(base, "bIsEmpty");
    if (typeof matches !== "function" || typeof scored !== "function" || !empty?.get) return null;
    base.MatchesImpl = function(app) {
      return matches.call(this, app) && (!filterOn(this) || appMatchesTags(app));
    };
    base.MatchesScoredImpl = function(app) {
      const score = scored.call(this, app);
      return score && (!filterOn(this) || appMatchesTags(app)) ? score : 0;
    };
    Object.defineProperty(base, "bIsEmpty", { ...empty, get() {
      return !filterOn(this) && empty.get.call(this);
    } });
    base.__gtFilter = { matches, scored, empty };
    return base;
  }
  function stampFilter(filter, on) {
    const spec = filter?.m_filterSpec;
    if (!spec) return;
    const want = on ? filterCount : 0;
    if ((spec[FILTER_KEY] || 0) !== want) spec[FILTER_KEY] = want;
  }
  function syncTagFilter() {
    const base = patchAppFilter();
    const ui = window.uiStore;
    if (!base || !ui) return;
    let on = selectedTags().length > 0;
    // the search ended while our key was on (tag's x, clear-all X, Escape): the user cleared it
    if (on && searchHadKey && !ui.BIsSearchActive?.()) {
      setSelectedTags([]);
      on = false;
    }
    stampFilter(libraryFilter(), on);
    if (on && !ui.BIsSearchActive?.()) {
      try {
        const search = new base.constructor();
        stampFilter(search, true);
        ui.StartSearchByType(search);
      } catch {
      }
    } else {
      stampFilter(searchFilter(), on);
    }
    searchHadKey = filterOn(searchFilter());
  }
  function setSelection(list) {
    if (!patchAppFilter()) return;
    setSelectedTags(list);
    filterCount++;
    searchHadKey = false; // this change is the user's own
    syncTagFilter();
    const s = searchFilter();
    if (!list.length && s?.bIsEmpty) window.uiStore.ResetSearch();
  }
  function tagLabel() {
    const data = load();
    return selectedTags().map((id) => id === UNTAGGED ? "Untagged" : data.tags.find((t) => t.id === id)?.name ?? id).join(", ");
  }
  var TAG_X_SVG = '<svg xmlns="http://www.w3.org/2000/svg" class="SVGIcon_Button SVGIcon_X_Line" width="10" height="10" viewBox="0 0 256 256" style="width:10px;height:10px"><line fill="none" stroke="#FFFFFF" stroke-width="45" stroke-miterlimit="10" x1="212" y1="212" x2="44" y2="44"></line><line fill="none" stroke="#FFFFFF" stroke-width="45" stroke-miterlimit="10" x1="44" y1="212" x2="212" y2="44"></line></svg>';
  function tagSearchBox(d) {
    const input = d.querySelector(isSel("SearchInput", "SearchFilterInput") + " > " + isSel("SearchFilterInput", "SearchByTypePrompt"));
    const on = filterOn(searchFilter()) && selectedTags().length > 0;
    d.querySelectorAll("[data-gt-tag]").forEach((t) => {
      if (!on || t.parentElement !== input) t.remove();
      else if (t.firstChild?.nextSibling && t.children[1].textContent !== tagLabel()) t.children[1].textContent = tagLabel();
    });
    if (!on || !input) return;
    if (input.querySelector(":scope > [data-gt-tag]")) return;
    const seen = input.querySelector(":scope > " + isSel("FilterTag", "FiltertagSpacer") + ":not([data-gt-tag])");
    const spacerSeen = seen?.querySelector(isSel("FiltertagSpacer"));
    const tagClass = seen?.className ?? ((steamClass("FilterTag", "FiltertagSpacer") ?? "FilterTag") + " Focusable");
    const spacerClass = spacerSeen?.className ?? (steamClass("FiltertagSpacer") ?? "FiltertagSpacer");
    const tag = d.createElement("div");
    tag.className = tagClass;
    tag.setAttribute("data-gt-tag", "");
    tag.tabIndex = 0;
    const spacer = () => {
      const e = d.createElement("div");
      e.className = spacerClass;
      return e;
    };
    const label = d.createElement("div");
    label.textContent = tagLabel();
    const x = d.createElement("div");
    x.innerHTML = TAG_X_SVG;
    tag.append(spacer(), label, x, spacer());
    const remove = (e) => {
      e.preventDefault();
      e.stopPropagation();
      setSelection([]);
      allDocs().forEach(tagFilterPane);
    };
    tag.addEventListener("click", remove);
    tag.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") remove(e);
    });
    const prompt = input.querySelector(":scope > " + isSel("SearchByTypePrompt"));
    input.insertBefore(tag, prompt || null);
  }
  function syncTagRow(row, id) {
    const on = selectedTags().includes(id);
    const box = row.querySelector('[role="checkbox"]');
    if (box && box.getAttribute("aria-checked") !== String(on)) box.setAttribute("aria-checked", String(on));
    const check = row.querySelector(".DialogCheckbox");
    if (check && check.classList.contains("Active") !== on) check.classList.toggle("Active", on);
  }
  // hides Steam's "Search by type" prompt while our tag is there; lays the tag boxes out in two columns so the section is not
  // so tall that it stretches the pane's first grid row (which left a big gap under the LuaTools section)
  function ensureFilterCss(d) {
    if (d.getElementById("game-tags-filter-css")) return;
    const st = d.createElement("style");
    st.id = "game-tags-filter-css";
    st.textContent = classSelectors("SearchByTypePrompt").map((c) => `[data-gt-tag] ~ ${c}`).join(", ") + " { display: none !important; }\n[data-gt-tag] { cursor: pointer; }\n[data-gt-tag] svg { width: 10px !important; height: 10px !important; }\n[data-gt-bucket] > :last-child { display: grid !important; grid-template-columns: 1fr 1fr; column-gap: 8px; }";
    d.head.appendChild(st);
  }
  function tagFilterPane(d) {
    ensureFilterCss(d);
    try {
      syncTagFilter();
      tagSearchBox(d);
    } catch {
    }
    if (/Big Picture/i.test(d.title || "")) {
      try {
        bpmFilterPane(d);
      } catch (e) {
        console.warn("Game Tags: Big Picture filter failed", e);
      }
      return;
    }
    const data = load();
    const entries = [...data.tags.map((t) => ({ id: t.id, name: t.name })), { id: UNTAGGED, name: "Untagged" }];
    d.querySelectorAll(isSel("FilterBucket", "FilterBucketLabel")).forEach((playState) => {
      if (!hasSteamClass(playState, "PlayState", "FilterBucketLabel")) return;
      const area = playState.parentElement;
      const label = playState.querySelector(":scope > " + isSel("FilterBucketLabel"));
      const steamBoxes = playState.querySelector(":scope > " + isSel("FilterBucketBoxes"));
      if (!area || !label || !steamBoxes) return;
      let bucket = area.querySelector(":scope > [data-gt-bucket]");
      if (!bucket) {
        bucket = playState.cloneNode(false);
        for (const c of ["PlayState", ...String(steamClass("PlayState", "FilterBucketLabel") ?? "").split(" ")]) if (c) bucket.classList.remove(c);
        // the copy must not carry the classes Steam adds to elements it has registered (they make the whole block react to hover)
        bucket.classList.remove("Focusable", "gpfocus", "gpfocuswithin");
        bucket.setAttribute("data-gt-bucket", "");
        const title = label.cloneNode(true);
        title.textContent = "Tags";
        bucket.append(title, steamBoxes.cloneNode(false));
      }
      if (bucket.parentElement !== area) area.appendChild(bucket); // only once: other plugins (LuaTools) also add a last section, and re-appending in turn makes both flash
      const boxes = bucket.querySelector(":scope > " + isSel("FilterBucketBoxes"));
      const model = steamBoxes.querySelector(":scope > " + isSel("Row", "FilterBucketBoxes"));
      if (!boxes || !model) return;
      const have = [...boxes.children].map((r) => r.getAttribute("data-gt-id"));
      if (have.join("|") !== entries.map((e) => e.id).join("|")) {
        boxes.textContent = "";
        for (const e of entries) {
          const row = model.cloneNode(true);
          row.classList.remove("Focusable", "gpfocus", "gpfocuswithin");
          row.setAttribute("data-gt-id", e.id);
          const text = row.querySelector(".DialogToggle_Label span") || row.querySelector(".DialogToggle_Label");
          if (text) text.textContent = e.name;
          const toggle = (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            const cur = selectedTags();
            setSelection(cur.includes(e.id) ? cur.filter((x) => x !== e.id) : [...cur, e.id]);
            allDocs().forEach(tagFilterPane);
          };
          row.addEventListener("click", toggle);
          row.addEventListener("keydown", (ev) => {
            if (ev.key === "Enter" || ev.key === " ") toggle(ev);
          });
          boxes.appendChild(row);
        }
      }
      [...boxes.children].forEach((row) => syncTagRow(row, row.getAttribute("data-gt-id")));
    });
  }
  // Big Picture: the same "Tags" card as on the desktop, put above the Players card. It is rendered with React (Focusable rows)
  // under the navigation node that holds the other cards, so the controller can reach and tick the boxes.
  function bpmFilterPane(d) {
    d.querySelectorAll("[data-gt-bucket]").forEach((e) => e.remove()); // the plain desktop-style copy has no controller support
    const buckets = [...d.querySelectorAll(isSel("FilterBucket", "FilterBucketLabel"))].filter((b) => !b.hasAttribute("data-gt-host"));
    const players = buckets[0];
    const area = players?.parentElement;
    let host = d.querySelector("[data-gt-host]");
    if (!players || !area) {
      if (host && !host.isConnected) host = null;
      return;
    }
    const label = players.querySelector(":scope > " + isSel("FilterBucketLabel"));
    const boxes = players.querySelector(":scope > " + isSel("FilterBucketBoxes"));
    const model = boxes?.querySelector(":scope > " + isSel("Row", "FilterBucketBoxes"));
    if (!label || !boxes || !model) return;
    const data = load();
    const entries = [...data.tags.map((t) => ({ id: t.id, name: t.name })), { id: UNTAGGED, name: "Untagged" }];
    const sel2 = selectedTags();
    const sig = entries.map((e) => e.id + e.name).join("|") + "#" + sel2.join(",");
    if (host && host.parentElement === area && host.nextElementSibling === players && host.__gtSig === sig) return;
    const R = window.SP_REACT;
    const { Focusable } = window.MILLENNIUM_API;
    if (!host || !host.isConnected) {
      host = d.createElement("div");
      host.setAttribute("data-gt-host", "");
      host.style.display = "contents";
      host.__gtRoot = window.SP_REACTDOM.createRoot(host);
    }
    if (host.parentElement !== area || host.nextElementSibling !== players) area.insertBefore(host, players);
    host.__gtSig = sig;
    const cleanRow = (id, name) => {
      const c = model.cloneNode(true);
      c.classList.remove("Focusable", "gpfocus", "gpfocuswithin");
      c.querySelectorAll(".Focusable").forEach((e) => e.classList.remove("Focusable"));
      const text = c.querySelector(".DialogToggle_Label span") || c.querySelector(".DialogToggle_Label");
      if (text) text.textContent = name;
      const on = sel2.includes(id);
      c.querySelector('[role="checkbox"]')?.setAttribute("aria-checked", String(on));
      c.querySelector(".DialogCheckbox")?.classList.toggle("Active", on);
      return c.innerHTML;
    };
    let last = 0;
    const toggle = (id) => {
      if (Date.now() - last < 300) return; // a press can arrive as both a click and an activate
      last = Date.now();
      const cur = selectedTags();
      setSelection(cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]);
      try {
        bpmFilterPane(d);
      } catch {
      }
    };
    const rows = entries.map((e) => R.createElement(Focusable, {
      key: e.id,
      className: model.className.split(" ").filter((c) => c && c !== "Focusable").join(" "),
      onClick: () => toggle(e.id),
      onActivate: () => toggle(e.id),
      onOKActionDescription: "Toggle",
      noFocusRing: true, // Steam's own rows show only the white highlight, no ring
      focusClassName: "gpfocuswithin" // Steam's highlight rule (white row) is written for .gpfocuswithin
    }, R.createElement("div", { style: { display: "contents" }, dangerouslySetInnerHTML: { __html: cleanRow(e.id, e.name) } })));
    const titleClass = label.className;
    const boxesClass = boxes.className;
    // Steam's own card component (a "panel group": select the card, press A to go in, then move between the boxes), taken
    // from the Players card's React fiber so the Tags card behaves exactly like the others
    let Group = null;
    let g = players[Object.keys(players).find((k) => k.startsWith("__reactFiber"))];
    for (; g; g = g.return) {
      const pr = g.memoizedProps;
      if (g.type && typeof g.type === "object" && g.type.render && pr && pr["flow-children"] && !("onOKButton" in pr) && !("onActivate" in pr)) {
        Group = g.type;
        break;
      }
    }
    const titleId = "game-tags-filter-title";
    const cardClass = (steamClass("FilterBucket", "FilterBucketLabel") ?? "").split(" ").filter(Boolean).join(" ");
    const inner = [R.createElement("div", { key: "t", id: titleId, className: titleClass }, "Tags"), R.createElement("div", { key: "b", className: boxesClass, tabIndex: -1 }, rows)];
    const card = Group ? R.createElement(Group, { className: cardClass, "flow-children": "column", "aria-labelledby": titleId }, inner) : R.createElement("div", { className: cardClass }, inner);
    // our own React root doesn't inherit Steam's React contexts (navigation node, and the one that makes focus classes and
    // the focus ring work), so every context provided above the Players card is provided again here, nearest value wins.
    // The navigation context gets the node that holds the cards, not the Players card's own node.
    const seen = new Set();
    const provide = [];
    for (let f = players[Object.keys(players).find((k) => k.startsWith("__reactFiber"))]; f; f = f.return) {
      if (f.tag !== 10 || !f.type || seen.has(f.type)) continue;
      const v = f.memoizedProps?.value;
      if (v && typeof v === "object" && typeof v.AddChild === "function" && v.m_element && !(v.m_element !== players && v.m_element.contains(players))) continue;
      seen.add(f.type);
      provide.push([f.type, v]);
    }
    let tree = card;
    for (let i = 0; i < provide.length; i++) tree = R.createElement(provide[i][0], { value: provide[i][1] }, tree);
    host.__gtRoot.render(tree);
  }
  function removeTagFilterUi(d) {
    d.querySelectorAll("[data-gt-host]").forEach((e) => {
      try {
        e.__gtRoot?.unmount();
      } catch {
      }
      e.remove();
    });
    d.querySelectorAll("[data-gt-bucket], [data-gt-tag], #game-tags-filter-css").forEach((e) => e.remove());
  }
  var TAG_ICON_PATH = "M2 2H12.414L22.414 12L12 22.414L2 12.414ZM4 4L4 11.586L12 19.586L19.586 12L11.586 4ZM6.5 8a1.5 1.5 0 1 1 3 0a1.5 1.5 0 1 1 -3 0Z";
  var ToolTipCmp = null;
  function getToolTip() {
    if (ToolTipCmp) return ToolTipCmp;
    try {
      const m = findModuleByExport((e) => typeof e === "function" && String(e).includes("tool-tip-source") && String(e).includes("toolTipContent"));
      ToolTipCmp = Object.values(m ?? {}).find((v) => typeof v === "function" && String(v).includes("toolTipContent") && String(v).includes("className:\"tool-tip-source\"")) ?? null;
    } catch {
    }
    return ToolTipCmp;
  }
  // ---- Big Picture mode: the game page is rendered by Steam's separate gamepad UI, so it gets its own small bar ----
  var BPM_BAR_ID = "game-tags-bpm-bar";
  var BPM_CSS = ".game-tags-bpm-focus.gpfocus, .game-tags-bpm-focus:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }";
  function bpmDoc() {
    for (const p of window.g_PopupManager?.GetPopups?.() ?? []) {
      if (/BPM/.test(p?.m_strName ?? "")) {
        try {
          return p.m_popup?.document ?? p.window?.document ?? null;
        } catch {
        }
      }
    }
    return null;
  }
  function bpmAppId(btn) {
    try {
      let f = btn && btn[Object.keys(btn).find((k) => k.startsWith("__reactFiber"))];
      while (f && !f.memoizedProps?.history) f = f.return;
      const m = f?.memoizedProps?.history?.location?.pathname?.match(/\/library\/app\/(\d+)/);
      return m ? parseInt(m[1], 10) : null;
    } catch {
      return null;
    }
  }
  // the big Install/Play button on the game page: leftmost wide, button-height focusable in the upper-middle of the screen
  function bpmMainButton(d) {
    const h = d.defaultView?.innerHeight ?? 0;
    const cands = [...d.querySelectorAll(".Focusable")].filter((e) => {
      const r = e.getBoundingClientRect();
      return r.width >= 100 && r.width <= 500 && r.height >= 36 && r.height <= 70 && r.left >= 10 && r.left <= 90 && r.top > h * 0.25 && r.top < h * 0.75 && e.children.length > 0;
    });
    return cands.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0] ?? null;
  }
  function layoutPos(el) {
    let x = 0, y = 0;
    for (let e = el; e; e = e.offsetParent) {
      x += e.offsetLeft;
      y += e.offsetTop;
    }
    return { x, y };
  }
  function openBpmTagMenu(d, appId, anchor) {
    const data = load();
    const on = new Set(data.games[appId] ?? []);
    const R = window.SP_REACT;
    // Steam can fire both onClick and onSelected for one press, so each item sets a fixed outcome instead of flipping.
    const toggle = (id) => {
      const x = load();
      const cur = new Set(x.games[appId] ?? []);
      on.has(id) ? cur.delete(id) : cur.add(id);
      x.games[appId] = [...cur];
      save(x);
    };
    return showContextMenu(
      R.createElement(Menu, { label: "Tags" }, data.tags.map((tag) => R.createElement(MenuItem, { key: tag.id, onClick: () => toggle(tag.id), onSelected: () => toggle(tag.id) }, (on.has(tag.id) ? "\u2713  " : "     ") + tag.name.toUpperCase())), R.createElement(MenuItem, { key: "gt-new", onClick: () => openNewTagModal(appId), onSelected: () => openNewTagModal(appId) }, "+  New tag\u2026")),
      anchor,
      { bForcePopup: true }
    );
  }
  // the action row (Install | spacer | controller + settings buttons) and the Steam nav-node context that wraps it
  function bpmFindRow(btn) {
    let row = btn.parentElement;
    for (let n = 0; row && n < 8; n++, row = row.parentElement) {
      if (row.children.length >= 3 && row.getBoundingClientRect().width > 800) break;
    }
    if (!row || row.children.length < 3) return null;
    let f = btn[Object.keys(btn).find((k) => k.startsWith("__reactFiber"))];
    for (; f; f = f.return) {
      const ty = f.type;
      const v = f.memoizedProps?.value;
      if (ty && typeof ty === "object" && v && typeof v === "object" && v.m_element === row && typeof v.AddChild === "function") return { row, ctx: ty, node: v };
    }
    return { row, ctx: null, node: null };
  }
  var bpmSeen = { key: "", since: 0 };
  function removeBpmBar(bar) {
    try {
      bar?.__gtRoot?.unmount();
    } catch {
    }
    bar?.remove();
  }
  // true once the element and everything above it is fully opaque (Steam fades the page in)
  function fullyShown(d, el) {
    const w = d.defaultView;
    for (let e = el; e && e !== d.documentElement; e = e.parentElement) {
      if (parseFloat(w.getComputedStyle(e).opacity) < 0.99) return false;
    }
    return true;
  }
  function syncBpm(data) {
    const d = bpmDoc();
    if (!d) return;
    let bar = d.getElementById(BPM_BAR_ID);
    if (bar && (!bar.__btn?.isConnected || !bar.isConnected)) {
      removeBpmBar(bar);
      bar = null;
    }
    const btn = bar?.__btn ?? bpmMainButton(d);
    const appId = btn ? bpmAppId(btn) : null;
    if (!btn || !appId) {
      removeBpmBar(bar);
      bpmSeen = { key: "", since: 0 };
      return;
    }
    const own = new Set(data.games[appId] ?? []);
    const tags = data.tags.filter((t) => own.has(t.id));
    const sig = appId + "|" + tags.map((t) => t.id + t.name + t.color).join(",");
    if (bar?.dataset.sig === sig) return;
    // the bar lives inside the page's own action row, so it fades in together with the page and needs no extra wait
    const key = String(appId);
    if (bpmSeen.key !== key) bpmSeen = { key, since: Date.now() };
    removeBpmBar(bar);
    const found = bpmFindRow(btn);
    if (!found) return;
    const { row, ctx, node } = found;
    bar = d.createElement("div");
    bar.id = BPM_BAR_ID;
    bar.dataset.sig = sig;
    bar.__btn = btn;
    bar.style.cssText = "display:flex;align-items:center;justify-content:flex-end;gap:8px;flex:0 0 auto;margin:0 16px 0 auto";
    const st = d.createElement("style");
    st.textContent = BPM_CSS;
    bar.append(st);
    tags.forEach((t) => bar.append(makeChip(t, d)));
    const host = d.createElement("div");
    bar.append(host);
    row.insertBefore(bar, row.lastElementChild);
    const R = window.SP_REACT;
    const Foc = window.MILLENNIUM_API.Focusable;
    const open = () => openBpmTagMenu(d, appId, host);
    const pill = R.createElement("div", { style: { background: "rgba(255,255,255,.14)", color: "#fff", border: "1px solid rgba(255,255,255,.35)", borderRadius: 999, padding: "6px 18px", fontSize: 14, fontWeight: 700, letterSpacing: ".04em", cursor: "pointer", boxShadow: "0 2px 6px rgba(0,0,0,.45)" } }, "+ Tag");
    const root = window.SP_REACTDOM.createRoot(host);
    // The Focusable has to register with Steam's gamepad navigation tree, so it is rendered under the same nav-node context as the Install row.
    const focusable = Foc ? R.createElement(Foc, { className: "game-tags-bpm-focus", onActivate: open, onClick: open, onOKActionDescription: "Tags", style: { borderRadius: 999 } }, pill) : pill;
    root.render(ctx && node ? R.createElement(ctx, { value: node }, focusable) : focusable);
    bar.__gtRoot = root;
  }
  var dirty = true;
  window.addEventListener("game-tags:changed", () => dirty = true);
  function sync() {
    const data = load();
    for (const d of allDocs()) {
      decorateLibrary(d, data);
      try {
        tagFilterPane(d);
      } catch {
      }
    }
    try {
      syncBpm(data);
    } catch (e) {
      console.warn("Game Tags: Big Picture bar failed", e);
    }
    const appId = currentAppId();
    const row = findTarget();
    const existing = allDocs().map((d) => d.getElementById(BAR_ID)).find(Boolean) ?? null;
    if (appId === null) {
      existing?.remove();
      closePopover();
      return;
    }
    if (!row) return;
    const fresh = existing && existing.dataset.appId === String(appId) && existing.parentElement === row && !dirty;
    if (fresh) return;
    existing?.remove();
    row.append(buildBar(appId));
    dirty = false;
  }
  var timer;
  var bpmTimer;
  function start() {
    stop();
    timer = window.setInterval(sync, 500);
    bpmTimer = window.setInterval(() => {
      try {
        syncBpm(load());
      } catch {
      }
    }, 150);
    sync();
  }
  function stop() {
    if (timer) clearInterval(timer);
    if (bpmTimer) clearInterval(bpmTimer);
    allDocs().forEach((d) => {
      d.getElementById(BAR_ID)?.remove();
      d.getElementById("game-tags-bpm-bar")?.remove();
      d.querySelectorAll("." + LIB_CLASS).forEach((e) => e.remove());
      removeTagFilterUi(d);
    });
    try {
      for (const k of [libraryFilter(), searchFilter()]) if (k?.m_filterSpec?.[FILTER_KEY]) k.m_filterSpec[FILTER_KEY] = 0;
    } catch {
    }
    closePopover();
  }
  var { DialogControlsSection, DialogControlsSectionHeader, Field, TextField, DialogButton, DialogButtonPrimary } = window.MILLENNIUM_API;
  var chipStyle = (color) => ({
    background: color,
    color: "#fff",
    borderRadius: 10,
    padding: "2px 10px",
    fontSize: 12,
    fontWeight: 600,
    textShadow: "0 1px 1px rgba(0,0,0,.35)"
  });
  var SettingsContent = () => {
    const [data, setData] = useState(load());
    const [name, setName] = useState("");
    const [confirming, setConfirming] = useState(null);
    const commit = (d) => {
      save(d);
      setData(load());
    };
    const patchTag = (id, patch) => commit({ ...data, tags: data.tags.map((x) => x.id === id ? { ...x, ...patch } : x) });
    const removeTag = (id) => {
      setConfirming(null);
      commit({
        tags: data.tags.filter((x) => x.id !== id),
        games: Object.fromEntries(Object.entries(data.games).map(([k, v]) => [k, v.filter((t) => t !== id)]))
      });
    };
    const addTag = () => {
      if (!name.trim()) return;
      commit({ ...data, tags: [...data.tags, { id: newTagId(name), name: name.trim(), color: "#7e57c2" }] });
      setName("");
    };
    const used = (id) => Object.values(data.games).filter((v) => v.includes(id)).length;
    return /* @__PURE__ */ window.SP_REACT.createElement(DialogControlsSection, null, /* @__PURE__ */ window.SP_REACT.createElement(DialogControlsSectionHeader, null, "Tags"), data.tags.map((t) => /* @__PURE__ */ window.SP_REACT.createElement(Field, { key: t.id, label: /* @__PURE__ */ window.SP_REACT.createElement("span", { style: chipStyle(t.color) }, t.name || "Unnamed"), description: `${used(t.id)} game${used(t.id) === 1 ? "" : "s"}`, bottomSeparator: "standard" }, /* @__PURE__ */ window.SP_REACT.createElement("div", { style: { display: "flex", alignItems: "center", gap: 8 } }, /* @__PURE__ */ window.SP_REACT.createElement(TextField, { value: t.name, onChange: (e) => patchTag(t.id, { name: e.target.value }) }), /* @__PURE__ */ window.SP_REACT.createElement(
      "input",
      {
        type: "color",
        title: "Tag color",
        value: t.color,
        onChange: (e) => patchTag(t.id, { color: e.target.value }),
        style: { width: 34, height: 34, padding: 0, border: "none", background: "transparent", cursor: "pointer", flex: "0 0 auto" }
      }
    ), /* @__PURE__ */ window.SP_REACT.createElement(
      DialogButton,
      {
        style: { width: "auto", minWidth: 90, flex: "0 0 auto" },
        onClick: () => {
          if (confirming === t.id) return removeTag(t.id);
          setConfirming(t.id);
          setTimeout(() => setConfirming((c) => c === t.id ? null : c), 3e3);
        }
      },
      confirming === t.id ? "Confirm?" : "Delete"
    )))), /* @__PURE__ */ window.SP_REACT.createElement(Field, { label: "New tag", description: "Created tags can be assigned from a game's page or its right-click menu." }, /* @__PURE__ */ window.SP_REACT.createElement("div", { style: { display: "flex", alignItems: "center", gap: 8 } }, /* @__PURE__ */ window.SP_REACT.createElement(TextField, { value: name, placeholder: "Tag name", onChange: (e) => setName(e.target.value) }), /* @__PURE__ */ window.SP_REACT.createElement(DialogButtonPrimary, { style: { width: "auto", minWidth: 90, flex: "0 0 auto" }, onClick: addTag }, "Add"))));
  };
  var { afterPatch, findModuleByExport, findInReactTree, findInTree, fakeRenderComponent, MenuItem, MenuGroup, MenuSeparator } = window.MILLENNIUM_API;
  var isPropertiesMenuItem = (node) => {
    const selected = node?.props?.onSelected?.toString?.() ?? node?.onSelected?.toString?.() ?? "";
    return selected.includes("AppProperties");
  };
  var isAppContextMenu = (items) => {
    if (!Array.isArray(items) || !items.length) return false;
    return Boolean(findInReactTree(items, (node) => isPropertiesMenuItem(node) || Boolean(node?.app?.appid)));
  };
  var findContextMenuAppId = (tree, owner) => {
    if (owner?.pendingProps?.overview?.appid) return owner.pendingProps.overview.appid;
    const found = findInTree(tree, (node) => node?.app?.appid || node?.overview?.appid, { walkable: ["props", "children", "_owner", "pendingProps"] });
    return found?.app?.appid ?? found?.overview?.appid;
  };
  // Steam's "Add to" and "Remove from" submenus become one "Collections" submenu that works like Tags: collections the game
  // is not in add it on click, collections it is already in are greyed with a red X that removes it. Steam's own menu items
  // (and their add/remove actions, which also cover a multi-selection) are reused, so nothing about collections is redone here.
  var COLLECTIONS_KEY = "game-tags-collections";
  var collectionsCss = () => cssFor("contextMenuItem", "contextMenuContents", (c) => c + ":has(.gt-applied), " + c + ":has(.gt-applied):hover, " + c + ":has(.gt-applied):focus, " + c + ":has(.gt-applied).Focused") + " { background: transparent !important; box-shadow: none !important; outline: none !important; } " + cssFor("contextMenuItem", "contextMenuContents", (c) => c + ":has(.gt-applied)") + " { pointer-events: none !important; cursor: default !important; } .gt-xwrap, .tool-tip-source:has(> .gt-x) { margin-left: -20px; margin-right: 6px; flex: 0 0 14px; } .gt-x { transition: background-color 0.12s, transform 0.12s; } .gt-x:hover { background: #ff6b63 !important; transform: scale(1.12); }";
  var menuKids = (el) => {
    const c = el?.props?.children;
    return Array.isArray(c) ? c : c ? [c] : [];
  };
  var combineCollectionMenus = (menuItems) => {
    if (!MenuGroup || !Array.isArray(menuItems) || menuItems.some((item) => item?.key === COLLECTIONS_KEY)) return false;
    const addIndex = menuItems.findIndex((el) => menuKids(el).some((k) => k?.key === "add-all-to-new"));
    if (addIndex === -1) return false;
    const removeIndex = menuItems.findIndex((el) => menuKids(el).some((k) => String(k?.key ?? "").startsWith("remove-from-")));
    const removers = new Map();
    if (removeIndex !== -1) menuKids(menuItems[removeIndex]).forEach((k) => {
      const key = String(k?.key ?? "");
      if (key.startsWith("remove-from-")) removers.set(key.slice("remove-from-".length), k);
    });
    const h = window.SP_REACT.createElement;
    const ToolTip = getToolTip();
    const children = menuKids(menuItems[addIndex]).map((item) => {
      const key = String(item?.key ?? "");
      if (!key.startsWith("add-to-")) return item; // the separator and "New collection..."
      const id = key.slice("add-to-".length);
      const remover = removers.get(id);
      if (!remover) return window.SP_REACT.cloneElement(item, { key: "collection-" + id });
      // already in this collection. With several games selected and only some of them in it, the name still adds the rest.
      const canAdd = !item.props.disabled;
      let removed = false;
      const remove = () => {
        if (removed) return;
        removed = true;
        remover.props.onSelected?.();
      };
      const btn = h(
        "span",
        {
          className: "gt-x",
          onMouseDown: remove,
          onPointerDown: remove,
          onClick: remove,
          style: { position: "relative", display: "block", width: 14, height: 14, borderRadius: 4, background: "#e53935", flex: "0 0 14px", cursor: "pointer", pointerEvents: "auto", boxSizing: "border-box" }
        },
        h("svg", { width: 8, height: 8, viewBox: "0 0 10 10", style: { position: "absolute", left: 3, top: 3, width: 8, height: 8, margin: 0, padding: 0, display: "block", pointerEvents: "none" } }, h("path", { d: "M2 2L8 8M8 2L2 8", stroke: "#fff", strokeWidth: 1.6, strokeLinecap: "round", fill: "none" }))
      );
      const x = ToolTip ? h(ToolTip, { toolTipContent: "Remove from collection", direction: "left" }, btn) : h("span", { className: "gt-xwrap", title: "Remove from collection", style: { display: "flex" } }, btn);
      return window.SP_REACT.cloneElement(
        item,
        { key: "collection-" + id, disabled: false, onSelected: canAdd ? item.props.onSelected : () => {
        } },
        h("span", { className: canAdd ? void 0 : "gt-applied", onClick: canAdd ? void 0 : (e) => {
          if (!e.target?.closest?.(".gt-x")) e.stopPropagation();
        }, style: { display: "flex", alignItems: "center", justifyContent: "flex-start", gap: 0, width: "100%", paddingLeft: 8, boxSizing: "border-box" } }, x, h("span", { style: canAdd ? void 0 : { opacity: 0.4, pointerEvents: "none" } }, item.props.children), canAdd ? null : h("style", null, collectionsCss()))
      );
    });
    const label = window.LocalizationManager?.LocalizeString?.("#Menu_Collections") || "Collections";
    const group = h(MenuGroup, { key: COLLECTIONS_KEY, label }, children);
    // take out Steam's two submenus (the later one first so the earlier index stays right), then put Collections
    // right under Manage, or where "Add to" was if Manage isn't there (kiosk mode)
    [addIndex, removeIndex].filter((i) => i !== -1).sort((a, b) => b - a).forEach((i) => menuItems.splice(i, 1));
    const manageLabel = window.LocalizationManager?.LocalizeString?.("#GameAction_Manage") || "Manage";
    const manageIndex = menuItems.findIndex((el) => el?.props?.label === manageLabel);
    menuItems.splice(manageIndex !== -1 ? manageIndex + 1 : Math.min(addIndex, menuItems.length), 0, group);
    return true;
  };
  var insertTagsMenuItem = (menuItems, appid) => {
    let combined = false;
    try {
      combined = combineCollectionMenus(menuItems);
    } catch (e) {
      console.warn("Game Tags: could not combine collection menus", e);
    }
    return insertTagsOnly(menuItems, appid) || combined;
  };
  var findSteamNewCollection = (menuItems) => {
    for (const el of menuItems) {
      const kids = menuKids(el);
      const i = kids.findIndex((k) => k?.key === "add-all-to-new");
      if (i !== -1) {
        const prev = kids[i - 1];
        const isSep = prev && !String(prev.key ?? "").startsWith("add-to-") && !String(prev.key ?? "").startsWith("collection-");
        return { item: kids[i], sep: isSep ? prev : null };
      }
    }
    return { item: null, sep: null };
  };
  function NewTagModal({ appid, closeModal }) {
    const R = window.SP_REACT;
    const { ConfirmModal, TextField } = window.MILLENNIUM_API;
    const [name, setName] = R.useState("");
    const create = () => {
      const n = name.trim();
      if (!n) return false;
      const d = load();
      const tag = { id: newTagId(n), name: n, color: "#7e57c2" };
      d.tags.push(tag);
      if (appid != null) d.games[appid] = [...d.games[appid] ?? [], tag.id];
      save(d);
      return true;
    };
    return R.createElement(
      ConfirmModal,
      { strTitle: "Create a new tag", strOKButtonText: "Create", bOKDisabled: !name.trim(), onOK: create, onCancel: () => {
      }, closeModal },
      R.createElement(TextField, { label: "Tag name", value: name, focusOnMount: true, onChange: (e) => setName(e.target.value), onKeyDown: (e) => {
        if (e.key === "Enter" && create()) closeModal?.();
      } })
    );
  }
  function openNewTagModal(appid) {
    const { showModal } = window.MILLENNIUM_API;
    if (!showModal) return;
    const docs = allDocs();
    const target = docs.find((d) => d !== document && d.querySelector("#game-tags-filter-btn, " + sel("LibraryItemBox", "Landscape"))) ?? docs.find((d) => d !== document && d.hasFocus?.()) ?? document;
    // Let the context menu finish closing first, otherwise the modal can open behind it or lose focus.
    setTimeout(() => showModal(window.SP_REACT.createElement(NewTagModal, { appid }), target.defaultView, { strTitle: "Create a new tag", bNeverPopOut: true }), 0);
  }
  var insertTagsOnly = (menuItems, appid) => {
    if (!MenuGroup || !MenuItem || !appid) return false;
    // Steam reuses the same items array between menus, so drop a group left over from another game and rebuild it for this one.
    for (let i = menuItems.length - 1; i >= 0; i--) if (menuItems[i]?.key === "game-tags-group") menuItems.splice(i, 1);
    const data = load();
    const on = new Set(data.games[appid] ?? []);
    const h = window.SP_REACT.createElement;
    const addToGame = (tagId) => {
      const d = load();
      const cur = d.games[appid] ?? [];
      if (cur.includes(tagId)) return;
      d.games[appid] = [...cur, tagId];
      save(d);
    };
    const removeFromGame = (tagId) => {
      const d = load();
      d.games[appid] = (d.games[appid] ?? []).filter((x) => x !== tagId);
      save(d);
    };
    // Applied tags: name greyed and inert, only the red X is live. Removal fires on mousedown/click (idempotent) because the
    // menu item may swallow one of them; the click still bubbles so the menu closes.
    const ToolTip = getToolTip();
    const xButton = (tagId) => {
      const btn = h(
        "span",
        {
          className: "gt-x",
          onMouseDown: () => removeFromGame(tagId),
          onPointerDown: () => removeFromGame(tagId),
          onClick: () => removeFromGame(tagId),
          style: { position: "relative", display: "block", width: 14, height: 14, borderRadius: 4, background: "#e53935", flex: "0 0 14px", cursor: "pointer", pointerEvents: "auto", boxSizing: "border-box" }
        },
        h("svg", { width: 8, height: 8, viewBox: "0 0 10 10", style: { position: "absolute", left: 3, top: 3, width: 8, height: 8, margin: 0, padding: 0, display: "block", pointerEvents: "none" } }, h("path", { d: "M2 2L8 8M8 2L2 8", stroke: "#fff", strokeWidth: 1.6, strokeLinecap: "round", fill: "none" }))
      );
      return ToolTip ? h(ToolTip, { toolTipContent: "Remove tag", direction: "left" }, btn) : h("span", { className: "gt-xwrap", title: "Remove tag", style: { display: "flex" } }, btn);
    };
    // Applied tags have no hover/focus highlight: the item is inert, only the X inside it is interactive.
    const inertCss = cssFor("contextMenuItem", "contextMenuContents", (c) => c + ":has(.gt-applied), " + c + ":has(.gt-applied):hover, " + c + ":has(.gt-applied):focus, " + c + ":has(.gt-applied).Focused") + " { background: transparent !important; box-shadow: none !important; outline: none !important; } " + cssFor("contextMenuItem", "contextMenuContents", (c) => c + ":has(.gt-applied)") + " { pointer-events: none !important; cursor: default !important; } .gt-xwrap, .tool-tip-source:has(> .gt-x) { margin-left: -20px; margin-right: 6px; flex: 0 0 14px; } .gt-x { transition: background-color 0.12s, transform 0.12s; } .gt-x:hover { background: #ff6b63 !important; transform: scale(1.12); }";
    // Divider + "New tag…" at the bottom, like Steam's Collections submenu (its own separator/item are reused when present).
    const steamNew = findSteamNewCollection(menuItems);
    const openNewTag = () => openNewTagModal(appid);
    const newTagLabel = h("span", { style: { display: "flex", justifyContent: "center", width: "100%" } }, h("span", { style: { position: "relative" } }, h("span", { style: { position: "absolute", right: "100%", marginRight: 8, top: "50%", transform: "translateY(-50%)", opacity: 0.6, fontSize: "1.15em", lineHeight: 1 } }, "+"), "New tag…"));
    const tail = [
      steamNew.sep ? window.SP_REACT.cloneElement(steamNew.sep, { key: "game-tags-sep" }) : MenuSeparator ? h(MenuSeparator, { key: "game-tags-sep" }) : null,
      steamNew.item ? window.SP_REACT.cloneElement(steamNew.item, { key: "game-tags-new", onSelected: openNewTag, onClick: void 0, disabled: false }, newTagLabel) : h(MenuItem, { key: "game-tags-new", onClick: openNewTag, onSelected: openNewTag }, newTagLabel)
    ];
    const group = h(MenuGroup, { key: "game-tags-group", label: "Tags" }, [...data.tags.map((tag) => h(
      MenuItem,
      {
        key: tag.id,
        onClick: () => {
          addToGame(tag.id);
        },
        onSelected: () => {
          addToGame(tag.id);
        }
      },
      h("span", { className: on.has(tag.id) ? "gt-applied" : void 0, onClick: on.has(tag.id) ? (e) => { if (!e.target?.closest?.(".gt-x")) e.stopPropagation(); } : void 0, style: { display: "flex", alignItems: "center", justifyContent: "flex-start", gap: 0, width: "100%", paddingLeft: 8, boxSizing: "border-box" } }, on.has(tag.id) ? xButton(tag.id) : null, h("span", { style: on.has(tag.id) ? { opacity: 0.4, pointerEvents: "none", textTransform: "uppercase" } : { textTransform: "uppercase" } }, tag.name), on.has(tag.id) ? h("style", null, inertCss) : null)
    )), ...tail]);
    // Above Easy SteamGrid when it is already in the menu, otherwise above Properties.
    const gridIndex = menuItems.findIndex((item) => item?.key === "easygrid-group");
    const propsIndex = gridIndex !== -1 ? gridIndex : menuItems.findIndex((item) => Boolean(findInReactTree([item], isPropertiesMenuItem)));
    if (propsIndex === -1) menuItems.push(group);
    else menuItems.splice(propsIndex, 0, group);
    return true;
  };
  function patchLibraryContextMenu() {
    const noop = { unpatch: () => {
    } };
    const module = findModuleByExport((exp) => exp?.toString && exp.toString().includes("().LibraryContextMenu"));
    const component = Object.values(module ?? {}).find((s) => s?.toString?.().includes("navigator:"));
    const LibraryContextMenu = component ? fakeRenderComponent(component)?.type : null;
    if (!LibraryContextMenu?.prototype?.render) {
      console.warn("Game Tags: could not find LibraryContextMenu; right-click menu disabled");
      return noop;
    }
    let innerPatch = null;
    const outerPatch = afterPatch(LibraryContextMenu.prototype, "render", (_args, rendered) => {
      if (!innerPatch) {
        innerPatch = afterPatch(rendered, "type", (_typeArgs, typeRet) => {
          if (typeRet?.type?.prototype?.render) {
            afterPatch(typeRet.type.prototype, "render", (_a, renderRet) => {
              let menuItems = renderRet?.props?.children?.[0];
              if (!isAppContextMenu(menuItems) && isAppContextMenu(renderRet?.props?.children)) menuItems = renderRet.props.children;
              if (isAppContextMenu(menuItems)) {
                const appid = findContextMenuAppId(renderRet, renderRet?._owner);
                if (appid) insertTagsMenuItem(menuItems, appid);
              }
              return renderRet;
            });
            afterPatch(typeRet.type.prototype, "shouldComponentUpdate", ([nextProps], shouldUpdate) => {
              const menuItems = nextProps?.children;
              if (isAppContextMenu(menuItems)) {
                const appid = findContextMenuAppId(nextProps, void 0);
                if (appid && insertTagsMenuItem(menuItems, appid)) return true;
              }
              return shouldUpdate;
            });
          }
          return typeRet;
        });
      } else if (Array.isArray(rendered?.props?.children)) {
        const appid = findContextMenuAppId(rendered, rendered?._owner);
        if (appid) insertTagsMenuItem(rendered.props.children, appid);
      }
      return rendered;
    });
    return {
      unpatch: () => {
        outerPatch?.unpatch?.();
        innerPatch?.unpatch?.();
      }
    };
  }
  var index_default = definePlugin(() => {
    console.log("Game Tags loaded");
    start();
    window.__gameTagsCtx__?.unpatch();
    window.__gameTagsCtx__ = patchLibraryContextMenu();
    return {
      title: "Game Tags",
      icon: null,
      onDismount() {
        stop();
        window.__gameTagsCtx__?.unpatch();
      },
      content: /* @__PURE__ */ window.SP_REACT.createElement(SettingsContent, null)
    };
  });
  return __toCommonJS(index_exports);
})();

exports.default = __gt.default; return exports;
})({}, window.MILLENNIUM_API);
 return millennium_main; };
function ExecutePluginModule() {
    let MillenniumStore = window.MILLENNIUM_PLUGIN_SETTINGS_STORE[pluginName];
    function OnPluginConfigChange(key, __, value) {
        if (key in MillenniumStore.settingsStore) {
            MillenniumStore.ignoreProxyFlag = true;
            MillenniumStore.settingsStore[key] = value;
            MillenniumStore.ignoreProxyFlag = false;
        }
    }
    /** Expose the OnPluginConfigChange so it can be called externally */
    MillenniumStore.OnPluginConfigChange = OnPluginConfigChange;
    MILLENNIUM_BACKEND_IPC.postMessage(0, { pluginName: pluginName, methodName: '__builtins__.__millennium_plugin_settings_parser__' }).then(async (response) => {
        /**
         * __millennium_plugin_settings_parser__ will return false if the plugin has no settings.
         * If the plugin has settings, it will return a base64 encoded string.
         * The string is then decoded and parsed into an object.
         */
        if (typeof response.returnValue === 'string') {
            MillenniumStore.ignoreProxyFlag = true;
            /** Initialize the settings store from the settings returned from the backend. */
            MillenniumStore.settingsStore = MillenniumStore.DefinePluginSetting(Object.fromEntries(JSON.parse(atob(response.returnValue)).map((item) => [item.functionName, item])));
            MillenniumStore.ignoreProxyFlag = false;
        }
        /** @ts-ignore: call the plugin main after the settings have been parsed. This prevent plugin settings from being undefined at top level. */
        let PluginModule = PluginEntryPointMain();
        /** Assign the plugin on plugin list. */
        Object.assign(window.PLUGIN_LIST[pluginName], {
            ...PluginModule,
            __millennium_internal_plugin_name_do_not_use_or_change__: pluginName,
        });
        /** Run the rolled up plugins default exported function */
        let pluginProps = await PluginModule.default();
        function isValidSidebarNavComponent(obj) {
            return obj && obj.title !== undefined && obj.icon !== undefined && obj.content !== undefined;
        }
        if (pluginProps && isValidSidebarNavComponent(pluginProps)) {
            window.MILLENNIUM_SIDEBAR_NAVIGATION_PANELS[pluginName] = pluginProps;
        }
        else {
            console.warn(`Plugin ${pluginName} does not contain proper SidebarNavigation props and therefor can't be mounted by Millennium. Please ensure it has a title, icon, and content.`);
            return;
        }
        /** If the current module is a client module, post message id=1 which calls the front_end_loaded method on the backend. */
        if (MILLENNIUM_IS_CLIENT_MODULE) {
            MILLENNIUM_BACKEND_IPC.postMessage(1, { pluginName: pluginName });
        }
    });
}
ExecutePluginModule()