import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Bell, ChevronRight, CircleHelp, LogOut, Menu as MenuIcon, Search, Building2 } from "lucide-react";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { brand } from "../theme/brand";
import { FALLBACK_MENU } from "./fallbackMenu";
import { FALLBACK_MODULE, GROUPS, MODULES, ModuleDef, accentVars, findModule, norm } from "../theme/modules";

/* ------------------------------------------------------------------ *
 * Menu contract: unchanged from the previous layout. The menu still   *
 * comes from GET /app/menu (role-filtered on the server), so every    *
 * user keeps exactly the screens their role allows.                   *
 * ------------------------------------------------------------------ */
export interface MenuSub { ID?: number; Name: string; PathUrl: string; Location?: string }
export interface MenuItem { MenuName: string; MenuIcon: string; SubMenu: MenuSub[] }

export function useMenu() {
  return useQuery({
    queryKey: ["menu"],
    queryFn: async () => (await api.get<{ Error: string | null; Data: MenuItem[] }>("/app/menu")).data,
    staleTime: 5 * 60_000,
  });
}

/** Legacy PathUrl "Purchase/create-booking" -> React route "/v3/Purchase/create-booking" */
export const legacyPath = (p: string) => `/v3/${p.replace(/^\/+/, "").replace(/\.php$/, "")}`;

interface NavModule extends ModuleDef { screens: { name: string; path: string }[] }

/** Merge the role-filtered menu with the module catalog (colors, icons, groups). */
function useNavModules(): NavModule[] {
  const menu = useMenu();
  return useMemo(() => {
    const items = menu.data?.Data?.length ? menu.data.Data : (menu.isError || menu.data?.Error ? FALLBACK_MENU : []);
    const out: NavModule[] = [];
    const home = MODULES.find((m) => m.key === "home")!;
    out.push({ ...home, screens: [] });
    for (const it of items) {
      const def = findModule(it.MenuName) || findModule(it.SubMenu?.[0]?.PathUrl?.split("/")[0]);
      const screens = (it.SubMenu || []).map((s) => ({ name: s.Name, path: legacyPath(s.PathUrl) }));
      const existing = def && out.find((o) => o.key === def.key);
      if (existing) { existing.screens.push(...screens); continue; }
      out.push(def
        ? { ...def, screens }
        : { ...FALLBACK_MODULE, key: norm(it.MenuName), label: it.MenuName, path: it.SubMenu?.[0]?.PathUrl?.split("/")[0] || "", names: [it.MenuName], screens });
    }
    return out;
  }, [menu.data, menu.isError]);
}

const initials = (name?: string | null) =>
  (name || "?").trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

/** The module the current URL belongs to: /v3/<path>/... */
export function useActiveModule(mods: NavModule[]): NavModule | undefined {
  const loc = useLocation();
  const seg = loc.pathname.match(/^\/v3\/([^/]+)/)?.[1];
  if (!seg) return mods.find((m) => m.key === "home");
  return mods.find((m) => norm(m.path) === norm(seg)) || mods.find((m) => m.screens.some((s) => loc.pathname.startsWith(s.path)));
}

const BrandMark: React.FC = () => (
  <span className="aq-brand-mark" aria-hidden="true">
    {brand.logoUrl ? <img src={brand.logoUrl} alt="" /> : (
      <svg width="32" height="32" viewBox="0 0 32 32"><path d="M7 19.5c2.3-2.2 4.7-2.2 7 0s4.7 2.2 7 0 3.4-1.6 4-1.2" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" /><path d="M7 13.5c2.3-2.2 4.7-2.2 7 0s4.7 2.2 7 0" fill="none" stroke="#7DD3FC" strokeWidth="2.2" strokeLinecap="round" /></svg>
    )}
  </span>
);

/* ------------------------------- Side menu ------------------------------- */
const SideNav: React.FC<{ mods: NavModule[]; active?: NavModule }> = ({ mods, active }) => {
  const loc = useLocation();
  const { session, logout } = useAuth();
  const [open, setOpen] = useState<string | undefined>(active?.key);
  useEffect(() => { setOpen(active?.key); }, [active?.key]);
  const grouped = GROUPS.map((g) => ({ g, items: mods.filter((m) => m.group === g) })).filter((x) => x.items.length);
  return (
    <aside className="aq-side" aria-label="Main menu">
      <div className="aq-side-top">
        <Link to="/" className="aq-brand" data-testid="brand-home">
          <BrandMark />
          <span><span className="aq-brand-name">{brand.name}</span><br /><span className="aq-brand-tag">{brand.tagline}</span></span>
        </Link>
        <div className="aq-company" data-testid="company-name">
          <Building2 size={18} color="#667085" aria-hidden="true" />
          <div style={{ minWidth: 0 }}><b>{session?.ClientName || "Company"}</b><span>{(session as any)?.UnitName || "All units"}</span></div>
        </div>
      </div>
      <nav className="aq-nav" data-testid="side-nav">
        {grouped.map(({ g, items }) => (
          <div key={g}>
            <div className="aq-nav-group">{g}</div>
            {items.map((m) => {
              const Icon = m.icon;
              const isActive = active?.key === m.key;
              const isOpen = open === m.key && m.screens.length > 0;
              const tile = <span className="aq-nav-tile" style={{ background: m.tint }}><Icon size={16} color={m.color} strokeWidth={2} aria-hidden="true" /></span>;
              if (!m.screens.length) {
                return (
                  <Link key={m.key} to={m.key === "home" ? "/" : `/v3/${m.path}`} className="aq-nav-item" aria-current={isActive ? "page" : undefined} data-testid={`nav-${m.key}`}>
                    {tile}<span className="aq-nav-label">{m.label}</span>
                  </Link>
                );
              }
              return (
                <div key={m.key}>
                  <button type="button" className={`aq-nav-item ${isOpen ? "is-open" : ""}`} aria-expanded={isOpen} onClick={() => setOpen(isOpen ? undefined : m.key)} data-testid={`nav-${m.key}`}>
                    {tile}<span className="aq-nav-label">{m.label}</span>
                    <ChevronRight size={16} className="aq-nav-chev" aria-hidden="true" />
                  </button>
                  {isOpen && (
                    <div className="aq-subnav" style={{ ["--aq-sub-color" as any]: m.color, ["--aq-sub-tint" as any]: m.tint }}>
                      {m.screens.map((s) => (
                        <Link key={s.path} to={s.path} aria-current={loc.pathname === s.path ? "page" : undefined} data-testid={`subnav-${s.path.split("/").pop()}`}>{s.name}</Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="aq-side-foot">
        <span className="aq-avatar" aria-hidden="true">{initials(session?.UserName)}</span>
        <div className="aq-user"><b data-testid="header-user-name">{session?.UserName || "User"}</b><span data-testid="header-user-role">{(session as any)?.RoleName || (String(session?.UserRoleID) === "0" ? "Super Admin" : "User")}</span></div>
        <button type="button" className="aq-icon-btn" style={{ border: 0, width: 36, height: 36 }} aria-label="Sign out" data-testid="menu-logout"
          onClick={() => { logout(); window.location.assign("/auth-login"); }}><LogOut size={18} aria-hidden="true" /></button>
      </div>
    </aside>
  );
};

/* ------------------------- Search any screen (/) ------------------------- */
const ScreenSearch: React.FC<{ mods: NavModule[] }> = ({ mods }) => {
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const ref = useRef<HTMLInputElement>(null);
  const nav = useNavigate();
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName) && !t.isContentEditable) { e.preventDefault(); ref.current?.focus(); }
    };
    document.addEventListener("keydown", h); return () => document.removeEventListener("keydown", h);
  }, []);
  const results = useMemo(() => {
    const n = q.trim().toLowerCase();
    if (!n) return [];
    return mods.flatMap((m) => m.screens.map((s) => ({ ...s, m }))).filter((r) => r.name.toLowerCase().includes(n) || r.m.label.toLowerCase().includes(n)).slice(0, 12);
  }, [q, mods]);
  const go = (path: string) => { setQ(""); nav(path); ref.current?.blur(); };
  return (
    <div className="aq-search">
      <label>
        <Search size={18} color="#667085" aria-hidden="true" />
        <span className="aq-sr">Search screens</span>
        <input ref={ref} value={q} placeholder="Search any screen, e.g. arrival, stock, invoice" data-testid="screen-search"
          onChange={(e) => { setQ(e.target.value); setIdx(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(i + 1, results.length - 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
            if (e.key === "Enter" && results[idx]) go(results[idx].path);
            if (e.key === "Escape") setQ("");
          }} />
        <kbd className="aq-kbd">/</kbd>
      </label>
      {results.length > 0 && (
        <div className="aq-search-results" role="listbox">
          {results.map((r, i) => {
            const Icon = r.m.icon;
            return (
              <a key={r.path} href={r.path} role="option" aria-selected={i === idx} className={i === idx ? "is-active" : ""}
                onMouseDown={(e) => { e.preventDefault(); go(r.path); }}>
                <span className="aq-nav-tile" style={{ background: r.m.tint }}><Icon size={14} color={r.m.color} aria-hidden="true" /></span>
                {r.name}<small>{r.m.label}</small>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
};

/* ------------------------------ Page header ------------------------------ */
/**
 * Same call shape as before (`<PageHeader title location />`), so existing screens need no change.
 * New screens can add a subtitle, an icon override and action buttons.
 */
export const PageHeader: React.FC<{ title: string; location?: string; subtitle?: React.ReactNode; actions?: React.ReactNode; icon?: React.ReactNode }> =
  ({ title, location, subtitle, actions, icon }) => {
    const def = findModule(location);
    const Icon = def?.icon;
    const modPath = def ? (def.key === "home" ? "/" : `/v3/${def.path}`) : undefined;
    return (
      <div className="aq-page-head" data-testid="page-header-wrap">
        <div>
          <ol className="aq-crumbs" aria-label="Breadcrumb">
            <li><Link to="/" aria-label="Dashboard">Home</Link></li>
            {location && <><li aria-hidden="true">›</li><li>{modPath ? <Link to={modPath}>{def?.label || location}</Link> : location}</li></>}
            <li aria-hidden="true">›</li><li aria-current="page" data-testid="breadcum-next">{title}</li>
          </ol>
          <div className="aq-title-row">
            {(icon || Icon) && <span className="aq-title-icon" aria-hidden="true">{icon || (Icon && <Icon size={22} strokeWidth={1.9} />)}</span>}
            <div>
              <h1 className="aq-page-title" id="page-header" data-testid="page-header">{title}</h1>
              {subtitle && <p className="aq-page-sub">{subtitle}</p>}
            </div>
          </div>
        </div>
        {actions && <div className="aq-page-actions">{actions}</div>}
      </div>
    );
  };

/* --------------------------------- Shell --------------------------------- */
export default function AquaLayout() {
  const mods = useNavModules();
  const active = useActiveModule(mods);
  const [sideOpen, setSideOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setSideOpen(false), [loc.pathname]);
  useEffect(() => { document.title = active && active.key !== "home" ? `${active.label} · ${brand.name}` : brand.name; }, [active]);
  return (
    <div id="layout-wrapper" className={`aq-shell ${sideOpen ? "side-open" : ""}`} style={accentVars(active)} data-module={active?.key}>
      <SideNav mods={mods} active={active} />
      <div className="aq-main">
        <header className="aq-top" data-testid="top-header">
          <button type="button" className="aq-icon-btn aq-menu-btn" aria-label="Open menu" onClick={() => setSideOpen((o) => !o)}><MenuIcon size={20} aria-hidden="true" /></button>
          <ScreenSearch mods={mods} />
          <span className="aq-spacer" />
          <button type="button" className="aq-icon-btn aq-top-help" aria-label="Help"><CircleHelp size={20} aria-hidden="true" /></button>
          <button type="button" className="aq-icon-btn" aria-label="Notifications" data-testid="notifications-btn"><Bell size={20} aria-hidden="true" /><span className="aq-dot" /></button>
        </header>
        <main className="aq-content">
          <div className="container-fluid"><div className="alert alert-info mb-3" role="status">Portfolio demo · Fictional records only. Bookings can be edited locally; other modules are read-only. No live database or production account is connected.</div><Outlet /></div>
        </main>
        <footer className="aq-footer">{new Date().getFullYear()} © {brand.footer || brand.name}</footer>
      </div>
    </div>
  );
}
