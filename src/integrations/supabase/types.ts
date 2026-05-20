export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      clubs: {
        Row: {
          id: string;
          name: string;
          slug: string | null;
          description: string | null;
          city: string | null;
          address: string | null;
          phone: string | null;
          website_url: string | null;
          booking_url: string | null;
          image_url: string | null;
          lat: number | null;
          lng: number | null;
          operator: string | null;
          court_count: number | null;
          opening_hours: Json | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug?: string | null;
          description?: string | null;
          city?: string | null;
          address?: string | null;
          phone?: string | null;
          website_url?: string | null;
          booking_url?: string | null;
          image_url?: string | null;
          lat?: number | null;
          lng?: number | null;
          operator?: string | null;
          court_count?: number | null;
          opening_hours?: Json | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string | null;
          description?: string | null;
          city?: string | null;
          address?: string | null;
          phone?: string | null;
          website_url?: string | null;
          booking_url?: string | null;
          image_url?: string | null;
          lat?: number | null;
          lng?: number | null;
          operator?: string | null;
          court_count?: number | null;
          opening_hours?: Json | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
