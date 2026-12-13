export type MediaType = "video" | "image";

export type PollOption = {
  id: number;
  label: string;
  position: number;
  media_url: string | null;
  media_type: MediaType | null;
  thumbnail_url: string | null;
  media_credit: string | null;
  media_provider: string | null;
  media_alt_urls: string | null;
};

export type Poll = {
  id: number;
  code: string;
  question: string;
  is_open: boolean;
  created_at?: string;
};

export type ResultRow = {
  optionId: number;
  label: string;
  position: number;
  votes: number;
};

export type PollSummary = Poll & {
  totalVotes: number;
  optionCount: number;
};

export type VoteResult = {
  status: "idle" | "success" | "error" | "already";
  message?: string;
  results?: ResultRow[];
};

export type AuthState = {
  error?: string;
  email?: string;
};

export type CreatePollState = {
  error?: string;
  success?: boolean;
  createdCode?: string;
};
