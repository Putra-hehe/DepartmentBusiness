import * as React from "react";
import { useAuth } from "@/app/providers/AuthProvider";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "./ui/dialog";

import { FolderKanban, CheckCircle2, Clock, AlertCircle, FileText } from "lucide-react";

import {
  projects as projectsSeed,
  tasks as tasksSeed,
  sops as sopsSeed,
  type Project,
  type Task,
  type SOP,
} from "@/app/data/mockData";

export default function OperationsModule({ initialTab = "projects" }: { initialTab?: string }) {
  const [activeTab, setActiveTab] = React.useState(initialTab);
  React.useEffect(() => setActiveTab(initialTab), [initialTab]);

  const [projects, setProjects] = React.useState<Project[]>(projectsSeed);
  const [tasks, setTasks] = React.useState<Task[]>(tasksSeed);
  const [selectedProject, setSelectedProject] = React.useState<Project | null>(null);
  const [selectedTask, setSelectedTask] = React.useState<Task | null>(null);
  const [selectedSop, setSelectedSop] = React.useState<SOP | null>(null);

  // Determine whether the current user is read-only (employee role).
  const { profile } = useAuth();
  // Users are read-only if no profile is loaded or if they are not admin/manager/hr.
  const isReadOnly =
    !profile || (profile.role !== "admin" && profile.role !== "manager" && profile.role !== "hr");

  const stats = React.useMemo(() => {
    const activeProjects = projects.filter((p) => p.status !== "completed").length;
    const completedTasks = tasks.filter((t) => t.status === "completed").length;
    const inProgressTasks = tasks.filter((t) => t.status === "in-progress").length;
    const overdue = projects.filter((p) => p.status === "overdue").length;
    return { activeProjects, completedTasks, inProgressTasks, overdue };
  }, [projects, tasks]);

  const markTaskCompleted = (id: number) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status: "completed" } : t)));
    toast.success("Task marked as completed");
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Operations</h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage projects, tasks, and Standard Operating Procedures (SOPs)
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Active Projects</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">
                  {stats.activeProjects}
                </p>
              </div>
              <FolderKanban className="w-10 h-10 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Tasks Completed</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">
                  {stats.completedTasks}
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
                <p className="text-sm text-gray-500">In Progress</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">
                  {stats.inProgressTasks}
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
                <p className="text-sm text-gray-500">Overdue</p>
                <p className="text-2xl font-semibold text-gray-900 mt-2">
                  {stats.overdue}
                </p>
              </div>
              <AlertCircle className="w-10 h-10 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="projects">Projects</TabsTrigger>
          <TabsTrigger value="tasks">Tasks</TabsTrigger>
          <TabsTrigger value="sops">SOPs</TabsTrigger>
        </TabsList>

        {/* Projects */}
        <TabsContent value="projects" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Projects</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {projects.map((project) => (
                  <div
                    key={project.id}
                    className="p-4 border border-gray-200 rounded-lg"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="font-medium text-gray-900">{project.name}</p>
                        <p className="text-sm text-gray-500 mt-1">
                          Team: {project.team} • Deadline: {project.deadline}
                        </p>
                      </div>
                      <Badge
                        className={
                          project.status === "in-progress"
                            ? "bg-blue-50 text-blue-700"
                            : project.status === "planning"
                            ? "bg-orange-50 text-orange-700"
                            : project.status === "overdue"
                            ? "bg-red-50 text-red-700"
                            : "bg-green-50 text-green-700"
                        }
                      >
                        {project.status}
                      </Badge>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="h-2 rounded-full bg-blue-500"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <p className="text-sm text-gray-600">{project.progress}% complete</p>
                      <Button size="sm" variant="outline" onClick={() => setSelectedProject(project)}>
                        View
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tasks */}
        <TabsContent value="tasks" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Tasks</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className="p-4 border border-gray-200 rounded-lg"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-gray-900">{task.title}</p>
                          <Badge
                            className={
                              task.priority === "high"
                                ? "bg-red-50 text-red-700"
                                : "bg-orange-50 text-orange-700"
                            }
                          >
                            {task.priority}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-500 mt-1">
                          Assigned to: {task.assignee}
                        </p>
                        <Badge
                          className={`mt-2 ${
                            task.status === "completed"
                              ? "bg-green-50 text-green-700"
                              : task.status === "in-progress"
                              ? "bg-blue-50 text-blue-700"
                              : "bg-gray-50 text-gray-700"
                          }`}
                        >
                          {task.status}
                        </Badge>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => setSelectedTask(task)}>
                          View
                        </Button>
                        {task.status !== "completed" && (
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700"
                            onClick={() => {
                              if (isReadOnly) return;
                              markTaskCompleted(task.id);
                            }}
                            disabled={isReadOnly}
                          >
                            Complete
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SOPs */}
        <TabsContent value="sops" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Standard Operating Procedures</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sopsSeed.map((s) => (
                  <Button
                    key={s.id}
                    variant="outline"
                    className="justify-start"
                    onClick={() => setSelectedSop(s)}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    {s.title}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Project dialog */}
      <Dialog
        open={Boolean(selectedProject)}
        onOpenChange={(o) => {
          if (!o) setSelectedProject(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Project Details</DialogTitle>
            <DialogDescription>{selectedProject?.name}</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Status</span>
              <span className="font-medium">{selectedProject?.status}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Progress</span>
              <span className="font-medium">{selectedProject?.progress}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Team</span>
              <span className="font-medium">{selectedProject?.team}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Deadline</span>
              <span className="font-medium">{selectedProject?.deadline}</span>
            </div>
          </div>
          <DialogFooter>
            <Button
              className="bg-blue-600 hover:bg-blue-700"
              onClick={() => toast.message("Open Project", { description: "Hook to a real project page." })}
            >
              Open
            </Button>
            <Button variant="outline" onClick={() => setSelectedProject(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Task dialog */}
      <Dialog
        open={Boolean(selectedTask)}
        onOpenChange={(o) => {
          if (!o) setSelectedTask(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Task Details</DialogTitle>
            <DialogDescription>{selectedTask?.title}</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Assignee</span>
              <span className="font-medium">{selectedTask?.assignee}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Priority</span>
              <span className="font-medium">{selectedTask?.priority}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Status</span>
              <span className="font-medium">{selectedTask?.status}</span>
            </div>
          </div>
          <DialogFooter>
            {selectedTask && selectedTask.status !== "completed" && (
              <Button
                className="bg-green-600 hover:bg-green-700"
                onClick={() => {
                  markTaskCompleted(selectedTask.id);
                  setSelectedTask(null);
                }}
              >
                Mark Completed
              </Button>
            )}
            <Button variant="outline" onClick={() => setSelectedTask(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* SOP dialog */}
      <Dialog
        open={Boolean(selectedSop)}
        onOpenChange={(o) => {
          if (!o) setSelectedSop(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>SOP</DialogTitle>
            <DialogDescription>{selectedSop?.title}</DialogDescription>
          </DialogHeader>
          <div className="text-sm space-y-3">
            <p className="text-gray-600">{selectedSop?.summary}</p>
            {selectedSop?.steps?.length ? (
              <ol className="list-decimal pl-5 space-y-1">
                {selectedSop.steps.map((step, idx) => (
                  <li key={idx} className="text-gray-700">
                    {step}
                  </li>
                ))}
              </ol>
            ) : null}
          </div>
          <DialogFooter>
            <Button
              className="bg-blue-600 hover:bg-blue-700"
              onClick={() => toast.success("SOP opened")}
            >
              Acknowledge
            </Button>
            <Button variant="outline" onClick={() => setSelectedSop(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
