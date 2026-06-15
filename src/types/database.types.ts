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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      ai_logs: {
        Row: {
          accepted: boolean | null
          call_type: string
          client_id: string | null
          created_at: string
          id: string
          profile_completeness_at_call: string | null
          prompt_id: string | null
          response_summary: string | null
          tokens_used: number | null
          trainer_id: string
        }
        Insert: {
          accepted?: boolean | null
          call_type: string
          client_id?: string | null
          created_at?: string
          id?: string
          profile_completeness_at_call?: string | null
          prompt_id?: string | null
          response_summary?: string | null
          tokens_used?: number | null
          trainer_id: string
        }
        Update: {
          accepted?: boolean | null
          call_type?: string
          client_id?: string | null
          created_at?: string
          id?: string
          profile_completeness_at_call?: string | null
          prompt_id?: string | null
          response_summary?: string | null
          tokens_used?: number | null
          trainer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_logs_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_logs_prompt_id_fkey"
            columns: ["prompt_id"]
            isOneToOne: false
            referencedRelation: "ai_prompts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_logs_trainer_id_fkey"
            columns: ["trainer_id"]
            isOneToOne: false
            referencedRelation: "trainers"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_prompts: {
        Row: {
          call_type: string
          created_at: string
          id: string
          is_active: boolean | null
          prompt_text: string
          version: number
        }
        Insert: {
          call_type: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          prompt_text: string
          version?: number
        }
        Update: {
          call_type?: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          prompt_text?: string
          version?: number
        }
        Relationships: []
      }
      assessments: {
        Row: {
          assessment_type: string | null
          balance_left_sec: number | null
          balance_right_sec: number | null
          client_id: string
          created_at: string
          date: string
          grip_strength: string | null
          id: string
          pain_level: number | null
          rom_notes: string | null
          sit_to_stand_reps: number | null
          trainer_id: string
          trainer_notes: string | null
        }
        Insert: {
          assessment_type?: string | null
          balance_left_sec?: number | null
          balance_right_sec?: number | null
          client_id: string
          created_at?: string
          date?: string
          grip_strength?: string | null
          id?: string
          pain_level?: number | null
          rom_notes?: string | null
          sit_to_stand_reps?: number | null
          trainer_id: string
          trainer_notes?: string | null
        }
        Update: {
          assessment_type?: string | null
          balance_left_sec?: number | null
          balance_right_sec?: number | null
          client_id?: string
          created_at?: string
          date?: string
          grip_strength?: string | null
          id?: string
          pain_level?: number | null
          rom_notes?: string | null
          sit_to_stand_reps?: number | null
          trainer_id?: string
          trainer_notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "assessments_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessments_trainer_id_fkey"
            columns: ["trainer_id"]
            isOneToOne: false
            referencedRelation: "trainers"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string
          id: string
          ip_address: string | null
          new_value: Json | null
          old_value: Json | null
          record_id: string | null
          table_name: string
          trainer_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          id?: string
          ip_address?: string | null
          new_value?: Json | null
          old_value?: Json | null
          record_id?: string | null
          table_name: string
          trainer_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          ip_address?: string | null
          new_value?: Json | null
          old_value?: Json | null
          record_id?: string | null
          table_name?: string
          trainer_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_trainer_id_fkey"
            columns: ["trainer_id"]
            isOneToOne: false
            referencedRelation: "trainers"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          age_range: string | null
          created_at: string
          deleted_at: string | null
          disliked_exercises: Json | null
          emergency_contact_name: string | null
          emergency_contact_phone: string | null
          equipment_preferences: Json | null
          fitness_level: string | null
          goals: Json | null
          id: string
          liked_exercises: Json | null
          limitations: Json | null
          medical_flags: Json | null
          medications: string | null
          name: string
          pain_notes: string | null
          parq_date: string | null
          parq_on_file: boolean | null
          profile_completeness: string | null
          status: string | null
          trainer_id: string
          trainer_notes: string | null
          training_frequency: string | null
          waiver_date: string | null
          waiver_on_file: boolean | null
        }
        Insert: {
          age_range?: string | null
          created_at?: string
          deleted_at?: string | null
          disliked_exercises?: Json | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          equipment_preferences?: Json | null
          fitness_level?: string | null
          goals?: Json | null
          id?: string
          liked_exercises?: Json | null
          limitations?: Json | null
          medical_flags?: Json | null
          medications?: string | null
          name: string
          pain_notes?: string | null
          parq_date?: string | null
          parq_on_file?: boolean | null
          profile_completeness?: string | null
          status?: string | null
          trainer_id: string
          trainer_notes?: string | null
          training_frequency?: string | null
          waiver_date?: string | null
          waiver_on_file?: boolean | null
        }
        Update: {
          age_range?: string | null
          created_at?: string
          deleted_at?: string | null
          disliked_exercises?: Json | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          equipment_preferences?: Json | null
          fitness_level?: string | null
          goals?: Json | null
          id?: string
          liked_exercises?: Json | null
          limitations?: Json | null
          medical_flags?: Json | null
          medications?: string | null
          name?: string
          pain_notes?: string | null
          parq_date?: string | null
          parq_on_file?: boolean | null
          profile_completeness?: string | null
          status?: string | null
          trainer_id?: string
          trainer_notes?: string | null
          training_frequency?: string | null
          waiver_date?: string | null
          waiver_on_file?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "clients_trainer_id_fkey"
            columns: ["trainer_id"]
            isOneToOne: false
            referencedRelation: "trainers"
            referencedColumns: ["id"]
          },
        ]
      }
      exercises: {
        Row: {
          category: string
          created_at: string
          default_cue: string | null
          equipment_needed: string | null
          id: string
          is_archived: boolean | null
          modification_notes: string | null
          name: string
          trainer_id: string | null
        }
        Insert: {
          category: string
          created_at?: string
          default_cue?: string | null
          equipment_needed?: string | null
          id?: string
          is_archived?: boolean | null
          modification_notes?: string | null
          name: string
          trainer_id?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          default_cue?: string | null
          equipment_needed?: string | null
          id?: string
          is_archived?: boolean | null
          modification_notes?: string | null
          name?: string
          trainer_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "exercises_trainer_id_fkey"
            columns: ["trainer_id"]
            isOneToOne: false
            referencedRelation: "trainers"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_flags: {
        Row: {
          created_at: string
          enabled: boolean | null
          feature_name: string
          id: string
          trainer_id: string | null
        }
        Insert: {
          created_at?: string
          enabled?: boolean | null
          feature_name: string
          id?: string
          trainer_id?: string | null
        }
        Update: {
          created_at?: string
          enabled?: boolean | null
          feature_name?: string
          id?: string
          trainer_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "feature_flags_trainer_id_fkey"
            columns: ["trainer_id"]
            isOneToOne: false
            referencedRelation: "trainers"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          contact_email: string | null
          contact_name: string | null
          created_at: string
          deleted_at: string | null
          id: string
          name: string
          plan: string | null
          slug: string
        }
        Insert: {
          contact_email?: string | null
          contact_name?: string | null
          created_at?: string
          deleted_at?: string | null
          id?: string
          name: string
          plan?: string | null
          slug: string
        }
        Update: {
          contact_email?: string | null
          contact_name?: string | null
          created_at?: string
          deleted_at?: string | null
          id?: string
          name?: string
          plan?: string | null
          slug?: string
        }
        Relationships: []
      }
      programs: {
        Row: {
          client_id: string
          created_at: string
          deleted_at: string | null
          end_date: string | null
          goal_description: string | null
          id: string
          phase_name: string | null
          start_date: string | null
          status: string | null
          title: string
          trainer_id: string
        }
        Insert: {
          client_id: string
          created_at?: string
          deleted_at?: string | null
          end_date?: string | null
          goal_description?: string | null
          id?: string
          phase_name?: string | null
          start_date?: string | null
          status?: string | null
          title: string
          trainer_id: string
        }
        Update: {
          client_id?: string
          created_at?: string
          deleted_at?: string | null
          end_date?: string | null
          goal_description?: string | null
          id?: string
          phase_name?: string | null
          start_date?: string | null
          status?: string | null
          title?: string
          trainer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "programs_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "programs_trainer_id_fkey"
            columns: ["trainer_id"]
            isOneToOne: false
            referencedRelation: "trainers"
            referencedColumns: ["id"]
          },
        ]
      }
      progress_metrics: {
        Row: {
          client_id: string
          created_at: string
          date: string
          id: string
          metric_name: string
          notes: string | null
          source: string | null
          unit: string | null
          value: number
        }
        Insert: {
          client_id: string
          created_at?: string
          date?: string
          id?: string
          metric_name: string
          notes?: string | null
          source?: string | null
          unit?: string | null
          value: number
        }
        Update: {
          client_id?: string
          created_at?: string
          date?: string
          id?: string
          metric_name?: string
          notes?: string | null
          source?: string | null
          unit?: string | null
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "progress_metrics_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      progress_reports: {
        Row: {
          client_id: string
          created_at: string
          exported_at: string | null
          goal_description: string | null
          goal_target_date: string | null
          id: string
          on_track: boolean | null
          period_end: string
          period_start: string
          summary: string | null
          trainer_id: string
          trainer_recommendation: string | null
        }
        Insert: {
          client_id: string
          created_at?: string
          exported_at?: string | null
          goal_description?: string | null
          goal_target_date?: string | null
          id?: string
          on_track?: boolean | null
          period_end: string
          period_start: string
          summary?: string | null
          trainer_id: string
          trainer_recommendation?: string | null
        }
        Update: {
          client_id?: string
          created_at?: string
          exported_at?: string | null
          goal_description?: string | null
          goal_target_date?: string | null
          id?: string
          on_track?: boolean | null
          period_end?: string
          period_start?: string
          summary?: string | null
          trainer_id?: string
          trainer_recommendation?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "progress_reports_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "progress_reports_trainer_id_fkey"
            columns: ["trainer_id"]
            isOneToOne: false
            referencedRelation: "trainers"
            referencedColumns: ["id"]
          },
        ]
      }
      session_exercise_logs: {
        Row: {
          actual_reps: number | null
          actual_sets: number | null
          actual_weight: string | null
          created_at: string
          id: string
          modification_made: string | null
          pain_noted: boolean | null
          session_log_id: string
          synced_at: string | null
          workout_exercise_id: string | null
        }
        Insert: {
          actual_reps?: number | null
          actual_sets?: number | null
          actual_weight?: string | null
          created_at?: string
          id?: string
          modification_made?: string | null
          pain_noted?: boolean | null
          session_log_id: string
          synced_at?: string | null
          workout_exercise_id?: string | null
        }
        Update: {
          actual_reps?: number | null
          actual_sets?: number | null
          actual_weight?: string | null
          created_at?: string
          id?: string
          modification_made?: string | null
          pain_noted?: boolean | null
          session_log_id?: string
          synced_at?: string | null
          workout_exercise_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "session_exercise_logs_session_log_id_fkey"
            columns: ["session_log_id"]
            isOneToOne: false
            referencedRelation: "session_logs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_exercise_logs_workout_exercise_id_fkey"
            columns: ["workout_exercise_id"]
            isOneToOne: false
            referencedRelation: "workout_exercises"
            referencedColumns: ["id"]
          },
        ]
      }
      session_logs: {
        Row: {
          avoid_next: string | null
          client_id: string
          completed: string | null
          created_at: string
          energy_level: number | null
          id: string
          logged_at: string
          mobility_observations: string | null
          next_focus: string | null
          pain_notes: string | null
          trainer_id: string
          went_well: string | null
          workout_id: string
        }
        Insert: {
          avoid_next?: string | null
          client_id: string
          completed?: string | null
          created_at?: string
          energy_level?: number | null
          id?: string
          logged_at?: string
          mobility_observations?: string | null
          next_focus?: string | null
          pain_notes?: string | null
          trainer_id: string
          went_well?: string | null
          workout_id: string
        }
        Update: {
          avoid_next?: string | null
          client_id?: string
          completed?: string | null
          created_at?: string
          energy_level?: number | null
          id?: string
          logged_at?: string
          mobility_observations?: string | null
          next_focus?: string | null
          pain_notes?: string | null
          trainer_id?: string
          went_well?: string | null
          workout_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_logs_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_logs_trainer_id_fkey"
            columns: ["trainer_id"]
            isOneToOne: false
            referencedRelation: "trainers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_logs_workout_id_fkey"
            columns: ["workout_id"]
            isOneToOne: false
            referencedRelation: "workouts"
            referencedColumns: ["id"]
          },
        ]
      }
      trainers: {
        Row: {
          business_name: string | null
          created_at: string
          default_cooldown: Json | null
          default_warmup: Json | null
          deleted_at: string | null
          email: string
          id: string
          invite_accepted_at: string | null
          invite_token: string | null
          logo_url: string | null
          name: string
          organization_id: string | null
          preferred_cues: Json | null
          role: string | null
        }
        Insert: {
          business_name?: string | null
          created_at?: string
          default_cooldown?: Json | null
          default_warmup?: Json | null
          deleted_at?: string | null
          email: string
          id?: string
          invite_accepted_at?: string | null
          invite_token?: string | null
          logo_url?: string | null
          name: string
          organization_id?: string | null
          preferred_cues?: Json | null
          role?: string | null
        }
        Update: {
          business_name?: string | null
          created_at?: string
          default_cooldown?: Json | null
          default_warmup?: Json | null
          deleted_at?: string | null
          email?: string
          id?: string
          invite_accepted_at?: string | null
          invite_token?: string | null
          logo_url?: string | null
          name?: string
          organization_id?: string | null
          preferred_cues?: Json | null
          role?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "trainers_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      workout_exercises: {
        Row: {
          ai_suggested: boolean | null
          ai_suggestion_accepted: boolean | null
          ai_suggestion_declined_reason: string | null
          ai_suggestion_reason: string | null
          created_at: string
          duration_sec: number | null
          exercise_id: string | null
          id: string
          modifications: string | null
          name: string | null
          order_index: number
          reps: number | null
          sets: number | null
          trainer_cue: string | null
          trainer_substitution_exercise_id: string | null
          weight: string | null
          workout_id: string
        }
        Insert: {
          ai_suggested?: boolean | null
          ai_suggestion_accepted?: boolean | null
          ai_suggestion_declined_reason?: string | null
          ai_suggestion_reason?: string | null
          created_at?: string
          duration_sec?: number | null
          exercise_id?: string | null
          id?: string
          modifications?: string | null
          name?: string | null
          order_index?: number
          reps?: number | null
          sets?: number | null
          trainer_cue?: string | null
          trainer_substitution_exercise_id?: string | null
          weight?: string | null
          workout_id: string
        }
        Update: {
          ai_suggested?: boolean | null
          ai_suggestion_accepted?: boolean | null
          ai_suggestion_declined_reason?: string | null
          ai_suggestion_reason?: string | null
          created_at?: string
          duration_sec?: number | null
          exercise_id?: string | null
          id?: string
          modifications?: string | null
          name?: string | null
          order_index?: number
          reps?: number | null
          sets?: number | null
          trainer_cue?: string | null
          trainer_substitution_exercise_id?: string | null
          weight?: string | null
          workout_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workout_exercises_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workout_exercises_trainer_substitution_exercise_id_fkey"
            columns: ["trainer_substitution_exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workout_exercises_workout_id_fkey"
            columns: ["workout_id"]
            isOneToOne: false
            referencedRelation: "workouts"
            referencedColumns: ["id"]
          },
        ]
      }
      workout_templates: {
        Row: {
          category: string | null
          created_at: string
          deleted_at: string | null
          exercises: Json | null
          id: string
          title: string
          trainer_id: string | null
        }
        Insert: {
          category?: string | null
          created_at?: string
          deleted_at?: string | null
          exercises?: Json | null
          id?: string
          title: string
          trainer_id?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string
          deleted_at?: string | null
          exercises?: Json | null
          id?: string
          title?: string
          trainer_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "workout_templates_trainer_id_fkey"
            columns: ["trainer_id"]
            isOneToOne: false
            referencedRelation: "trainers"
            referencedColumns: ["id"]
          },
        ]
      }
      workouts: {
        Row: {
          ai_draft_used: boolean | null
          client_id: string
          created_at: string
          date: string
          deleted_at: string | null
          entry_mode: string | null
          equipment_available: Json | null
          id: string
          intensity: string | null
          limitations_today: string | null
          program_id: string | null
          session_focus: string | null
          session_length_min: number | null
          trainer_id: string
          trainer_notes: string | null
        }
        Insert: {
          ai_draft_used?: boolean | null
          client_id: string
          created_at?: string
          date?: string
          deleted_at?: string | null
          entry_mode?: string | null
          equipment_available?: Json | null
          id?: string
          intensity?: string | null
          limitations_today?: string | null
          program_id?: string | null
          session_focus?: string | null
          session_length_min?: number | null
          trainer_id: string
          trainer_notes?: string | null
        }
        Update: {
          ai_draft_used?: boolean | null
          client_id?: string
          created_at?: string
          date?: string
          deleted_at?: string | null
          entry_mode?: string | null
          equipment_available?: Json | null
          id?: string
          intensity?: string | null
          limitations_today?: string | null
          program_id?: string | null
          session_focus?: string | null
          session_length_min?: number | null
          trainer_id?: string
          trainer_notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "workouts_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workouts_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workouts_trainer_id_fkey"
            columns: ["trainer_id"]
            isOneToOne: false
            referencedRelation: "trainers"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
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
