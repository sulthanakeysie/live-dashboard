export interface StreamEvent {
  id: string;
  timestamp: number;
  type: "success" | "warning" | "error";
  message: string;
  value: number;
}

export type ConnectionStatus =
  | "connecting"
  | "live"
  | "paused"
  | "reconnecting"
  | "error";
