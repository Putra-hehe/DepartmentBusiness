import * as React from "react";
import { useAuth } from "@/app/providers/AuthProvider";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "./ui/dialog";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "./ui/select";
import { Textarea } from "./ui/textarea";

import { Headset, AlertCircle, CheckCircle2, Clock, Laptop, Shield } from "lucide-react";

import {
  tickets as ticketsSeed,
  assets as assetsSeed,
  type ITTicket,
  type ITAsset,
} from "@/app/data/mockData";

export default function ITSupportModule() {
  const [tickets, setTickets] = React.useState<ITTicket[]>(ticketsSeed);
  const [assets, setAssets] = React.useState<ITAsset[]>(assetsSeed);

  const [selectedTicket, setSelectedTicket] = React.useState<ITTicket | null>(null);
  const [selectedAsset, setSelectedAsset] = React.useState<ITAsset | null>(null);

  const [createTicketOpen, setCreateTicketOpen] = React.useState(false);
  const [registerAssetOpen, setRegisterAssetOpen] = React.useState(false);
  const [accessRequestOpen, setAccessRequestOpen] = React.useState(false);

  // Determine whether the current user is read-only (employee role).
  const { profile } = useAuth();
  // Users are read-only if no profile is loaded or if they are not admin/manager/hr.
  const isReadOnly =
    !profile || (profile.role !== "admin" && profile.role !== "manager" && profile.role !== "hr");

  const stats = React.useMemo(() => {
    const open = tickets.filter((t) => t.status !== "resolved").length;
    const inProgress = tickets.filter((t) => t.status === "in-progress").length;
    const resolvedToday = tickets.filter((t) => t.status === "resolved").length;
    const activeAssets = assets.filter((a) => a.status === "active").length;
    return { open, inProgress, resolvedToday, activeAssets };
  }, [tickets, assets]);

  const resolveTicket = (id: string) => {
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status: "resolved" } : t)));
    toast.success("Ticket resolved", { description: id });
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">IT Support</h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage tickets, assets, and access requests
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Open Tickets</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">
                  {stats.open}
                </p>
              </div>
              <Headset className="w-10 h-10 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">In Progress</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">
                  {stats.inProgress}
                </p>
              </div>
              <Clock className="w-10 h-10 text-orange-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Resolved</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">
                  {stats.resolvedToday}
                </p>
              </div>
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Active Assets</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">
                  {stats.activeAssets}
                </p>
              </div>
              <Laptop className="w-10 h-10 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Tickets</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {tickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="p-4 border border-gray-200 rounded-lg"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium text-gray-900">{ticket.id}</p>
                        <Badge
                          className={
                            ticket.priority === "high"
                              ? "bg-red-50 text-red-700"
                              : ticket.priority === "medium"
                              ? "bg-orange-50 text-orange-700"
                              : "bg-blue-50 text-blue-700"
                          }
                        >
                          {ticket.priority}
                        </Badge>
                        <Badge
                          className={
                            ticket.status === "resolved"
                              ? "bg-green-50 text-green-700"
                              : ticket.status === "in-progress"
                              ? "bg-blue-50 text-blue-700"
                              : "bg-gray-50 text-gray-700"
                          }
                        >
                          {ticket.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-900 mt-1">{ticket.title}</p>
                      <p className="text-sm text-gray-500 mt-1">
                        {ticket.user} • {ticket.created}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedTicket(ticket)}
                      >
                        View
                      </Button>
                      {ticket.status !== "resolved" && (
                        <Button
                          size="sm"
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => {
                            if (isReadOnly) return;
                            resolveTicket(ticket.id);
                          }}
                          disabled={isReadOnly}
                        >
                          Resolve
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Asset Management</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {assets.map((asset) => (
                <div
                  key={asset.id}
                  className="p-4 border border-gray-200 rounded-lg"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-gray-900">{asset.name}</p>
                        <Badge className="bg-green-50 text-green-700">
                          {asset.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        Assigned to: {asset.user}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        Serial: {asset.serial}
                      </p>
                      <p className="text-sm text-gray-500">
                        Warranty: {asset.warranty}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        if (isReadOnly) return;
                        setSelectedAsset(asset);
                      }}
                      disabled={isReadOnly}
                    >
                      Manage
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              className="bg-blue-600 hover:bg-blue-700"
              onClick={() => {
                if (isReadOnly) return;
                setCreateTicketOpen(true);
              }}
              disabled={isReadOnly}
            >
              <AlertCircle className="w-4 h-4 mr-2" />
              Create Ticket
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                if (isReadOnly) return;
                setRegisterAssetOpen(true);
              }}
              disabled={isReadOnly}
            >
              <Laptop className="w-4 h-4 mr-2" />
              Register Asset
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                if (isReadOnly) return;
                setAccessRequestOpen(true);
              }}
              disabled={isReadOnly}
            >
              <Shield className="w-4 h-4 mr-2" />
              Access Request
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Ticket dialog */}
      <Dialog
        open={Boolean(selectedTicket)}
        onOpenChange={(o) => {
          if (!o) setSelectedTicket(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ticket</DialogTitle>
            <DialogDescription>
              {selectedTicket?.id} • {selectedTicket?.priority}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Title</span>
              <span className="font-medium text-right">{selectedTicket?.title}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">User</span>
              <span className="font-medium">{selectedTicket?.user}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Status</span>
              <span className="font-medium">{selectedTicket?.status}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Created</span>
              <span className="font-medium">{selectedTicket?.created}</span>
            </div>
          </div>
          <DialogFooter>
            {selectedTicket && selectedTicket.status !== "resolved" && (
              <Button
                className="bg-green-600 hover:bg-green-700"
                onClick={() => {
                  if (isReadOnly) return;
                  resolveTicket(selectedTicket.id);
                  setSelectedTicket(null);
                }}
                disabled={isReadOnly}
              >
                Resolve
              </Button>
            )}
            <Button variant="outline" onClick={() => setSelectedTicket(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Asset dialog */}
      <Dialog
        open={Boolean(selectedAsset)}
        onOpenChange={(o) => {
          if (!o) setSelectedAsset(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Asset</DialogTitle>
            <DialogDescription>{selectedAsset?.name}</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Assigned To</span>
              <span className="font-medium">{selectedAsset?.user}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Serial</span>
              <span className="font-medium">{selectedAsset?.serial}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Warranty</span>
              <span className="font-medium">{selectedAsset?.warranty}</span>
            </div>
          </div>
          <DialogFooter>
            <Button
              className="bg-blue-600 hover:bg-blue-700"
              onClick={() => {
                if (isReadOnly) return;
                toast.message("Manage asset", { description: "(Mock) open maintenance workflow" });
              }}
              disabled={isReadOnly}
            >
              Manage
            </Button>
            <Button variant="outline" onClick={() => setSelectedAsset(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create ticket */}
      <Dialog open={createTicketOpen} onOpenChange={setCreateTicketOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Ticket</DialogTitle>
            <DialogDescription>Submit a new IT issue</DialogDescription>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              const newTicket: ITTicket = {
                id: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
                title: "New ticket (mock)",
                user: "Current User",
                priority: "medium",
                status: "pending",
                created: "just now",
              };
              setTickets((prev) => [newTicket, ...prev]);
              toast.success("Ticket created", { description: newTicket.id });
              setCreateTicketOpen(false);
            }}
          >
            <div>
              <Label>Title</Label>
              <Input placeholder="Describe the issue" required />
            </div>
            <div>
              <Label>Priority</Label>
              <Select defaultValue="medium">
                <SelectTrigger>
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Details</Label>
              <Textarea placeholder="Steps to reproduce, screenshots, etc." />
            </div>
            <DialogFooter>
              <Button className="bg-blue-600 hover:bg-blue-700" type="submit">
                Submit
              </Button>
              <Button variant="outline" type="button" onClick={() => setCreateTicketOpen(false)}>
                Cancel
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Register asset */}
      <Dialog open={registerAssetOpen} onOpenChange={setRegisterAssetOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Register Asset</DialogTitle>
            <DialogDescription>Add a new device/asset</DialogDescription>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              const newAsset: ITAsset = {
                id: assets.length + 1,
                name: "New asset (mock)",
                user: "Unassigned",
                serial: `SER-${Math.floor(100000 + Math.random() * 900000)}`,
                status: "active",
                warranty: "2026-12-31",
              };
              setAssets((prev) => [newAsset, ...prev]);
              toast.success("Asset registered", { description: newAsset.serial });
              setRegisterAssetOpen(false);
            }}
          >
            <div>
              <Label>Asset Name</Label>
              <Input placeholder='e.g., MacBook Pro 16"' required />
            </div>
            <div>
              <Label>Serial</Label>
              <Input placeholder="Serial number" required />
            </div>
            <DialogFooter>
              <Button className="bg-blue-600 hover:bg-blue-700" type="submit">
                Save
              </Button>
              <Button variant="outline" type="button" onClick={() => setRegisterAssetOpen(false)}>
                Cancel
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Access request */}
      <Dialog open={accessRequestOpen} onOpenChange={setAccessRequestOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Access Request</DialogTitle>
            <DialogDescription>Request system access (mock)</DialogDescription>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              toast.success("Access request submitted", {
                description: "(Mock) route to manager approval flow",
              });
              setAccessRequestOpen(false);
            }}
          >
            <div>
              <Label>System</Label>
              <Input placeholder="e.g., Finance" required />
            </div>
            <div>
              <Label>Reason</Label>
              <Textarea placeholder="Why do you need access?" required />
            </div>
            <DialogFooter>
              <Button className="bg-blue-600 hover:bg-blue-700" type="submit">
                Submit
              </Button>
              <Button variant="outline" type="button" onClick={() => setAccessRequestOpen(false)}>
                Cancel
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
