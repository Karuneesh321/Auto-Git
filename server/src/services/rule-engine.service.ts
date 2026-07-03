import type { Event, Repository, Rule, User } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { emitToUser } from "../config/socket.js";
import { decrypt } from "../utils/crypto.js";
import { generateInsight } from "./gemini.service.js";
import { GitHubService } from "./github.service.js";
import { SlackService } from "./slack.service.js";

type Payload = Record<string, any>;
type EventContext = {
  title?: string;
  body?: string | null;
  author?: string;
  labelNames: string[];
  issueNumber?: number;
  link?: string;
  ref?: string;
};

const getContext = (payload: Payload): EventContext => {
  const issue = payload.issue ?? payload.pull_request;
  return {
    title: issue?.title ?? payload.head_commit?.message,
    body: issue?.body,
    author: issue?.user?.login ?? payload.sender?.login ?? payload.pusher?.name,
    labelNames: issue?.labels?.map((label: { name: string }) => label.name.toLowerCase()) ?? [],
    issueNumber: issue?.number,
    link: issue?.html_url ?? payload.compare,
    ref: payload.ref
  };
};

const matchesRule = (rule: Rule, payload: Payload, context: EventContext, repository: Repository) => {
  if (rule.eventType !== "any" && rule.eventType !== payload.action && rule.eventType !== payload.__eventType) {
    return false;
  }

  const keyword = rule.keyword?.toLowerCase().trim();
  if (!keyword) return true;

  const haystack = [
    context.title,
    context.body,
    context.author,
    repository.name,
    repository.owner,
    context.ref,
    ...context.labelNames
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return haystack.includes(keyword);
};

const actionBody = (rule: Rule, context: EventContext) => {
  if (rule.action === "comment") {
    return `Automation matched "${rule.keyword}". ${context.title ? `Context: ${context.title}` : ""}`;
  }
  if (rule.action.startsWith("comment:")) return rule.action.replace("comment:", "").trim();
  return "bug";
};

export class RuleEngineService {
  async process(event: Event, repository: Repository, user: User) {
    const payload = event.payload as Payload;
    const context = getContext(payload);
    const rules = await prisma.rule.findMany({ where: { repositoryId: repository.id, enabled: true } });
    const github = new GitHubService(decrypt(user.accessToken));
    const slack = new SlackService(user.slackWebhookUrl ? decrypt(user.slackWebhookUrl) : null);
    const ai = context.title ? await generateInsight(context.title, context.body).catch(() => null) : null;

    for (const rule of rules) {
      if (!matchesRule(rule, payload, context, repository)) continue;

      let status = "success";
      let response: unknown = {};
      const actionType = rule.action.startsWith("comment") ? "comment" : "label";

      try {
        if (!context.issueNumber) {
          status = "skipped";
          response = { reason: "No issue or pull request number for this event" };
        } else if (actionType === "label") {
          const label = rule.action.startsWith("label:") ? rule.action.replace("label:", "").trim() : actionBody(rule, context);
          await github.addLabel(repository.owner, repository.name, context.issueNumber, label);
          response = { label };
        } else {
          const body = actionBody(rule, context);
          await github.commentOnIssue(repository.owner, repository.name, context.issueNumber, body);
          response = { body };
        }

        if (rule.slackEnabled) {
          await slack.send({
            repository: `${repository.owner}/${repository.name}`,
            title: context.title,
            author: context.author,
            link: context.link,
            eventType: event.eventType,
            action: `${actionType} ${status}${ai ? ` | AI: ${ai.priority} priority, ${ai.suggestedLabel}` : ""}`
          });
        }
      } catch (error) {
        status = "failed";
        response = { message: error instanceof Error ? error.message : "Unknown error" };
      }

      await prisma.actionLog.create({
        data: {
          eventId: event.id,
          actionType,
          status,
          response: response as object
        }
      });
    }

    const updated = await prisma.event.update({ where: { id: event.id }, data: { processed: true } });
    emitToUser(user.id, "event:processed", { event: updated });
  }
}
