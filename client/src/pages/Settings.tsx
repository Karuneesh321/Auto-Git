import { FormEvent, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Save } from "lucide-react";
import { api } from "../lib/api";
import { Button, Card, Input } from "../components/ui";

export const Settings = () => {
  const [slackWebhookUrl, setSlackWebhookUrl] = useState("");
  const { data } = useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const response = await api.get("/auth/me");
      return response.data.user as { id: string; username: string; avatar?: string; email?: string; slackConfigured?: boolean };
    }
  });

  const save = useMutation({
    mutationFn: () => api.put("/settings/slack", { slackWebhookUrl: slackWebhookUrl || null }),
    onSuccess: () => toast.success("Settings saved")
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    save.mutate();
  };

  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-semibold">Settings</h1><p className="text-sm text-foreground/60">Manage notification and account configuration.</p></div>
      <Card>
        <div className="mb-4 flex items-center gap-3">
          {data?.avatar && <img className="size-12 rounded-md" src={data.avatar} alt="" />}
          <div><div className="font-medium">{data?.username}</div><div className="text-sm text-foreground/60">{data?.slackConfigured ? "Slack notifications configured" : data?.email}</div></div>
        </div>
        <form className="grid gap-3 md:grid-cols-[1fr_auto]" onSubmit={submit}>
          <Input value={slackWebhookUrl} onChange={(e) => setSlackWebhookUrl(e.target.value)} placeholder="Slack incoming webhook URL" />
          <Button type="submit" disabled={save.isPending}><Save size={16} /> Save</Button>
        </form>
      </Card>
    </div>
  );
};
