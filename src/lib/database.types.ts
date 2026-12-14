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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action: string
          actor_id: string
          actor_name: string
          actor_role: string
          created_at: string
          details: string
          id: string
          target_id: string
          target_type: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          actor_name: string
          actor_role: string
          created_at?: string
          details: string
          id?: string
          target_id: string
          target_type: string
        }
        Update: {
          action?: string
          actor_id?: string
          actor_name?: string
          actor_role?: string
          created_at?: string
          details?: string
          id?: string
          target_id?: string
          target_type?: string
        }
        Relationships: []
      }
      admin_users: {
        Row: {
          auth_uid: string | null
          created_at: string
          department_id: string | null
          department_name: string | null
          email: string
          id: string
          last_login: string | null
          name: string
          role: string
          school_name: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          auth_uid?: string | null
          created_at?: string
          department_id?: string | null
          department_name?: string | null
          email: string
          id?: string
          last_login?: string | null
          name: string
          role: string
          school_name?: string | null
          status?: string
        }
        Update: {
          auth_uid?: string | null
          created_at?: string
          department_id?: string | null
          department_name?: string | null
          email?: string
          id?: string
          last_login?: string | null
          name?: string
          role?: string
          school_name?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_users_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      alumni: {
        Row: {
          auth_uid: string | null
          batch: string
          bio: string | null
          city: string
          country: string
          current_designation: string
          current_organization: string
          dashboard_id: string | null
          department_id: string
          department_name: string
          email: string
          full_name: string
          github_url: string | null
          graduation_year: number
          id: string
          linkedin_url: string | null
          mentoring_available: boolean
          mentoring_note: string | null
          mentoring_topics: string[]
          pass_certificate_name: string | null
          pass_certificate_path: string | null
          pass_certificate_type: string | null
          phone: string | null
          portfolio_url: string | null
          programme: string
          registered_at: string
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          school_name: string
          skills: string[]
          status: string
        }
        ComputedFields: never
        Insert: {
          auth_uid?: string | null
          batch: string
          bio?: string | null
          city: string
          country?: string
          current_designation: string
          current_organization: string
          dashboard_id?: string | null
          department_id: string
          department_name: string
          email: string
          full_name: string
          github_url?: string | null
          graduation_year: number
          id?: string
          linkedin_url?: string | null
          mentoring_available?: boolean
          mentoring_note?: string | null
          mentoring_topics?: string[]
          pass_certificate_name?: string | null
          pass_certificate_path?: string | null
          pass_certificate_type?: string | null
          phone?: string | null
          portfolio_url?: string | null
          programme: string
          registered_at?: string
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          school_name: string
          skills?: string[]
          status?: string
        }
        Update: {
          auth_uid?: string | null
          batch?: string
          bio?: string | null
          city?: string
          country?: string
          current_designation?: string
          current_organization?: string
          dashboard_id?: string | null
          department_id?: string
          department_name?: string
          email?: string
          full_name?: string
          github_url?: string | null
          graduation_year?: number
          id?: string
          linkedin_url?: string | null
          mentoring_available?: boolean
          mentoring_note?: string | null
          mentoring_topics?: string[]
          pass_certificate_name?: string | null
          pass_certificate_path?: string | null
          pass_certificate_type?: string | null
          phone?: string | null
          portfolio_url?: string | null
          programme?: string
          registered_at?: string
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          school_name?: string
          skills?: string[]
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "alumni_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      departments: {
        Row: {
          code: string
          degrees_offered: string[]
          id: string
          name: string
          school_id: string
          school_name: string
        }
        ComputedFields: never
        Insert: {
          code: string
          degrees_offered?: string[]
          id: string
          name: string
          school_id: string
          school_name: string
        }
        Update: {
          code?: string
          degrees_offered?: string[]
          id?: string
          name?: string
          school_id?: string
          school_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "departments_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      event_rsvps: {
        Row: {
          attendance_mode: string | null
          created_at: string
          department_name: string | null
          event_id: string
          focus_area: string | null
          id: string
          portfolio_or_resume_url: string | null
          programme: string | null
          questions_or_notes: string | null
          student_email: string | null
          student_id: string
          student_name: string
          student_phone: string | null
          student_roll: string
        }
        ComputedFields: never
        Insert: {
          attendance_mode?: string | null
          created_at?: string
          department_name?: string | null
          event_id: string
          focus_area?: string | null
          id?: string
          portfolio_or_resume_url?: string | null
          programme?: string | null
          questions_or_notes?: string | null
          student_email?: string | null
          student_id: string
          student_name: string
          student_phone?: string | null
          student_roll: string
        }
        Update: {
          attendance_mode?: string | null
          created_at?: string
          department_name?: string | null
          event_id?: string
          focus_area?: string | null
          id?: string
          portfolio_or_resume_url?: string | null
          programme?: string | null
          questions_or_notes?: string | null
          student_email?: string | null
          student_id?: string
          student_name?: string
          student_phone?: string | null
          student_roll?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_rsvps_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_rsvps_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          author_admin_id: string | null
          author_alumni_id: string | null
          button_label: string
          category: string
          category_label: string
          created_at: string
          created_by: string
          date_badge: string
          department_id: string | null
          department_name: string
          description: string
          event_time: string
          id: string
          location: string
          rsvp_count: number
          target_department_ids: string[]
          title: string
        }
        ComputedFields: never
        Insert: {
          author_admin_id?: string | null
          author_alumni_id?: string | null
          button_label?: string
          category: string
          category_label: string
          created_at?: string
          created_by: string
          date_badge: string
          department_id?: string | null
          department_name: string
          description: string
          event_time: string
          id?: string
          location: string
          rsvp_count?: number
          target_department_ids?: string[]
          title: string
        }
        Update: {
          author_admin_id?: string | null
          author_alumni_id?: string | null
          button_label?: string
          category?: string
          category_label?: string
          created_at?: string
          created_by?: string
          date_badge?: string
          department_id?: string | null
          department_name?: string
          description?: string
          event_time?: string
          id?: string
          location?: string
          rsvp_count?: number
          target_department_ids?: string[]
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_author_admin_id_fkey"
            columns: ["author_admin_id"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_author_alumni_id_fkey"
            columns: ["author_alumni_id"]
            isOneToOne: false
            referencedRelation: "alumni"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_author_alumni_id_fkey"
            columns: ["author_alumni_id"]
            isOneToOne: false
            referencedRelation: "alumni_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      job_applications: {
        Row: {
          alumni_id: string | null
          company: string
          created_at: string
          department_name: string
          id: string
          job_id: string
          job_title: string
          note: string
          programme: string
          status: string
          student_email: string
          student_id: string
          student_name: string
          student_roll: string
        }
        ComputedFields: never
        Insert: {
          alumni_id?: string | null
          company: string
          created_at?: string
          department_name: string
          id?: string
          job_id: string
          job_title: string
          note: string
          programme: string
          status?: string
          student_email: string
          student_id: string
          student_name: string
          student_roll: string
        }
        Update: {
          alumni_id?: string | null
          company?: string
          created_at?: string
          department_name?: string
          id?: string
          job_id?: string
          job_title?: string
          note?: string
          programme?: string
          status?: string
          student_email?: string
          student_id?: string
          student_name?: string
          student_roll?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_applications_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_applications_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      jobs: {
        Row: {
          apply_url_or_email: string
          author_admin_id: string | null
          author_alumni_id: string | null
          batch: string
          company: string
          created_at: string
          department_id: string | null
          department_name: string
          description: string
          experience_level: string
          id: string
          job_type: string
          location: string
          poster_email: string
          poster_name: string
          requirements: string
          target_department_ids: string[]
          title: string
        }
        ComputedFields: never
        Insert: {
          apply_url_or_email: string
          author_admin_id?: string | null
          author_alumni_id?: string | null
          batch: string
          company: string
          created_at?: string
          department_id?: string | null
          department_name: string
          description: string
          experience_level: string
          id?: string
          job_type: string
          location: string
          poster_email: string
          poster_name: string
          requirements: string
          target_department_ids?: string[]
          title: string
        }
        Update: {
          apply_url_or_email?: string
          author_admin_id?: string | null
          author_alumni_id?: string | null
          batch?: string
          company?: string
          created_at?: string
          department_id?: string | null
          department_name?: string
          description?: string
          experience_level?: string
          id?: string
          job_type?: string
          location?: string
          poster_email?: string
          poster_name?: string
          requirements?: string
          target_department_ids?: string[]
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "jobs_author_admin_id_fkey"
            columns: ["author_admin_id"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jobs_author_alumni_id_fkey"
            columns: ["author_alumni_id"]
            isOneToOne: false
            referencedRelation: "alumni"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jobs_author_alumni_id_fkey"
            columns: ["author_alumni_id"]
            isOneToOne: false
            referencedRelation: "alumni_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jobs_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      mentorship_bookings: {
        Row: {
          alumni_id: string
          alumni_name: string | null
          created_at: string
          department_id: string | null
          department_name: string
          id: string
          message: string
          preferred_date: string
          status: string
          student_email: string
          student_id: string | null
          student_name: string
          student_roll: string
          topic: string
        }
        ComputedFields: never
        Insert: {
          alumni_id: string
          alumni_name?: string | null
          created_at?: string
          department_id?: string | null
          department_name: string
          id?: string
          message: string
          preferred_date: string
          status?: string
          student_email: string
          student_id?: string | null
          student_name: string
          student_roll: string
          topic: string
        }
        Update: {
          alumni_id?: string
          alumni_name?: string | null
          created_at?: string
          department_id?: string | null
          department_name?: string
          id?: string
          message?: string
          preferred_date?: string
          status?: string
          student_email?: string
          student_id?: string | null
          student_name?: string
          student_roll?: string
          topic?: string
        }
        Relationships: [
          {
            foreignKeyName: "mentorship_bookings_alumni_id_fkey"
            columns: ["alumni_id"]
            isOneToOne: false
            referencedRelation: "alumni"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mentorship_bookings_alumni_id_fkey"
            columns: ["alumni_id"]
            isOneToOne: false
            referencedRelation: "alumni_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mentorship_bookings_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mentorship_bookings_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      notices: {
        Row: {
          author_admin_id: string | null
          content: string
          created_at: string
          created_by: string
          department_id: string | null
          department_name: string
          display_date: string
          id: string
          is_pinned: boolean
          target_department_ids: string[]
          title: string
        }
        ComputedFields: never
        Insert: {
          author_admin_id?: string | null
          content: string
          created_at?: string
          created_by: string
          department_id?: string | null
          department_name: string
          display_date: string
          id?: string
          is_pinned?: boolean
          target_department_ids?: string[]
          title: string
        }
        Update: {
          author_admin_id?: string | null
          content?: string
          created_at?: string
          created_by?: string
          department_id?: string | null
          department_name?: string
          display_date?: string
          id?: string
          is_pinned?: boolean
          target_department_ids?: string[]
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "notices_author_admin_id_fkey"
            columns: ["author_admin_id"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notices_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      schools: {
        Row: {
          code: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          code: string
          id: string
          name: string
        }
        Update: {
          code?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      stories: {
        Row: {
          author_admin_id: string | null
          author_alumni_id: string | null
          author_name: string
          batch: string
          category: string
          created_at: string
          created_by: string
          department_id: string
          department_name: string
          designation: string
          full_story: string | null
          id: string
          image_url: string | null
          quote: string
          title: string
        }
        ComputedFields: never
        Insert: {
          author_admin_id?: string | null
          author_alumni_id?: string | null
          author_name: string
          batch: string
          category: string
          created_at?: string
          created_by: string
          department_id: string
          department_name: string
          designation: string
          full_story?: string | null
          id?: string
          image_url?: string | null
          quote: string
          title: string
        }
        Update: {
          author_admin_id?: string | null
          author_alumni_id?: string | null
          author_name?: string
          batch?: string
          category?: string
          created_at?: string
          created_by?: string
          department_id?: string
          department_name?: string
          designation?: string
          full_story?: string | null
          id?: string
          image_url?: string | null
          quote?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "stories_author_admin_id_fkey"
            columns: ["author_admin_id"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stories_author_alumni_id_fkey"
            columns: ["author_alumni_id"]
            isOneToOne: false
            referencedRelation: "alumni"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stories_author_alumni_id_fkey"
            columns: ["author_alumni_id"]
            isOneToOne: false
            referencedRelation: "alumni_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stories_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      students: {
        Row: {
          auth_uid: string | null
          batch: string
          current_semester: string
          department_id: string
          department_name: string
          email: string
          full_name: string
          id: string
          programme: string
          registered_at: string
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          roll_number: string
          school_name: string
          status: string
        }
        ComputedFields: never
        Insert: {
          auth_uid?: string | null
          batch: string
          current_semester: string
          department_id: string
          department_name: string
          email: string
          full_name: string
          id?: string
          programme: string
          registered_at?: string
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          roll_number: string
          school_name: string
          status?: string
        }
        Update: {
          auth_uid?: string | null
          batch?: string
          current_semester?: string
          department_id?: string
          department_name?: string
          email?: string
          full_name?: string
          id?: string
          programme?: string
          registered_at?: string
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          roll_number?: string
          school_name?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "students_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      alumni_directory: {
        Row: {
          batch: string | null
          bio: string | null
          city: string | null
          country: string | null
          current_designation: string | null
          current_organization: string | null
          department_id: string | null
          department_name: string | null
          full_name: string | null
          github_url: string | null
          graduation_year: number | null
          id: string | null
          linkedin_url: string | null
          mentoring_available: boolean | null
          mentoring_note: string | null
          mentoring_topics: string[] | null
          portfolio_url: string | null
          programme: string | null
          school_name: string | null
          skills: string[] | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          batch?: string | null
          bio?: string | null
          city?: string | null
          country?: string | null
          current_designation?: string | null
          current_organization?: string | null
          department_id?: string | null
          department_name?: string | null
          full_name?: string | null
          github_url?: string | null
          graduation_year?: number | null
          id?: string | null
          linkedin_url?: string | null
          mentoring_available?: boolean | null
          mentoring_note?: string | null
          mentoring_topics?: string[] | null
          portfolio_url?: string | null
          programme?: string | null
          school_name?: string | null
          skills?: string[] | null
          status?: string | null
        }
        Update: {
          batch?: string | null
          bio?: string | null
          city?: string | null
          country?: string | null
          current_designation?: string | null
          current_organization?: string | null
          department_id?: string | null
          department_name?: string | null
          full_name?: string | null
          github_url?: string | null
          graduation_year?: number | null
          id?: string | null
          linkedin_url?: string | null
          mentoring_available?: boolean | null
          mentoring_note?: string | null
          mentoring_topics?: string[] | null
          portfolio_url?: string | null
          programme?: string | null
          school_name?: string | null
          skills?: string[] | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "alumni_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      [_ in never]: never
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
    Enums: {},
  },
} as const

