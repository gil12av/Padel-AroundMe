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
          // Booking provider columns. Optional in TS because the schema
          // migration may not have been applied yet against the live DB;
          // see `supabase/migrations/0001_booking_provider_columns.sql`.
          booking_provider_id?: string | null;
          booking_deep_link_url?: string | null;
          booking_confidence?: string | null;
          booking_last_verified_at?: string | null;
          booking_source_url?: string | null;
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
          booking_provider_id?: string | null;
          booking_deep_link_url?: string | null;
          booking_confidence?: string | null;
          booking_last_verified_at?: string | null;
          booking_source_url?: string | null;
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
          booking_provider_id?: string | null;
          booking_deep_link_url?: string | null;
          booking_confidence?: string | null;
          booking_last_verified_at?: string | null;
          booking_source_url?: string | null;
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
