export interface ParticipatingUser {
  id: string;
  user_unique_id: string;
  name: string;
  phone: string;
  paddle_unique_id?: string | null; // Backward compatibility - keep optional
  paddle_number?: number | string | null; // New field from backend
  paddle_type?: "normal" | "premium" | "vip";
  active?: number | boolean;
  country: string;
  state: string;
  created_by?: 'admin' | 'user' | string | null; // For paddle label prefix
  subscription?: {
    paddle_number?: number | string | null;
    unique_id?: string | null;
    created_by?: 'admin' | 'user' | string | null;
  };
}
export interface UserWithoutPaddle {
  id: string;
  unique_id: string;
  name: string;
  phone: string;
  /** Laravel may return a formatted string */
  available_balance: number | string;
}
