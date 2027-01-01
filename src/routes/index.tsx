import { createFileRoute } from "@tanstack/react-router";
import { NoxApp } from "@/components/nox/NoxApp";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <NoxApp />;
}
