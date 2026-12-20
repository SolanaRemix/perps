import { createFileRoute } from "@tanstack/react-router";
import { DeskApp } from "@/components/desk/shell";

export const Route = createFileRoute("/")({ component: DeskApp });
