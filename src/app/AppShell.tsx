import * as React from "react";
import {
  LayoutDashboard,
  Users,
  Wallet,
  Briefcase,
  TrendingUp,
  Headset,
  Settings,
  Menu,
  X,
  Building2,
  Clock,
  DollarSign,
  FileText,
  ShoppingCart,
  Target,
  Award,
  GraduationCap,
  FolderKanban,
  Bell,
  Search,
  Bot,
  LogOut,
} from "lucide-react";

import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Badge } from "@/app/components/ui/badge";
import { Avatar, AvatarFallback } from "@/app/components/ui/avatar";

import Dashboard from "@/app/components/Dashboard";
import HCMModule from "@/app/components/HCMModule";
import FinanceModule from "@/app/components/FinanceModule";
import OperationsModule from "@/app/components/OperationsModule";
import SalesModule from "@/app/components/SalesModule";
import ITSupportModule from "@/app/components/ITSupportModule";
import ManagementModule from "@/app/components/ManagementModule";
import AdminModule from "@/app/components/AdminModule";
import ProfileModule from "@/app/components/ProfileModule";
import AssistantDialog from "@/app/components/AssistantDialog";
import GlobalSearchDialog from "@/app/components/GlobalSearchDialog";
import NotificationsPopover from "@/app/components/NotificationsPopover";
import { useAuth } from "@/app/providers/AuthProvider";
import type { NotificationItem } from "@/app/data/mockData";
import { notificationsSeed } from "@/app/data/mockData";

// Include profile as a module type. This allows navigation to a profile view when
// the user card is clicked.
type ModuleType =
  | "dashboard"
  | "hcm"
  | "finance"
  | "operations"
  | "sales"
  | "it"
  | "management"
  | "admin"
  | "profile";

type SubTab = string | null;

export default function AppShell() {
  const { profile, logout, firebaseEnabled } = useAuth();
  const isAdmin = profile?.role === "admin";

  const [currentModule, setCurrentModule] = React.useState<ModuleType>("dashboard");
  const [currentTab, setCurrentTab] = React.useState<SubTab>(null);
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [assistantOpen, setAssistantOpen] = React.useState(false);

  // Global search (command palette)
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");

  // Notifications
  const [notifications, setNotifications] = React.useState<NotificationItem[]>(
    notificationsSeed,
  );
  const unreadCount = React.useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const handleNavigate = React.useCallback(
    (module: ModuleType, tab?: string) => {
      setCurrentModule(module);
      setCurrentTab(tab ?? null);
    },
    [],
  );

  // Ctrl/Cmd + K to open global search
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const modules = React.useMemo(
    () =>
      [
        { id: "dashboard", name: "Dashboard", icon: LayoutDashboard },
        {
          id: "hcm",
          name: "Human Capital",
          icon: Users,
          subItems: [
            { id: "recruitment", name: "Recruitment", icon: Target },
            { id: "employees", name: "Employees", icon: Users },
            { id: "leave", name: "Time & Leave", icon: Clock },
            { id: "payroll", name: "Payroll", icon: DollarSign },
            { id: "performance", name: "Performance", icon: Award },
            { id: "learning", name: "Learning", icon: GraduationCap },
          ],
        },
        {
          id: "finance",
          name: "Finance",
          icon: Wallet,
          subItems: [
            { id: "budgeting", name: "Budgeting", icon: FileText },
            { id: "expenses", name: "Expenses", icon: DollarSign },
            { id: "procurement", name: "Procurement", icon: ShoppingCart },
            { id: "reports", name: "Reports", icon: FileText },
          ],
        },
        {
          id: "operations",
          name: "Operations",
          icon: Briefcase,
          subItems: [
            { id: "projects", name: "Projects", icon: FolderKanban },
            { id: "tasks", name: "Tasks", icon: FileText },
            { id: "sops", name: "SOPs", icon: FileText },
          ],
        },
        { id: "sales", name: "Sales & Marketing", icon: TrendingUp },
        { id: "it", name: "IT Support", icon: Headset },
        { id: "management", name: "Management", icon: Building2 },
        ...(isAdmin ? [{ id: "admin", name: "Admin", icon: Settings }] : []),
      ] as const,
    [isAdmin],
  );

  const renderModule = () => {
    switch (currentModule) {
      case "dashboard":
        return <Dashboard onNavigate={handleNavigate} />;
      case "hcm":
        return <HCMModule initialTab={currentTab ?? "employees"} />;
      case "finance":
        return <FinanceModule initialTab={currentTab ?? "budgeting"} />;
      case "operations":
        return <OperationsModule initialTab={currentTab ?? "projects"} />;
      case "sales":
        return <SalesModule />;
      case "it":
        return <ITSupportModule />;
      case "management":
        return <ManagementModule />;
      case "admin":
        return <AdminModule />;
      case "profile":
        return <ProfileModule />;
      default:
        return <Dashboard onNavigate={handleNavigate} />;
    }
  };

  const initials = (profile?.displayName || profile?.email || "User")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join("");

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside
        className={`${sidebarOpen ? "w-64" : "w-0"} bg-white border-r border-gray-200 transition-all duration-300 overflow-hidden flex flex-col`}
      >
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-semibold text-gray-900">Enterprise ERP</h1>
              <p className="text-xs text-gray-500">Powered by AI & Firebase</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-4">
          <div className="space-y-1">
            {modules.map((module) => {
              const Icon = module.icon;
              const isActive = currentModule === module.id;

              return (
                <div key={module.id}>
                  <button
                    onClick={() => {
                      setCurrentModule(module.id as ModuleType);
                      setCurrentTab(null);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                      isActive
                        ? "bg-blue-50 text-blue-700"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-sm font-medium">{module.name}</span>
                  </button>

                  {module.subItems && isActive && (
                    <div className="ml-11 mt-1 space-y-1">
                      {module.subItems.map((subItem) => {
                        const SubIcon = subItem.icon;
                        const subActive = currentTab === subItem.id;
                        return (
                          <button
                            key={subItem.id}
                            onClick={() => {
                              setCurrentModule(module.id as ModuleType);
                              setCurrentTab(subItem.id);
                            }}
                            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                              subActive
                                ? "bg-gray-100 text-gray-900"
                                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                            }`}
                          >
                            <SubIcon className="w-4 h-4" />
                            {subItem.name}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </nav>

        <div className="p-4 border-t border-gray-200">
          <div
            className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 cursor-pointer"
            onClick={() => handleNavigate("profile")}
          >
            <Avatar className="w-9 h-9">
              <AvatarFallback className="bg-blue-600 text-white text-sm">
                {initials || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {profile?.displayName ?? "User"}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {profile?.email ?? ""}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                // Prevent triggering navigation when clicking logout
                e.stopPropagation();
                // Always call logout to clear user/guest state. In non-Firebase mode,
                // logout() will reset the guest flag.
                logout();
              }}
              aria-label="Logout"
            >
              <LogOut className="w-4 h-4 text-gray-600" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center px-6 gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>

          <div className="flex-1 max-w-2xl">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search employees, requests, reports... (Ctrl+K)"
                className="pl-10 bg-gray-50 border-gray-200"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                onFocus={() => setSearchOpen(true)}
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* AI Assistant trigger button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setAssistantOpen(true)}
              aria-label="Open AI Assistant"
            >
              <Bot className="w-5 h-5 text-gray-600" />
            </Button>

            {/* Notifications */}
            <NotificationsPopover
              notifications={notifications}
              onChange={setNotifications}
              unreadCount={unreadCount}
              onNavigate={(m, t) => handleNavigate(m, t)}
            >
              <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
                <Bell className="w-5 h-5 text-gray-600" />
                {unreadCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 bg-red-500 text-white text-xs">
                    {unreadCount}
                  </Badge>
                )}
              </Button>
            </NotificationsPopover>
          </div>
        </header>

        {/* Module Content */}
        <main className="flex-1 overflow-y-auto">{renderModule()}</main>

        {/* Global Search Dialog */}
        <GlobalSearchDialog
          open={searchOpen}
          onOpenChange={setSearchOpen}
          query={searchQuery}
          onQueryChange={setSearchQuery}
          onNavigate={(m, t) => {
            handleNavigate(m as ModuleType, t);
            setSearchOpen(false);
          }}
        />

        {/* AI Assistant Dialog */}
      <AssistantDialog
        open={assistantOpen}
        onOpenChange={setAssistantOpen}
        onNavigate={handleNavigate}
      />
      </div>
    </div>
  );
}
