import type React from "react";
import {
  BarChart3, Boxes, Factory, Fish, FlaskConical, Headset, IndianRupee, LayoutDashboard, LucideIcon,
  Scale, Settings, ShieldCheck, Ship, ShoppingCart, Snowflake, Users, Warehouse, FolderOpen,
} from "lucide-react";

/**
 * One color and one icon per module. The color appears only where it helps people find
 * their way: the module icon, page icon, active menu item, active tab and primary button.
 * `color` is the strong shade (passes 4.5:1 on white), `tint` the soft background behind icons.
 *
 * `names` lists every MenuName the menu API may send for the module (matched without case
 * or spaces), and `path` is the URL segment of its routes (/v3/<path>/<page>).
 */
export interface ModuleDef {
  key: string;
  label: string;
  path: string;
  group: "Overview" | "Operations" | "Commercial" | "Organisation";
  icon: LucideIcon;
  color: string;
  tint: string;
  names: string[];
}

export const MODULES: ModuleDef[] = [
  { key: "home", label: "Dashboard", path: "", group: "Overview", icon: LayoutDashboard, color: "#0B4F6C", tint: "#E6F1F5", names: ["dashboard", "home"] },
  { key: "analytics", label: "Analytics", path: "Analytics", group: "Overview", icon: BarChart3, color: "#1D4ED8", tint: "#EFF4FF", names: ["analytics"] },
  { key: "purchase", label: "Purchase", path: "Purchase", group: "Operations", icon: ShoppingCart, color: "#0F766E", tint: "#E6F6F4", names: ["purchase"] },
  { key: "preprocessing", label: "Pre-Processing", path: "PreProcessing", group: "Operations", icon: Fish, color: "#0369A1", tint: "#E8F4FB", names: ["preprocessing", "pre-processing"] },
  { key: "production", label: "Production", path: "Production", group: "Operations", icon: Factory, color: "#4338CA", tint: "#EEF0FC", names: ["production"] },
  { key: "coldstore", label: "Cold Store", path: "ColdStore", group: "Operations", icon: Snowflake, color: "#6D28D9", tint: "#F3EEFD", names: ["coldstore", "cold store"] },
  { key: "qc", label: "Quality Control", path: "QualityControl", group: "Operations", icon: ShieldCheck, color: "#15803D", tint: "#E9F7EE", names: ["qualitycontrol", "quality control", "qc"] },
  { key: "development", label: "Development", path: "Development", group: "Operations", icon: FlaskConical, color: "#0E7490", tint: "#E7F6F9", names: ["development"] },
  { key: "sales", label: "Sales and Export", path: "Sales", group: "Commercial", icon: Ship, color: "#C2410C", tint: "#FDF0E9", names: ["sales", "export"] },
  { key: "inventory", label: "Inventory", path: "Inventory", group: "Commercial", icon: Boxes, color: "#BE123C", tint: "#FCEBEF", names: ["inventory"] },
  { key: "store", label: "Store", path: "Store", group: "Commercial", icon: Warehouse, color: "#9F1239", tint: "#FBEAEE", names: ["store", "stores"] },
  { key: "antidumping", label: "Anti-Dumping", path: "AntiDumping", group: "Commercial", icon: Scale, color: "#7C2D12", tint: "#F8EEE9", names: ["antidumping", "anti dumping"] },
  { key: "accounts", label: "Accounts", path: "Accounts", group: "Commercial", icon: IndianRupee, color: "#A16207", tint: "#FBF4E2", names: ["accounts", "account"] },
  { key: "hr", label: "HR", path: "Hrm", group: "Organisation", icon: Users, color: "#BE185D", tint: "#FCEBF3", names: ["hrm", "hr", "human resources"] },
  { key: "helpdesk", label: "Help Desk", path: "HelpDesk", group: "Organisation", icon: Headset, color: "#A21CAF", tint: "#F9EBFB", names: ["helpdesk", "help desk", "tickets"] },
  { key: "admin", label: "Settings", path: "Admin", group: "Organisation", icon: Settings, color: "#475467", tint: "#F2F4F7", names: ["admin", "settings", "users", "sadmin"] },
];

/** Used for menu entries the catalog doesn't know yet: neutral, never breaks the menu. */
export const FALLBACK_MODULE: Omit<ModuleDef, "key" | "label" | "path" | "names"> = {
  group: "Organisation", icon: FolderOpen, color: "#475467", tint: "#F2F4F7",
};

export const GROUPS: ModuleDef["group"][] = ["Overview", "Operations", "Commercial", "Organisation"];

export const norm = (s?: string | null) => (s || "").toLowerCase().replace(/[\s_-]+/g, "");

/** Find the module for a menu name ("Quality Control") or URL segment ("QualityControl"). */
export function findModule(nameOrPath?: string | null): ModuleDef | undefined {
  const n = norm(nameOrPath);
  if (!n) return undefined;
  return MODULES.find((m) => norm(m.path) === n || m.names.some((x) => norm(x) === n));
}

/** CSS variables that recolor buttons, tabs and focus rings for the current module. */
export const accentVars = (m?: Pick<ModuleDef, "color" | "tint">): React.CSSProperties =>
  ({ "--aq-accent": m?.color ?? "#0B4F6C", "--aq-accent-tint": m?.tint ?? "#E6F1F5" } as React.CSSProperties);
