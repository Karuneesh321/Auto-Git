import axios from "axios";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";

type SlackMessage = {
  repository: string;
  title?: string;
  author?: string;
  link?: string;
  action: string;
  eventType: string;
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class SlackService {
  constructor(private webhookUrl?: string | null) {}

  async send(message: SlackMessage) {
    if (!this.webhookUrl) return { skipped: true };

    const payload = {
      text: `${message.action} for ${message.repository}`,
      blocks: [
        { type: "header", text: { type: "plain_text", text: "GitHub Automation" } },
        {
          type: "section",
          fields: [
            { type: "mrkdwn", text: `*Repository*\n${message.repository}` },
            { type: "mrkdwn", text: `*Event*\n${message.eventType}` },
            { type: "mrkdwn", text: `*Author*\n${message.author ?? "Unknown"}` },
            { type: "mrkdwn", text: `*Action*\n${message.action}` }
          ]
        },
        ...(message.title
          ? [{ type: "section", text: { type: "mrkdwn", text: `*Title*\n${message.title}` } }]
          : []),
        ...(message.link
          ? [{ type: "section", text: { type: "mrkdwn", text: `<${message.link}|Open in GitHub>` } }]
          : []),
        { type: "context", elements: [{ type: "mrkdwn", text: new Date().toISOString() }] }
      ]
    };

    for (let attempt = 1; attempt <= env.SLACK_RETRY_ATTEMPTS; attempt += 1) {
      try {
        const response = await axios.post(this.webhookUrl, payload, { timeout: 7000 });
        return { status: response.status };
      } catch (error) {
        logger.warn("Slack notification failed", { attempt, error });
        if (attempt === env.SLACK_RETRY_ATTEMPTS) throw error;
        await wait(attempt * 750);
      }
    }
  }
}
