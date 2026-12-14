import { createClient } from '@supabase/supabase-js';

export type Database = {
  public: {
    Tables: {
      silo_loader: {
        Row: { id: number; script_content: string; updated_at: string };
        Insert: { id?: number; script_content?: string; updated_at?: string };
        Update: { id?: number; script_content?: string; updated_at?: string };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export const supabase = createClient<Database>(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
);
