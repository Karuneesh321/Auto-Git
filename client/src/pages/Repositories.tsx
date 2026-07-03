import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Plug, Trash2 } from "lucide-react";
import { api, AvailableRepository, Repository } from "../lib/api";
import { Badge, Button, Card, GhostButton } from "../components/ui";

export const Repositories = () => {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["repositories"],
    queryFn: async () => (await api.get("/repositories")).data as { available: AvailableRepository[]; connected: Repository[] }
  });

  const connect = useMutation({
    mutationFn: (repo: AvailableRepository) => api.post("/repositories/connect", { repoId: repo.id, name: repo.name, owner: repo.owner.login }),
    onSuccess: () => { toast.success("Repository connected"); queryClient.invalidateQueries({ queryKey: ["repositories"] }); }
  });

  const disconnect = useMutation({
    mutationFn: (id: string) => api.delete(`/repositories/${id}`),
    onSuccess: () => { toast.success("Repository disconnected"); queryClient.invalidateQueries({ queryKey: ["repositories"] }); }
  });

  const connectedIds = new Set(data?.connected.map((repo) => repo.repoId));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Repositories</h1>
        <p className="text-sm text-foreground/60">Create and manage GitHub webhooks for repositories you own.</p>
      </div>
      <Card>
        <h2 className="mb-3 font-semibold">Connected</h2>
        <div className="grid gap-2">
          {(data?.connected ?? []).map((repo) => (
            <div key={repo.id} className="flex items-center justify-between rounded-md border border-border p-3">
              <div><div className="font-medium">{repo.owner}/{repo.name}</div><div className="text-xs text-foreground/60">Webhook #{repo.webhookId}</div></div>
              <div className="flex items-center gap-2"><Badge>Active</Badge><GhostButton onClick={() => disconnect.mutate(repo.id)}><Trash2 size={16} /></GhostButton></div>
            </div>
          ))}
          {!data?.connected.length && <div className="text-sm text-foreground/60">No connected repositories yet.</div>}
        </div>
      </Card>
      <Card>
        <h2 className="mb-3 font-semibold">Available Repositories</h2>
        <div className="grid gap-2">
          {isLoading && <div className="h-16 animate-pulse rounded-md bg-muted" />}
          {(data?.available ?? []).map((repo) => (
            <div key={repo.id} className="flex items-center justify-between rounded-md border border-border p-3">
              <div><div className="font-medium">{repo.full_name}</div><div className="text-xs text-foreground/60">{repo.private ? "Private" : "Public"}</div></div>
              <Button disabled={connectedIds.has(String(repo.id)) || connect.isPending} onClick={() => connect.mutate(repo)}>
                <Plug size={16} /> {connectedIds.has(String(repo.id)) ? "Connected" : "Connect"}
              </Button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
