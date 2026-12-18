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
  var FILTER_BTN_ID = "game-tags-filter-btn";
  var FILTER_PREFIX = "Tag filter";
  var UNTAGGED = "__untagged__";
  var filterCollections = () => {
    try {
      return (collectionStore.userCollections ?? []).filter((c) => String(c.displayName).startsWith(FILTER_PREFIX));
    } catch {
      return [];
    }
  };
  var filterCreatedAt = 0;
  var activeFilterId = null;
  var deleting = false;
  async function deleteFilterCollections() {
    if (deleting) return;
    deleting = true;
    try {
      const ids = new Set(activeFilterId ? [activeFilterId] : []);
      filterCollections().forEach((c) => ids.add(c.id));
      for (const id of ids) {
        const coll = collectionStore.GetCollection(id);
        if (coll) await coll.Delete();
      }
    } catch (e) {
      console.warn("Game Tags: could not remove filter collection", e);
    } finally {
      activeFilterId = null;
      deleting = false;
    }
  }
  function cleanupFilterIfLeft() {
    if (!activeFilterId || deleting || Date.now() - filterCreatedAt < 4e3) return;
    const path = MainWindowBrowserManager?.m_lastLocation?.pathname;
    if (path === "/library/collection/" + activeFilterId) return;
    deleteFilterCollections();
  }
  async function clearFilter(navigateHome) {
    await deleteFilterCollections();
    if (navigateHome) MainWindowBrowserManager.m_history.push("/library/home");
  }
  async function applyFilter(tagId) {
    const data = load();
    const label = tagId === UNTAGGED ? "Untagged" : data.tags.find((t) => t.id === tagId)?.name ?? tagId;
    const apps = (collectionStore.allGamesCollection?.allApps ?? []).filter((app) => {
      const tags = data.games[app.appid] ?? [];
      return tagId === UNTAGGED ? tags.length === 0 : tags.includes(tagId);
    });
    await clearFilter(false);
    const coll = collectionStore.NewUnsavedCollection(`${FILTER_PREFIX}: ${label}`, void 0, []);
    coll.AsDragDropCollection().AddApps(apps);
    await coll.Save();
    filterCreatedAt = Date.now();
    activeFilterId = coll.id;
    MainWindowBrowserManager.m_history.push("/library/collection/" + coll.id);
  }
  function openFilterMenu(anchor) {
    const data = load();
    const count = (id) => (collectionStore.allGamesCollection?.allApps ?? []).filter((a) => (data.games[a.appid] ?? []).includes(id)).length;
    const untagged = (collectionStore.allGamesCollection?.allApps ?? []).filter((a) => !(data.games[a.appid] ?? []).length).length;
    return showContextMenu(
      /* @__PURE__ */ window.SP_REACT.createElement(Menu, { label: "Filter by tag" }, data.tags.map((tag) => /* @__PURE__ */ window.SP_REACT.createElement(MenuItem, { key: tag.id, onClick: () => applyFilter(tag.id) }, tag.name, " (", count(tag.id), ")")), /* @__PURE__ */ window.SP_REACT.createElement(MenuItem, { key: UNTAGGED, onClick: () => applyFilter(UNTAGGED) }, "Untagged (", untagged, ")"), filterCollections().length > 0 && /* @__PURE__ */ window.SP_REACT.createElement(MenuItem, { key: "clear", onClick: () => clearFilter(true) }, "Clear tag filter")),
      anchor,
      { bForcePopup: true }
    );
  }
  function injectFilterButton(d) {
    const adv = d.querySelector(sel("AdvancedSearchContainer", "AdvancedSearchButton"));
    const parent = adv?.parentElement;
    if (!adv || !parent || parent.querySelector("#" + FILTER_BTN_ID)) return;
    // Reuse the native filter button's classes so Steam's own CSS gives the same grey icon that turns white on hover,
    // and render inside Steam's ToolTip component so the tooltip is themed like the native one.
    const strip = (cls) => String(cls ?? "").split(" ").filter((c) => c && c !== "AdvancedSearchContainer" && c !== "AdvancedSearchButton").join(" ");
    const host = d.createElement("div");
    host.id = FILTER_BTN_ID;
    host.className = String(adv.className ?? "");
    host.style.flex = "0 0 32px";
    const R = window.SP_REACT;
    const contClass = adv.classList[0];
    const btnClass = adv.querySelector(sel("AdvancedSearchButton", "AdvancedSearchContainer"))?.classList[0];
    // The native filter pane lives inside its container, so the container stays :hover (highlighted) while it is open.
    // Our menu is a separate popup window, so we freeze the hovered look (read at click time, while the pointer is over
    // the button) onto the button until the menu closes. Works for any theme because it copies the computed hover styles.
    const setOpen = (v) => {
      const p = host.querySelector("path");
      const openClass = findOpenClass(d, contClass, btnClass);
      if (openClass) host.classList.toggle(openClass, v);
      if (!v) {
        host.style.removeProperty("background-color");
        p?.style.removeProperty("fill");
        return;
      }
      const win = d.defaultView;
      const bg = win.getComputedStyle(host).backgroundColor;
      const fill = p ? win.getComputedStyle(p).fill : "";
      if (bg) host.style.setProperty("background-color", bg, "important");
      if (p && fill) p.style.setProperty("fill", fill, "important");
    };
    const onClick = () => {
      setOpen(true);
      const menu = openFilterMenu(host);
      // keep the highlight until Steam reports the menu as hidden (it lives in its own popup window)
      const started = Date.now();
      const watch = setInterval(() => {
        const gone = !menu || menu.m_bVisible === false || Date.now() - started > 3e5;
        if (Date.now() - started < 500 || !gone) return;
        clearInterval(watch);
        setOpen(false);
      }, 60);
    };
    const button = R.createElement(
      "div",
      { className: String(adv.querySelector(sel("AdvancedSearchButton", "AdvancedSearchContainer"))?.className ?? ""), onClick, title: getToolTip() ? void 0 : "Filter by tag" },
      R.createElement("div", null, R.createElement("svg", { viewBox: "-3 -3 30 30" }, R.createElement("path", { d: TAG_ICON_PATH, fillRule: "evenodd" })))
    );
    const ToolTip = getToolTip();
    const root = window.SP_REACTDOM.createRoot(host);
    root.render(ToolTip ? R.createElement(ToolTip, { toolTipContent: "Filter by tag" }, button) : button);
    host.__gtRoot = root;
    adv.after(host);
  }
  // Steam's CSS highlights the native filter icon with the same rule for :hover and for an "open" modifier class on the
  // container. Find that hashed modifier in the stylesheet so our button can reuse it while its menu is open.
  var openClassCache = null;
  function findOpenClass(d, contClass, btnClass) {
    if (openClassCache) return openClassCache;
    if (!contClass || !btnClass) return null;
    const needle = "." + CSS.escape(contClass) + ".";
    const tail = " ." + CSS.escape(btnClass) + " svg path";
    const pick = (s) => {
      let from = 0;
      for (; ; ) {
        const i = s.indexOf(needle, from);
        if (i < 0) return null;
        const rest = s.slice(i + needle.length);
        const j = rest.indexOf(tail);
        const cls = j > 0 ? rest.slice(0, j) : "";
        if (cls && !cls.includes(" ") && !cls.includes(":") && !cls.includes(",") && !cls.includes(".")) return cls;
        from = i + needle.length;
      }
    };
    const walk = (rules) => {
      for (const r of rules) {
        if (r.cssRules && !r.selectorText) {
          const found = walk(r.cssRules);
          if (found) return found;
          continue;
        }
        const s = r.selectorText;
        if (s && s.includes(":hover")) {
          const m = pick(s);
          if (m) return m;
        }
      }
      return null;
    };
    for (const ss of d.styleSheets) {
      try {
        const found = walk(ss.cssRules);
        if (found) return openClassCache = found;
      } catch {
      }
    }
    return null;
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
    try {
      cleanupFilterIfLeft();
    } catch {
    }
    const data = load();
    for (const d of allDocs()) {
      decorateLibrary(d, data);
      try {
        injectFilterButton(d);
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
      const fb = d.getElementById(FILTER_BTN_ID);
      try {
        fb?.__gtRoot?.unmount();
      } catch {
      }
      fb?.remove();
    });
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