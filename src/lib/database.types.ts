// Auto-generated types for the simple-recipe Supabase schema.
// Regenerate with: npx supabase gen types typescript --project-id <your-project-id>

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      recipes: {
        Row: {
          id: string;
          title: string;
          instructions: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          instructions: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          instructions?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      ingredients: {
        Row: {
          id: string;
          recipe_id: string;
          name: string;
          quantity: string | null;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          recipe_id: string;
          name: string;
          quantity?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          recipe_id?: string;
          name?: string;
          quantity?: string | null;
          sort_order?: number;
          created_at?: string;
        };
      };
      photos: {
        Row: {
          id: string;
          recipe_id: string;
          storage_path: string;
          is_primary: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          recipe_id: string;
          storage_path: string;
          is_primary?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          recipe_id?: string;
          storage_path?: string;
          is_primary?: boolean;
          created_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
