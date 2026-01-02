import * as React from "react";
import { useAuth } from "@/app/providers/AuthProvider";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "./ui/dialog";

import { Target, TrendingUp, Users, DollarSign } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import {
  leads as leadsSeed,
  salesData as salesDataSeed,
  type Lead,
} from "@/app/data/mockData";

function formatCurrency(amount: number) {
  return `$${amount.toLocaleString()}`;
}

export default function SalesModule() {
  const [selectedLead, setSelectedLead] = React.useState<Lead | null>(null);

  // Determine whether the current user is read-only (employee role).
  const { profile } = useAuth();
  // Users are read-only if no profile is loaded or if they are not admin/manager/hr.
  const isReadOnly =
    !profile || (profile.role !== "admin" && profile.role !== "manager" && profile.role !== "hr");

  const pipelineValue = React.useMemo(
    () => leadsSeed.reduce((s, l) => s + l.value, 0),
    [],
  );

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Sales & Marketing
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Track leads, opportunities, and sales performance
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Leads</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">
                  {leadsSeed.length}
                </p>
              </div>
              <Target className="w-10 h-10 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pipeline Value</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">
                  {formatCurrency(pipelineValue)}
                </p>
              </div>
              <DollarSign className="w-10 h-10 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Conversion Rate</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">24%</p>
              </div>
              <TrendingUp className="w-10 h-10 text-purple-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Active Customers</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">187</p>
              </div>
              <Users className="w-10 h-10 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sales Performance (6 Months)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={salesDataSeed}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" stroke="#6b7280" />
              <YAxis stroke="#6b7280" tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
              <Tooltip formatter={(v: any) => [formatCurrency(Number(v)), "Revenue"]} />
              <Bar dataKey="revenue" fill="#3b82f6" name="Revenue" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Active Opportunities</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {leadsSeed.map((lead) => (
              <div key={lead.id} className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <p className="font-medium text-gray-900">{lead.company}</p>
                      <Badge className="bg-blue-50 text-blue-700">{lead.stage}</Badge>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      Contact: {lead.contact} • Value: {formatCurrency(lead.value)}
                    </p>
                    <div className="mt-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-gray-600">Win Probability</span>
                        <span className="text-sm font-medium text-gray-900">{lead.probability}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="h-2 rounded-full bg-green-500"
                          style={{ width: `${lead.probability}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => setSelectedLead(lead)}>
                    View Details
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Lead dialog */}
      <Dialog
        open={Boolean(selectedLead)}
        onOpenChange={(o) => {
          if (!o) setSelectedLead(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Opportunity Details</DialogTitle>
            <DialogDescription>
              {selectedLead?.company} • {selectedLead?.stage}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Contact</span>
              <span className="font-medium">{selectedLead?.contact}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Value</span>
              <span className="font-medium">
                {selectedLead ? formatCurrency(selectedLead.value) : ""}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Probability</span>
              <span className="font-medium">{selectedLead?.probability}%</span>
            </div>
          </div>
          <DialogFooter>
            <Button
              className="bg-blue-600 hover:bg-blue-700"
              onClick={() => {
                if (isReadOnly) return;
                toast.success("Action queued", { description: "(Mock) Create follow‑up task / email." });
              }}
              disabled={isReadOnly}
            >
              Create Follow‑up
            </Button>
            <Button variant="outline" onClick={() => setSelectedLead(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
