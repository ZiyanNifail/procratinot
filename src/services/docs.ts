export interface CreatedDoc {
  taskId: string;
  taskTitle: string;
  docUrl: string;
}

export async function createGoogleDocs(
  tasks: Array<{ id: string; title: string; assignee: string }>
): Promise<CreatedDoc[]> {
  await new Promise((r) => setTimeout(r, 1200));
  return tasks.map((t) => ({
    taskId: t.id,
    taskTitle: t.title,
    docUrl: `https://docs.google.com/document/d/mock-${t.id}/edit`,
  }));
}
