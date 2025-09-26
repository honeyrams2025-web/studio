import type { Timestamp } from "firebase/firestore";

export type UserRole = "mother" | "daughter";

export interface Status {
  id: string;
  role: UserRole;
  text: string;
  createdAt: Timestamp;
}

export interface Message {
  id:string;
  role: UserRole;
  text: string;
  createdAt: Timestamp;
}
