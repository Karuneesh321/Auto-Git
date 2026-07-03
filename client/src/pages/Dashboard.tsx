import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Activity, Bell, CheckCircle2, Github } from "lucide-react";
import { api, EventItem } from "../lib/api";
import { Badge, Card } from "../components/ui";

const icons = [Github, Activity, CheckCircle2, Bell];

export const Dashboard = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["stats"],
    queryFn: async () => (await api.get("/stats")).data as { stats: Record<string, number>; recentActivity: EventItem[] }
  });

  const stats = data?.stats ?? { repositories: 0, events: 0, actions: 0, slackNotifications: 0 };
  const labels = ["Repositories Connected", "Events Received", "Actions Executed", "Slack Notifications"];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-foreground/60">Realtime operational view of repository automation.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Object.values(stats).map((value, index) => {
          const Icon = icons[index];
          return (
            <motion.div key={labels[index]} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }}>
              <Card>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-foreground/60">{labels[index]}</span>
                  <Icon size={18} className="text-accent" />
                </div>
                <div className="mt-3 text-3xl font-semibold">{isLoading ? "..." : value}</div>
              </Card>
            </motion.div>
          );
        })}
      </div>
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Recent Activity</h2>
          <Badge>Live</Badge>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-border text-foreground/60">
              <tr><th className="py-2">Repository</th><th>Event</th><th>Processed</th><th>Actions</th><th>Time</th></tr>
            </thead>
            <tbody>
              {(data?.recentActivity ?? []).map((event) => (
                <tr key={event.id} className="border-b border-border/70">
                  <td className="py-3">{event.repository.owner}/{event.repository.name}</td>
                  <td>{event.eventType}</td>
                  <td><Badge className={event.processed ? "bg-accent/15 text-accent" : ""}>{event.processed ? "Done" : "Queued"}</Badge></td>
                  <td>{event.actionLogs.length}</td>
                  <td>{new Date(event.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
