import path from "path";
import { readJsonCached, writeJsonCached } from "@/lib/store/json-cache";

const MESSAGES_FILE = path.join(process.cwd(), "data", "messages.json");

export type ContactMessageStatus = "NEW" | "READ" | "REPLIED";

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  status: ContactMessageStatus;
}

export function readMessages(): ContactMessage[] {
  return readJsonCached<ContactMessage[]>(MESSAGES_FILE, []);
}

export function writeMessages(list: ContactMessage[]) {
  writeJsonCached(MESSAGES_FILE, list);
}

export function addMessage(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): ContactMessage {
  const list = readMessages();
  const record: ContactMessage = {
    id: `msg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name: input.name.trim(),
    email: input.email.trim(),
    subject: input.subject.trim(),
    message: input.message.trim(),
    createdAt: new Date().toISOString(),
    status: "NEW",
  };
  writeMessages([record, ...list]);
  return record;
}

export function updateMessageStatus(id: string, status: ContactMessageStatus) {
  const list = readMessages();
  const next = list.map((m) => (m.id === id ? { ...m, status } : m));
  writeMessages(next);
}

export function deleteMessage(id: string) {
  const list = readMessages().filter((m) => m.id !== id);
  writeMessages(list);
}
