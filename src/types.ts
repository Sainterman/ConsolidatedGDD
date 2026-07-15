export interface ScatterDoc {
  id: string;
  title: string;
  content: string;
  placeholder?: string;
}

export type TaskStatus = "todo" | "in_progress" | "done";

export interface BacklogTask {
  id: string;
  title: string;
  section: string;
  description: string;
  sliceTarget: string;
  status: TaskStatus;
}

export interface GddSection {
  id: string;
  title: string;
  content: string;
}
