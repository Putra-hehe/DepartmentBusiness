import * as React from "react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/app/components/ui/command";

import {
  employees,
  expenseRequests,
  leaveRequests,
  procurementRequests,
  sops,
  tickets,
} from "@/app/data/mockData";

type ModuleType =
  | "dashboard"
  | "hcm"
  | "finance"
  | "operations"
  | "sales"
  | "it"
  | "management"
  | "admin";

export default function GlobalSearchDialog({
  open,
  onOpenChange,
  query,
  onQueryChange,
  onNavigate,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  query: string;
  onQueryChange: (v: string) => void;
  onNavigate: (module: ModuleType, tab?: string) => void;
}) {
  // Keep cmdk input focused when opened
  React.useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => {
      const el = document.getElementById("global-command-input") as
        | HTMLInputElement
        | null;
      el?.focus();
    }, 0);
    return () => window.clearTimeout(t);
  }, [open]);

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput
        id="global-command-input"
        placeholder="Search modules, employees, approvals..."
        value={query}
        onValueChange={onQueryChange}
      />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        <CommandGroup heading="Navigation">
          <CommandItem value="Dashboard" onSelect={() => onNavigate("dashboard")}
            >Dashboard</CommandItem>
          <CommandItem value="Human Capital" onSelect={() => onNavigate("hcm", "employees")}
            >Human Capital</CommandItem>
          <CommandItem value="Finance" onSelect={() => onNavigate("finance", "budgeting")}
            >Finance</CommandItem>
          <CommandItem value="Operations" onSelect={() => onNavigate("operations", "projects")}
            >Operations</CommandItem>
          <CommandItem value="IT Support" onSelect={() => onNavigate("it")}
            >IT Support</CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Employees">
          {employees.map((e) => (
            <CommandItem
              key={e.id}
              value={`${e.name} ${e.department} ${e.position} ${e.email}`}
              onSelect={() => onNavigate("hcm", "employees")}
            >
              {e.name} — {e.department}
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Approvals">
          {leaveRequests
            .filter((r) => r.status === "pending")
            .map((r) => (
              <CommandItem
                key={`leave-${r.id}`}
                value={`Leave ${r.employee} ${r.type} ${r.startDate} ${r.endDate}`}
                onSelect={() => onNavigate("hcm", "leave")}
              >
                Leave: {r.employee} — {r.type}
              </CommandItem>
            ))}
          {expenseRequests
            .filter((r) => r.status === "pending")
            .map((r) => (
              <CommandItem
                key={`expense-${r.id}`}
                value={`Expense ${r.employee} ${r.category} ${r.amount}`}
                onSelect={() => onNavigate("finance", "expenses")}
              >
                Expense: {r.employee} — ${r.amount.toLocaleString()}
              </CommandItem>
            ))}
          {procurementRequests
            .filter((r) => r.status === "pending" || r.status === "in-review")
            .map((r) => (
              <CommandItem
                key={`proc-${r.id}`}
                value={`Procurement ${r.item} ${r.department} ${r.amount}`}
                onSelect={() => onNavigate("finance", "procurement")}
              >
                Procurement: {r.item} — {r.department}
              </CommandItem>
            ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="SOPs">
          {sops.map((s) => (
            <CommandItem
              key={s.id}
              value={`${s.title} ${s.summary}`}
              onSelect={() => onNavigate("operations", "sops")}
            >
              {s.title}
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="IT Tickets">
          {tickets.map((t) => (
            <CommandItem
              key={t.id}
              value={`${t.id} ${t.title} ${t.user} ${t.status}`}
              onSelect={() => onNavigate("it")}
            >
              {t.id} — {t.title}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
