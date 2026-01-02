import * as React from "react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";

type ModuleType =
  | "dashboard"
  | "hcm"
  | "finance"
  | "operations"
  | "sales"
  | "it"
  | "management"
  | "admin";

type Message = {
  id: string;
  role: "user" | "assistant";
  text: string;
  createdAt: number;
  hint?: { label: string; module: ModuleType; tab?: string };
};

function normalize(text: string) {
  return text.toLowerCase().trim();
}

function localAssistantAnswer(q: string): { text: string; hint?: Message["hint"] } {
  const t = normalize(q);

  // Bahasa Indonesia + English keywords.
  const asksReport = /report|laporan|profit|loss|p\&l|balance|cash flow|budget vs actual/.test(t);
  const asksExpense = /expense|pengeluaran|klaim|reimbursement|biaya/.test(t);
  const asksLeave = /leave|cuti|izin|time off/.test(t);
  const asksRecruitment = /recruit|recruitment|hiring|lowongan|lamaran/.test(t);
  const asksTicket = /ticket|it support|helpdesk|akses|access/.test(t);

  if (asksReport) {
    return {
      text:
        "Untuk membuat laporan: buka Finance → Reports, pilih **Report Type** & **Period**, lalu klik **Generate Report**. Setelah preview muncul, gunakan tombol **Download** untuk ekspor.\n\nJika kamu mau, sebutkan report apa (P&L / Balance Sheet / Cash Flow / Budget vs Actual) dan periodenya.",
      hint: { label: "Open Finance → Reports", module: "finance", tab: "reports" },
    };
  }

  if (asksExpense) {
    return {
      text:
        "Untuk klaim expense: buka Finance → Expenses. Kamu bisa **Submit Expense Claim** dan untuk approval gunakan tombol **Approve/Reject** pada item yang statusnya *pending*.\n\nKalau approval tidak berubah, pastikan kamu sudah login sebagai role yang berhak approve.",
      hint: { label: "Open Finance → Expenses", module: "finance", tab: "expenses" },
    };
  }

  if (asksLeave) {
    return {
      text:
        "Untuk cuti/izin: buka Human Capital → Time & Leave. Request yang *pending* bisa di-**Approve** atau **Reject**.\n\nKalau kamu ingin membuat request baru, tambahkan tombol/form request leave dan simpan datanya ke Firestore supaya bisa di-approve admin/manager.",
      hint: { label: "Open HCM → Time & Leave", module: "hcm", tab: "leave" },
    };
  }

  if (asksRecruitment) {
    return {
      text:
        "Untuk recruitment pipeline: buka Human Capital → Recruitment lalu klik **View Pipeline** untuk melihat jumlah kandidat di setiap stage.\n\nKamu juga bisa menambah fitur *Create Job Opening* dan simpan datanya ke Firestore.",
      hint: { label: "Open HCM → Recruitment", module: "hcm", tab: "recruitment" },
    };
  }

  if (asksTicket) {
    return {
      text:
        "Untuk IT Support: buka IT Support. Gunakan **Create Ticket** untuk membuat tiket baru, atau klik **View** pada tiket untuk detailnya. Untuk akses sistem, gunakan **Access Request**.",
      hint: { label: "Open IT Support", module: "it" },
    };
  }

  return {
    text:
      "Aku bisa bantu kamu navigasi modul dan menjelaskan cara pakai fiturnya.\n\nContoh pertanyaan:\n• \"Gimana cara generate report P&L?\"\n• \"Di mana approve expense?\"\n• \"Cara approve cuti?\"\n• \"Cara buat ticket IT?\"",
  };
}

async function fetchAssistantAnswer(q: string) {
  const url = (import.meta as any)?.env?.VITE_ASSISTANT_FUNCTION_URL as string | undefined;
  if (!url) return localAssistantAnswer(q);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: q }),
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || `HTTP ${res.status}`);
    }
    const data = await res.json();
    return {
      text: typeof data?.answer === "string" ? data.answer : String(data ?? ""),
    };
  } catch (e: any) {
    toast.message("Assistant fallback", {
      description: "Backend tidak bisa diakses, pakai jawaban offline.",
    });
    return localAssistantAnswer(q);
  }
}

export default function AssistantDialog({
  open,
  onOpenChange,
  onNavigate,
}: {
  open: boolean;
  onOpenChange: (val: boolean) => void;
  onNavigate?: (module: ModuleType, tab?: string) => void;
}) {
  const [query, setQuery] = React.useState("");
  const [messages, setMessages] = React.useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hi! Aku bisa bantu jelasin fitur atau mengarahkan kamu ke modul yang tepat. Tanyakan apa saja.",
      createdAt: Date.now(),
    },
  ]);
  const [busy, setBusy] = React.useState(false);
  const bottomRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!open) return;
    // Scroll to bottom when opening.
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
  }, [open]);

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q || busy) return;

    const userMsg: Message = {
      id: `u_${Date.now()}`,
      role: "user",
      text: q,
      createdAt: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setQuery("");
    setBusy(true);

    const ans = await fetchAssistantAnswer(q);

    const assistantMsg: Message = {
      id: `a_${Date.now()}`,
      role: "assistant",
      text: ans.text,
      createdAt: Date.now(),
      hint: ans.hint,
    };
    setMessages((prev) => [...prev, assistantMsg]);
    setBusy(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>AI Assistant</DialogTitle>
        </DialogHeader>

        <div className="border border-gray-200 rounded-lg p-3 h-[360px] overflow-auto bg-white">
          <div className="space-y-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-lg px-3 py-2 text-sm whitespace-pre-wrap ${
                    m.role === "user"
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-900"
                  }`}
                >
                  {m.text}
                  {m.role === "assistant" && m.hint ? (
                    <div className="mt-2">
                      <Badge className="bg-white/70 text-gray-900">
                        Tip: {m.hint.label}
                      </Badge>
                      {onNavigate ? (
                        <div className="mt-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              onNavigate(m.hint!.module, m.hint!.tab);
                              toast.success("Navigated", { description: m.hint!.label });
                              onOpenChange(false);
                            }}
                          >
                            Open
                          </Button>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <Input
            placeholder="Tanya tentang report, approval, SOP, dsb..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={busy}
          />
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Close
            </Button>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={busy}>
              {busy ? "Thinking..." : "Ask"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
