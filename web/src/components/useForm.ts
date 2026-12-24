"use client";
import { useState } from "react";

type State = { status: "idle" | "sending" | "done" } | { status: "error"; message: string };

/** Posts a form as JSON to the Worker and tracks what happened. */
export function useForm(endpoint: string) {
  const [state, setState] = useState<State>({ status: "idle" });
  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setState({ status: "sending" });
    try {
      const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (res.ok) return setState({ status: "done" });
      const { error } = (await res.json().catch(() => ({}))) as { error?: string };
      setState({ status: "error", message: error ?? "That didn’t send. Please try again." });
    } catch {
      setState({ status: "error", message: "No connection. Check your signal and try again." });
    }
  }
  return { state, onSubmit, sending: state.status === "sending" };
}
