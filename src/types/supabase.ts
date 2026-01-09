export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      bulk_uploads: {
        Row: {
          completed_at: string | null
          created_at: string | null
          dealership_id: string
          error_report: Json | null
          failed_rows: number | null
          filename: string
          id: string
          status: string | null
          successful_rows: number | null
          total_rows: number
          uploaded_by_user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string | null
          dealership_id: string
          error_report?: Json | null
          failed_rows?: number | null
          filename: string
          id?: string
          status?: string | null
          successful_rows?: number | null
          total_rows: number
          uploaded_by_user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string | null
          dealership_id?: string
          error_report?: Json | null
          failed_rows?: number | null
          filename?: string
          id?: string
          status?: string | null
          successful_rows?: number | null
          total_rows?: number
          uploaded_by_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bulk_uploads_dealership_id_fkey"
            columns: ["dealership_id"]
            isOneToOne: false
            referencedRelation: "dealerships"
            referencedColumns: ["id"]
          },
        ]
      }
      consumer_profiles: {
        Row: {
          city: string | null
          country: string | null
          created_at: string | null
          id: string
          latitude: number | null
          longitude: number | null
          postal_code: string | null
          province: string | null
          travel_radius_km: number | null
          updated_at: string | null
        }
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string | null
          id: string
          latitude?: number | null
          longitude?: number | null
          postal_code?: string | null
          province?: string | null
          travel_radius_km?: number | null
          updated_at?: string | null
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          postal_code?: string | null
          province?: string | null
          travel_radius_km?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      conversation_participants: {
        Row: {
          conversation_id: string
          created_at: string | null
          dealership_id: string | null
          id: string
          role: string | null
          user_id: string | null
        }
        Insert: {
          conversation_id: string
          created_at?: string | null
          dealership_id?: string | null
          id?: string
          role?: string | null
          user_id?: string | null
        }
        Update: {
          conversation_id?: string
          created_at?: string | null
          dealership_id?: string | null
          id?: string
          role?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversation_participants_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_participants_dealership_id_fkey"
            columns: ["dealership_id"]
            isOneToOne: false
            referencedRelation: "dealerships"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          created_at: string | null
          id: string
          initiated_by_user_id: string
          last_message_at: string | null
          listing_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          initiated_by_user_id: string
          last_message_at?: string | null
          listing_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          initiated_by_user_id?: string
          last_message_at?: string | null
          listing_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      dealer_groups: {
        Row: {
          created_at: string | null
          id: string
          name: string
          status: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          name: string
          status?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string
          status?: string | null
        }
        Relationships: []
      }
      dealer_memberships: {
        Row: {
          created_at: string | null
          dealership_id: string
          department: string | null
          first_name: string | null
          id: string
          last_name: string | null
          phone: string | null
          profile_complete: boolean | null
          role: string
          status: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          dealership_id: string
          department?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          phone?: string | null
          profile_complete?: boolean | null
          role: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          dealership_id?: string
          department?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          phone?: string | null
          profile_complete?: boolean | null
          role?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dealer_memberships_dealership_id_fkey"
            columns: ["dealership_id"]
            isOneToOne: false
            referencedRelation: "dealerships"
            referencedColumns: ["id"]
          },
        ]
      }
      dealership_profiles: {
        Row: {
          address_line_1: string | null
          city: string | null
          country: string | null
          cover_image_url: string | null
          dealership_id: string
          description: string | null
          display_name: string
          email: string | null
          hours: Json | null
          is_complete: boolean | null
          latitude: number | null
          logo_url: string | null
          longitude: number | null
          phone: string | null
          postal_code: string | null
          province: string | null
          updated_at: string | null
          verified: boolean | null
          website: string | null
        }
        Insert: {
          address_line_1?: string | null
          city?: string | null
          country?: string | null
          cover_image_url?: string | null
          dealership_id: string
          description?: string | null
          display_name: string
          email?: string | null
          hours?: Json | null
          is_complete?: boolean | null
          latitude?: number | null
          logo_url?: string | null
          longitude?: number | null
          phone?: string | null
          postal_code?: string | null
          province?: string | null
          updated_at?: string | null
          verified?: boolean | null
          website?: string | null
        }
        Update: {
          address_line_1?: string | null
          city?: string | null
          country?: string | null
          cover_image_url?: string | null
          dealership_id?: string
          description?: string | null
          display_name?: string
          email?: string | null
          hours?: Json | null
          is_complete?: boolean | null
          latitude?: number | null
          logo_url?: string | null
          longitude?: number | null
          phone?: string | null
          postal_code?: string | null
          province?: string | null
          updated_at?: string | null
          verified?: boolean | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "dealership_profiles_dealership_id_fkey"
            columns: ["dealership_id"]
            isOneToOne: true
            referencedRelation: "dealerships"
            referencedColumns: ["id"]
          },
        ]
      }
      dealerships: {
        Row: {
          allowed_email_domains: string[] | null
          created_at: string | null
          dealership_code: string
          group_id: string | null
          id: string
          name: string
          status: string
          user_id: string | null
        }
        Insert: {
          allowed_email_domains?: string[] | null
          created_at?: string | null
          dealership_code: string
          group_id?: string | null
          id?: string
          name: string
          status?: string
          user_id?: string | null
        }
        Update: {
          allowed_email_domains?: string[] | null
          created_at?: string | null
          dealership_code?: string
          group_id?: string | null
          id?: string
          name?: string
          status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "dealerships_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "dealer_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_documents: {
        Row: {
          created_at: string | null
          document_path: string
          document_type: string | null
          document_url: string
          id: string
          listing_id: string
          uploaded_by_user_id: string | null
        }
        Insert: {
          created_at?: string | null
          document_path: string
          document_type?: string | null
          document_url: string
          id?: string
          listing_id: string
          uploaded_by_user_id?: string | null
        }
        Update: {
          created_at?: string | null
          document_path?: string
          document_type?: string | null
          document_url?: string
          id?: string
          listing_id?: string
          uploaded_by_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_documents_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_images: {
        Row: {
          created_at: string | null
          id: string
          image_path: string
          image_url: string
          is_primary: boolean | null
          listing_id: string
          position: number
          uploaded_by_user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          image_path: string
          image_url: string
          is_primary?: boolean | null
          listing_id: string
          position?: number
          uploaded_by_user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          image_path?: string
          image_url?: string
          is_primary?: boolean | null
          listing_id?: string
          position?: number
          uploaded_by_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_images_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listings: {
        Row: {
          body_style: string | null
          consumer_city: string | null
          consumer_latitude: number | null
          consumer_longitude: number | null
          consumer_province: string | null
          consumer_user_id: string | null
          created_at: string | null
          created_by_user_id: string | null
          dealer_city: string | null
          dealer_id: string | null
          dealer_latitude: number | null
          dealer_longitude: number | null
          dealer_province: string | null
          dealership_id: string | null
          description: string | null
          doors: number | null
          drivetrain: string | null
          engine: string | null
          engine_description: string | null
          exterior_color: string | null
          fuel_type: string | null
          id: string
          interior_color: string | null
          make: string | null
          mileage: number | null
          model: string | null
          owner_user_id: string | null
          price: number | null
          published_at: string | null
          seats: number | null
          seller_type: string
          sold_at: string | null
          status: string | null
          stock_number: string | null
          title: string | null
          transmission: string | null
          trim: string | null
          updated_at: string | null
          user_id: string | null
          vin: string
          year: number | null
        }
        Insert: {
          body_style?: string | null
          consumer_city?: string | null
          consumer_latitude?: number | null
          consumer_longitude?: number | null
          consumer_province?: string | null
          consumer_user_id?: string | null
          created_at?: string | null
          created_by_user_id?: string | null
          dealer_city?: string | null
          dealer_id?: string | null
          dealer_latitude?: number | null
          dealer_longitude?: number | null
          dealer_province?: string | null
          dealership_id?: string | null
          description?: string | null
          doors?: number | null
          drivetrain?: string | null
          engine?: string | null
          engine_description?: string | null
          exterior_color?: string | null
          fuel_type?: string | null
          id?: string
          interior_color?: string | null
          make?: string | null
          mileage?: number | null
          model?: string | null
          owner_user_id?: string | null
          price?: number | null
          published_at?: string | null
          seats?: number | null
          seller_type: string
          sold_at?: string | null
          status?: string | null
          stock_number?: string | null
          title?: string | null
          transmission?: string | null
          trim?: string | null
          updated_at?: string | null
          user_id?: string | null
          vin: string
          year?: number | null
        }
        Update: {
          body_style?: string | null
          consumer_city?: string | null
          consumer_latitude?: number | null
          consumer_longitude?: number | null
          consumer_province?: string | null
          consumer_user_id?: string | null
          created_at?: string | null
          created_by_user_id?: string | null
          dealer_city?: string | null
          dealer_id?: string | null
          dealer_latitude?: number | null
          dealer_longitude?: number | null
          dealer_province?: string | null
          dealership_id?: string | null
          description?: string | null
          doors?: number | null
          drivetrain?: string | null
          engine?: string | null
          engine_description?: string | null
          exterior_color?: string | null
          fuel_type?: string | null
          id?: string
          interior_color?: string | null
          make?: string | null
          mileage?: number | null
          model?: string | null
          owner_user_id?: string | null
          price?: number | null
          published_at?: string | null
          seats?: number | null
          seller_type?: string
          sold_at?: string | null
          status?: string | null
          stock_number?: string | null
          title?: string | null
          transmission?: string | null
          trim?: string | null
          updated_at?: string | null
          user_id?: string | null
          vin?: string
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_listings_dealer_id"
            columns: ["dealer_id"]
            isOneToOne: false
            referencedRelation: "dealerships"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listings_dealership_id_fkey"
            columns: ["dealership_id"]
            isOneToOne: false
            referencedRelation: "dealerships"
            referencedColumns: ["id"]
          },
        ]
      }
      message_attachments: {
        Row: {
          conversation_id: string
          created_at: string | null
          file_name: string
          file_path: string
          file_type: string | null
          file_url: string
          id: string
          message_id: string
          uploaded_by_user_id: string
        }
        Insert: {
          conversation_id: string
          created_at?: string | null
          file_name: string
          file_path: string
          file_type?: string | null
          file_url: string
          id?: string
          message_id: string
          uploaded_by_user_id: string
        }
        Update: {
          conversation_id?: string
          created_at?: string | null
          file_name?: string
          file_path?: string
          file_type?: string | null
          file_url?: string
          id?: string
          message_id?: string
          uploaded_by_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_attachments_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_attachments_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string | null
          conversation_id: string
          created_at: string | null
          id: string
          read_at: string | null
          sender_user_id: string
        }
        Insert: {
          body?: string | null
          conversation_id: string
          created_at?: string | null
          id?: string
          read_at?: string | null
          sender_user_id: string
        }
        Update: {
          body?: string | null
          conversation_id?: string
          created_at?: string | null
          id?: string
          read_at?: string | null
          sender_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      postal_codes: {
        Row: {
          city: string
          country: string
          id: string
          latitude: number
          longitude: number
          postal_code: string
          province: string
        }
        Insert: {
          city: string
          country: string
          id?: string
          latitude: number
          longitude: number
          postal_code: string
          province: string
        }
        Update: {
          city?: string
          country?: string
          id?: string
          latitude?: number
          longitude?: number
          postal_code?: string
          province?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          city: string | null
          country: string | null
          created_at: string | null
          id: string
          latitude: number | null
          longitude: number | null
          name: string | null
          phone: string | null
          postal_code: string | null
          province: string | null
          seller_type: string
          updated_at: string | null
        }
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string | null
          id: string
          latitude?: number | null
          longitude?: number | null
          name?: string | null
          phone?: string | null
          postal_code?: string | null
          province?: string | null
          seller_type?: string
          updated_at?: string | null
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          name?: string | null
          phone?: string | null
          postal_code?: string | null
          province?: string | null
          seller_type?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      saved_vehicles: {
        Row: {
          created_at: string | null
          id: string
          listing_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          listing_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          listing_id?: string
          user_id?: string
        }
        Relationships: []
      }
      waitlist_signups: {
        Row: {
          created_at: string | null
          email: string
          id: string
          name: string | null
          role: string
          source: string | null
        }
        Insert: {
          created_at?: string | null
          email: string
          id?: string
          name?: string | null
          role: string
          source?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string
          id?: string
          name?: string | null
          role?: string
          source?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      calculate_distance: {
        Args: { lat1: number; lat2: number; lon1: number; lon2: number }
        Returns: number
      }
      can_publish_listing: {
        Args: { listing_id: string }
        Returns: {
          can_publish: boolean
          error_message: string
        }[]
      }
      create_appointment_with_steps: {
        Args: {
          p_consumer_profile_id: string
          p_dealer_id: string
          p_dealer_profile_id: string
          p_listing_id: string
        }
        Returns: string
      }
      create_conversation: {
        Args: { p_initiated_by_user_id: string; p_listing_id: string }
        Returns: string
      }
      create_dealership_with_owner: {
        Args: { p_dealership_name: string; p_user_id: string }
        Returns: Json
      }
      generate_dealership_code: { Args: never; Returns: string }
      get_or_create_conversation: {
        Args: {
          p_buyer_profile_id: string
          p_dealer_id?: string
          p_listing_id?: string
          p_seller_profile_id: string
        }
        Returns: string
      }
      get_user_dealerships: { Args: { p_user_id: string }; Returns: Json }
      is_first_dealership_user: {
        Args: { p_dealership_id: string }
        Returns: boolean
      }
      join_dealership: {
        Args: {
          p_dealership_code: string
          p_default_role?: string
          p_user_id: string
        }
        Returns: Json
      }
      record_listing_view: {
        Args: {
          p_hours_window?: number
          p_listing_id: string
          p_user_id?: string
          p_viewer_fingerprint: string
        }
        Returns: boolean
      }
      transition_listing_status: {
        Args: { listing_id: string; new_status: string }
        Returns: boolean
      }
      validate_email_domain: {
        Args: { p_dealership_id: string; p_email: string }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
