export type PublicUser = {
  id: string;
  username: string;
  email: string;
  createdAt: string;
};

export type AlertState = { type: "success" | "danger"; message: string } | null;
