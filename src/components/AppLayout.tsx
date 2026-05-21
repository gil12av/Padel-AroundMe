import { useMemo, useState } from "react";
import { Outlet, useLocation, Link } from "react-router-dom";
import {
  Home,
  Map,
  LayoutGrid,
  PanelRightClose,
  PanelRight,
  MapPinned,
  CirclePlus,
  Wand2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { isOverlayEditorEnabled } from "@/data/club-overlay";

const BASE_NAV_ITEMS = [
  { path: "/", label: "בית", icon: Home },
  { path: "/map", label: "מפה", icon: Map },
  { path: "/clubs", label: "מועדונים", icon: LayoutGrid },
  { path: "/admin/add-club", label: "הוספת מועדון", icon: CirclePlus },
];

const DEV_NAV_ITEMS = [
  { path: "/dev/enrich", label: "העשרת מידע", icon: Wand2 },
];

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const navItems = useMemo(() => {
    return isOverlayEditorEnabled()
      ? [...BASE_NAV_ITEMS, ...DEV_NAV_ITEMS]
      : BASE_NAV_ITEMS;
  }, []);

  return (
    <div className="flex h-screen flex-col overflow-hidden md:flex-row">
      <aside
        className={cn(
          "order-2 flex border-t border-border bg-sidebar transition-all duration-200 md:order-none md:flex-col md:border-e md:border-t-0",
          collapsed ? "md:w-16" : "md:w-64",
        )}
      >
        <div className="hidden h-14 items-center gap-2 border-b border-border px-4 md:flex">
          <MapPinned className="h-5 w-5 shrink-0 text-primary" />
          {!collapsed && (
            <span className="text-sm font-semibold tracking-tight text-foreground">פאדל Around Me</span>
          )}
        </div>

        <nav
          className={cn(
            "grid flex-1 gap-1 p-1.5 md:block md:space-y-1 md:p-2",
            navItems.length === 5 ? "grid-cols-5" : "grid-cols-4",
          )}
        >
          {navItems.map((item) => {
            const isActive =
              item.path === "/"
                ? location.pathname === "/"
                : location.pathname === item.path ||
                  (item.path !== "/admin/add-club" && location.pathname.startsWith(`${item.path}/`));

            const link = (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 rounded-md px-2 py-2 text-center text-[11px] font-medium transition-colors md:flex-row md:justify-start md:gap-3 md:px-3 md:text-sm",
                  isActive
                    ? "bg-sidebar-accent text-primary"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span className={cn(collapsed && "md:hidden")}>{item.label}</span>
              </Link>
            );

            if (collapsed) {
              return (
                <Tooltip key={item.path} delayDuration={0}>
                  <TooltipTrigger asChild>{link}</TooltipTrigger>
                  <TooltipContent side="left">{item.label}</TooltipContent>
                </Tooltip>
              );
            }
            return link;
          })}
        </nav>

        <div className="hidden border-t border-border p-2 md:block">
          <Button
            variant="ghost"
            size="icon"
            className="w-full text-sidebar-foreground"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "הרחבת תפריט" : "כיווץ תפריט"}
          >
            {collapsed ? <PanelRight className="h-4 w-4" /> : <PanelRightClose className="h-4 w-4" />}
          </Button>
        </div>
      </aside>

      <main className="order-1 flex-1 overflow-auto md:order-none">
        <Outlet />
      </main>
    </div>
  );
}
