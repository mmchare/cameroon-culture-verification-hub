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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      certificates: {
        Row: {
          created_at: string
          holder: string
          issued: string
          object: string
          ref: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          holder: string
          issued?: string
          object: string
          ref: string
          status?: string
        }
        Update: {
          created_at?: string
          holder?: string
          issued?: string
          object?: string
          ref?: string
          status?: string
        }
        Relationships: []
      }
      collector_requests: {
        Row: {
          address: string
          amount_usd: number | null
          category: string
          collection_name: string
          collection_origin: string
          created_at: string
          description: string
          dimensions: string
          document_path: string
          email: string
          era: string
          estimated_currency: string | null
          estimated_value: number | null
          full_name: string
          id: string
          identity_photo_path: string
          image_path: string
          kind: string
          material: string
          collector_card_type: string
          opening_fee_amount: number | null
          opening_fee_currency: string | null
          paid_at: string | null
          payment_ref: string
          payment_status: string
          piece_count: number | null
          phone: string
          provenance: string
          status: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address: string
          amount_usd?: number | null
          category?: string
          collection_name?: string
          collection_origin?: string
          created_at?: string
          description?: string
          dimensions?: string
          document_path?: string
          email: string
          era?: string
          estimated_currency?: string | null
          estimated_value?: number | null
          full_name: string
          id?: string
          identity_photo_path?: string
          image_path?: string
          kind: string
          material?: string
          collector_card_type?: string
          opening_fee_amount?: number | null
          opening_fee_currency?: string | null
          paid_at?: string | null
          payment_ref?: string
          payment_status?: string
          piece_count?: number | null
          phone: string
          provenance?: string
          status?: string
          title?: string
          user_id?: string
        }
        Update: {
          address?: string
          amount_usd?: number | null
          category?: string
          collection_name?: string
          collection_origin?: string
          created_at?: string
          description?: string
          dimensions?: string
          document_path?: string
          email?: string
          era?: string
          estimated_currency?: string | null
          estimated_value?: number | null
          full_name?: string
          id?: string
          identity_photo_path?: string
          image_path?: string
          kind?: string
          material?: string
          collector_card_type?: string
          opening_fee_amount?: number | null
          opening_fee_currency?: string | null
          paid_at?: string | null
          payment_ref?: string
          payment_status?: string
          piece_count?: number | null
          phone?: string
          provenance?: string
          status?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          full_name: string
          handled: boolean
          id: string
          message: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name: string
          handled?: boolean
          id?: string
          message: string
          subject: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          handled?: boolean
          id?: string
          message?: string
          subject?: string
        }
        Relationships: []
      }
      document_records: {
        Row: {
          admin_notes: string
          created_at: string
          created_by: string
          description: string
          doc_type: string
          file_name: string
          file_path: string
          holder: string
          id: string
          mime_type: string
          ref: string
          reserves: string
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string
          created_at?: string
          created_by?: string
          description?: string
          doc_type?: string
          file_name: string
          file_path: string
          holder?: string
          id?: string
          mime_type: string
          ref?: string
          reserves?: string
          status?: string
          title?: string
        }
        Update: {
          admin_notes?: string
          created_at?: string
          created_by?: string
          description?: string
          doc_type?: string
          file_name?: string
          file_path?: string
          holder?: string
          id?: string
          mime_type?: string
          ref?: string
          reserves?: string
          status?: string
          title?: string
        }
        Relationships: []
      }
      request_replies: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          payment_url: string
          request_id: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string
          body: string
          created_at?: string
          id?: string
          payment_url?: string
          request_id: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          payment_url?: string
          request_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "request_replies_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "collector_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      collector_price: {
        Args: { _category: string; _kind: string }
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_published_document_file: { Args: { _path: string }; Returns: boolean }
      mark_request_paid: {
        Args: { _amount: number; _id: string; _ref: string }
        Returns: undefined
      }
      simulate_test_payment: { Args: { _id: string }; Returns: undefined }
      verify_certificate: {
        Args: { _ref: string }
        Returns: {
          holder: string
          issued: string
          object: string
          ref: string
          status: string
        }[]
      }
      verify_document: {
        Args: { _ref: string }
        Returns: {
          created_at: string
          description: string
          doc_type: string
          file_path: string
          holder: string
          mime_type: string
          ref: string
          reserves: string
          title: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
