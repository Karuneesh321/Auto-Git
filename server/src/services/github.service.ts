import { Octokit } from "@octokit/rest";
import { env } from "../config/env.js";
import { getWebhookCallbackUrl } from "../config/public-url.js";

export type GitHubRepo = {
  id: number;
  name: string;
  full_name: string;
  owner: { login: string };
  private: boolean;
  html_url: string;
};

export class GitHubService {
  private client: Octokit;

  constructor(accessToken: string) {
    this.client = new Octokit({ auth: accessToken });
  }

  async listUserRepositories() {
    const repos = await this.client.paginate(this.client.repos.listForAuthenticatedUser, {
      affiliation: "owner,collaborator,organization_member",
      sort: "updated",
      per_page: 100
    });
    return repos as GitHubRepo[];
  }

  async createWebhook(owner: string, repo: string) {
    const response = await this.client.repos.createWebhook({
      owner,
      repo,
      name: "web",
      active: true,
      events: ["issues", "pull_request", "push"],
      config: {
        url: getWebhookCallbackUrl(),
        content_type: "json",
        secret: env.GITHUB_WEBHOOK_SECRET,
        insecure_ssl: "0"
      }
    });
    return response.data;
  }

  async deleteWebhook(owner: string, repo: string, hookId: number) {
    await this.client.repos.deleteWebhook({ owner, repo, hook_id: hookId });
  }

  async addLabel(owner: string, repo: string, issueNumber: number, label: string) {
    return this.client.issues.addLabels({ owner, repo, issue_number: issueNumber, labels: [label] });
  }

  async commentOnIssue(owner: string, repo: string, issueNumber: number, body: string) {
    return this.client.issues.createComment({ owner, repo, issue_number: issueNumber, body });
  }
}
