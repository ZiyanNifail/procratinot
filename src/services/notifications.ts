export interface AppNotification {
  title: string;
  body: string;
}

export async function sendNotification(_n: AppNotification): Promise<void> {
  await new Promise((r) => setTimeout(r, 100));
}
