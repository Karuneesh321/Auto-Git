import { Github } from "lucide-react";
import { api } from "../lib/api";
import { Button, Card } from "../components/ui";

export const Login = () => {
  const login = async () => {
    const { data } = await api.post("/auth/github");
    window.location.href = data.url;
  };

  return (
    <div className="grid min-h-screen place-items-center p-4">
      <Card className="w-full max-w-sm">
        <div className="mb-6">
          <div className="mb-3 grid size-11 place-items-center rounded-md bg-primary text-white"><Github /></div>
          <h1 className="text-2xl font-semibold">Event-Driven GitHub Automation Bot</h1>
          <p className="mt-2 text-sm text-foreground/65">Connect repositories, automate webhook events, and notify Slack from one dashboard.</p>
        </div>
        <Button className="w-full" onClick={login}><Github size={18} /> Continue with GitHub</Button>
      </Card>
    </div>
  );
};
