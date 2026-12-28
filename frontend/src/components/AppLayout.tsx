import {
  FileText,
  LayoutDashboard,
  Menu,
  Pill,
  Settings,
  ShieldAlert,
  Sparkles,
  UserRoundCheck,
  X,
} from "lucide-react";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { NavLink, Outlet } from "react-router";

import Logo from "@/components/Logo";
import { Button } from "@/components/ui/button";

const plannedNavigation = [
  { label: "AI Health Assistant", icon: Sparkles },
  { label: "Interaction Checker", icon: ShieldAlert },
];

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      <div className="flex h-16 items-center border-b border-sidebar-border pr-12 pl-5 lg:pr-5">
        <Logo />
      </div>

      <nav
        className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-3 py-4"
        aria-label="Primary navigation"
      >
        <NavLink
          to="/dashboard"
          end
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded px-3 py-2 text-label-lg transition-colors ${
              isActive
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-muted-foreground hover:bg-surface-low hover:text-foreground"
            }`
          }
        >
          <LayoutDashboard className="size-4 shrink-0" aria-hidden="true" />
          Dashboard
        </NavLink>

        <NavLink
          to="/health-profile"
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded px-3 py-2 text-label-lg transition-colors ${isActive ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-muted-foreground hover:bg-surface-low hover:text-foreground"}`
          }
        >
          <UserRoundCheck className="size-4 shrink-0" aria-hidden="true" />
          Health Profile
        </NavLink>

        <NavLink
          to="/medications"
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded px-3 py-2 text-label-lg transition-colors ${
              isActive
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-muted-foreground hover:bg-surface-low hover:text-foreground"
            }`
          }
        >
          <Pill className="size-4 shrink-0" aria-hidden="true" />
          Medications
        </NavLink>

        <NavLink
          to="/medical-records"
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded px-3 py-2 text-label-lg transition-colors ${
              isActive
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-muted-foreground hover:bg-surface-low hover:text-foreground"
            }`
          }
        >
          <FileText className="size-4 shrink-0" aria-hidden="true" />
          Medical Records
        </NavLink>

        {plannedNavigation.map(({ label, icon: Icon }) => (
          <div
            key={label}
            className="flex items-center gap-3 rounded px-3 py-2 text-label-lg text-muted-foreground"
            aria-disabled="true"
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0 flex-1">{label}</span>
            <span className="text-label-md">Soon</span>
          </div>
        ))}
      </nav>

      <div className="shrink-0 space-y-2 border-t border-sidebar-border p-3">
        <NavLink
          to="/my-account"
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded px-3 py-2 text-label-lg transition-colors ${
              isActive
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-muted-foreground hover:bg-surface-low hover:text-foreground"
            }`
          }
        >
          <Settings className="size-4 shrink-0" aria-hidden="true" />
          My Account
        </NavLink>
      </div>
    </>
  );
}

const AppLayout = ({ title }: { title: string }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex min-h-svh bg-background lg:h-svh lg:overflow-hidden">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:flex lg:h-svh">
        <SidebarContent />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:h-svh lg:overflow-y-auto">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-card px-4 sm:px-6 lg:p-8">
          <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
            <Dialog.Trigger asChild>
              <Button
                variant="outline"
                size="icon-lg"
                className="lg:hidden"
                aria-label="Open navigation"
              >
                <Menu aria-hidden="true" />
              </Button>
            </Dialog.Trigger>

            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-40 bg-foreground/40" />

              <Dialog.Content
                className="fixed inset-y-0 left-0 z-50 flex w-[min(18rem,calc(100vw-2rem))] flex-col overflow-y-auto border-r border-sidebar-border bg-sidebar text-sidebar-foreground shadow-xl"
                aria-describedby={undefined}
              >
                <Dialog.Title className="sr-only">Navigation</Dialog.Title>

                <Dialog.Close asChild>
                  <Button
                    variant="ghost"
                    size="icon-lg"
                    className="absolute top-3 right-3"
                    aria-label="Close navigation"
                  >
                    <X aria-hidden="true" />
                  </Button>
                </Dialog.Close>

                <SidebarContent onNavigate={() => setMenuOpen(false)} />
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>

          <span className="text-title-lg font-semibold">{title}</span>
        </header>
        <Outlet />
      </div>
    </div>
  );
};

export default AppLayout;
