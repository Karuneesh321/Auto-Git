import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { api, EventItem } from "../lib/api";
import { Badge, Card, Input, Select } from "../components/ui";

export const Activity = () => {
  const [search, setSearch] = useState("");
  const [eventType, setEventType] = useState("");
  const { data } = useQuery({
    queryKey: ["events", search, eventType],
    queryFn: async () => (await api.get("/events", { params: { search, eventType: eventType || undefined } })).data as { events: EventItem[]; total: number }
  });

  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-semibold">Activity</h1><p className="text-sm text-foreground/60">Search, filter, and audit webhook processing history.</p></div>
      <Card>
        <div className="mb-4 grid gap-3 md:grid-cols-[1fr_220px]">
          <div className="relative"><Search className="absolute left-3 top-2.5 text-foreground/45" size={16} /><Input className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search repository" /></div>
          <Select value={eventType} onChange={(e) => setEventType(e.target.value)}>
            <option value="">All events</option><option value="issues">Issues</option><option value="pull_request">Pull requests</option><option value="push">Push</option>
          </Select>
        </div>
        <div className="space-y-3">
          {(data?.events ?? []).map((event) => (
            <div key={event.id} className="rounded-md border border-border p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-medium">{event.repository.owner}/{event.repository.name}</div>
                <div className="text-xs text-foreground/60">{new Date(event.createdAt).toLocaleString()}</div>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                <Badge>{event.eventType}</Badge>
                <Badge>{event.processed ? "Processed" : "Queued"}</Badge>
                <Badge>{event.actionLogs.length} actions</Badge>
                <Badge>{event.deliveryId.slice(0, 8)}</Badge>
              </div>
            </div>
          ))}
          {!data?.events.length && <div className="text-sm text-foreground/60">No events found.</div>}
        </div>
      </Card>
    </div>
  );
};
