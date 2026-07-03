import axios from "axios";
import { getToken } from "./auth";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:8080"
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export type Repository = {
  id: string;
  repoId: string;
  name: string;
  owner: string;
  webhookId: string;
  createdAt: string;
};

export type AvailableRepository = {
  id: number;
  name: string;
  full_name: string;
  owner: { login: string };
  private: boolean;
  html_url: string;
};

export type Rule = {
  id: string;
  repositoryId: string;
  eventType: string;
  keyword?: string;
  action: string;
  slackEnabled: boolean;
  enabled: boolean;
  repository?: Repository;
};

export type EventItem = {
  id: string;
  deliveryId: string;
  eventType: string;
  processed: boolean;
  createdAt: string;
  repository: Repository;
  actionLogs: Array<{ id: string; actionType: string; status: string; createdAt: string }>;
};
