import { FormEvent, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Power, Trash2 } from "lucide-react";
import { api, Repository, Rule } from "../lib/api";
import { Badge, Button, Card, GhostButton, Input, Select } from "../components/ui";

export const Rules = () => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ repositoryId: "", eventType: "issues", keyword: "bug", action: "label:bug", slackEnabled: true });
  const { data: repos } = useQuery({ queryKey: ["repositories"], queryFn: async () => (await api.get("/repositories")).data as { connected: Repository[] } });
  const { data } = useQuery({ queryKey: ["rules"], queryFn: async () => (await api.get("/rules")).data as { rules: Rule[] } });

  const create = useMutation({
    mutationFn: () => api.post("/rules", { ...form, repositoryId: form.repositoryId || repos?.connected[0]?.id }),
    onSuccess: () => { toast.success("Rule created"); queryClient.invalidateQueries({ queryKey: ["rules"] }); }
  });
  const update = useMutation({
    mutationFn: (rule: Rule) => api.put(`/rules/${rule.id}`, { enabled: !rule.enabled }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["rules"] })
  });
  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/rules/${id}`),
    onSuccess: () => { toast.success("Rule deleted"); queryClient.invalidateQueries({ queryKey: ["rules"] }); }
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    create.mutate();
  };

  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-semibold">Rules</h1><p className="text-sm text-foreground/60">Define IF event context matches keyword THEN GitHub action and optional Slack notification.</p></div>
      <Card>
        <form className="grid gap-3 lg:grid-cols-6" onSubmit={submit}>
          <Select value={form.repositoryId} onChange={(e) => setForm({ ...form, repositoryId: e.target.value })}>
            <option value="">Repository</option>
            {repos?.connected.map((repo) => <option key={repo.id} value={repo.id}>{repo.owner}/{repo.name}</option>)}
          </Select>
          <Select value={form.eventType} onChange={(e) => setForm({ ...form, eventType: e.target.value })}>
            <option value="issues">Issues</option><option value="pull_request">Pull Requests</option><option value="push">Push</option><option value="any">Any</option>
          </Select>
          <Input value={form.keyword} onChange={(e) => setForm({ ...form, keyword: e.target.value })} placeholder="Keyword, author, label" />
          <Select value={form.action} onChange={(e) => setForm({ ...form, action: e.target.value })}>
            <option value="label:bug">Add label bug</option><option value="label:priority">Add label priority</option><option value="comment">Comment</option>
          </Select>
          <label className="flex h-9 items-center gap-2 text-sm"><input type="checkbox" checked={form.slackEnabled} onChange={(e) => setForm({ ...form, slackEnabled: e.target.checked })} /> Slack</label>
          <Button type="submit" disabled={create.isPending}>Create</Button>
        </form>
      </Card>
      <Card>
        <div className="grid gap-2">
          {(data?.rules ?? []).map((rule) => (
            <div key={rule.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border p-3">
              <div><div className="font-medium">{rule.repository?.owner}/{rule.repository?.name}</div><div className="text-sm text-foreground/60">IF {rule.eventType} contains "{rule.keyword || "anything"}" THEN {rule.action}</div></div>
              <div className="flex items-center gap-2">
                <Badge>{rule.slackEnabled ? "Slack on" : "Slack off"}</Badge>
                <GhostButton onClick={() => update.mutate(rule)}><Power size={16} /> {rule.enabled ? "Enabled" : "Disabled"}</GhostButton>
                <GhostButton onClick={() => remove.mutate(rule.id)}><Trash2 size={16} /></GhostButton>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
