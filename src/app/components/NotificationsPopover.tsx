import * as React from "react";
import { toast } from "sonner";

import { Popover, PopoverContent, PopoverTrigger } from "@/app/components/ui/popover";
import { Button } from "@/app/components/ui/button";

import type { NotificationItem } from "@/app/data/mockData";

type ModuleType =
  | "dashboard"
  | "hcm"
  | "finance"
  | "operations"
  | "sales"
  | "it"
  | "management"
  | "admin";

function severityDot(sev?: NotificationItem["severity"]) {
  switch (sev) {
    case "success":
      return "bg-green-500";
    case "warning":
      return "bg-orange-500";
    case "error":
      return "bg-red-500";
    default:
      return "bg-blue-500";
  }
}

export default function NotificationsPopover({
  notifications,
  onChange,
  unreadCount,
  onNavigate,
  children,
}: {
  notifications: NotificationItem[];
  onChange: React.Dispatch<React.SetStateAction<NotificationItem[]>>;
  unreadCount: number;
  onNavigate: (module: ModuleType, tab?: string) => void;
  children: React.ReactNode;
}) {
  const markAllRead = React.useCallback(() => {
    onChange((prev) => prev.map((n) => ({ ...n, read: true })));
  }, [onChange]);

  const handleOpenChange = React.useCallback(
    (open: boolean) => {
      if (open && unreadCount > 0) {
        markAllRead();
      }
    },
    [markAllRead, unreadCount],
  );

  const handleClick = (item: NotificationItem) => {
    onChange((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, read: true } : n)),
    );
    if (item.link) {
      onNavigate(item.link.module as ModuleType, item.link.tab);
    }
    toast.message(item.title, { description: item.description });
  };

  return (
    <Popover onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent align="end" className="w-96">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="font-medium text-gray-900">Notifications</p>
            <p className="text-xs text-gray-500">
              {unreadCount} unread
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={markAllRead}
            disabled={notifications.length === 0}
          >
            Mark all read
          </Button>
        </div>

        <div className="space-y-2 max-h-80 overflow-auto pr-1">
          {notifications.length === 0 ? (
            <div className="text-sm text-gray-500 py-6 text-center">
              No notifications
            </div>
          ) : (
            notifications.map((n) => (
              <button
                key={n.id}
                className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                onClick={() => handleClick(n)}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-1 w-2.5 h-2.5 rounded-full ${severityDot(
                      n.severity,
                    )}`}
                    aria-hidden="true"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={`text-sm font-medium truncate ${
                          n.read ? "text-gray-700" : "text-gray-900"
                        }`}
                      >
                        {n.title}
                      </p>
                      <span className="text-xs text-gray-400 shrink-0">
                        {n.time}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                      {n.description}
                    </p>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
