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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      announcements: {
        Row: {
          body: string
          created_by: string | null
          id: string
          published_at: string
          target_class: string | null
          title: string
          tuition_id: string
          xp_bonus: number | null
        }
        ComputedFields: never
        Insert: {
          body: string
          created_by?: string | null
          id?: string
          published_at?: string
          target_class?: string | null
          title: string
          tuition_id: string
          xp_bonus?: number | null
        }
        Update: {
          body?: string
          created_by?: string | null
          id?: string
          published_at?: string
          target_class?: string | null
          title?: string
          tuition_id?: string
          xp_bonus?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "announcements_tuition_id_fkey"
            columns: ["tuition_id"]
            isOneToOne: false
            referencedRelation: "tuitions"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          entity_id: string | null
          entity_type: string
          id: string
          ip_address: string | null
          tuition_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type: string
          id?: string
          ip_address?: string | null
          tuition_id?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string
          id?: string
          ip_address?: string | null
          tuition_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_tuition_id_fkey"
            columns: ["tuition_id"]
            isOneToOne: false
            referencedRelation: "tuitions"
            referencedColumns: ["id"]
          },
        ]
      }
      challenges: {
        Row: {
          created_at: string
          description: string
          difficulty: string
          end_date: string | null
          id: string
          is_active: boolean | null
          start_date: string | null
          title: string
          tuition_id: string
          type: string | null
          xp_reward: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          difficulty: string
          end_date?: string | null
          id?: string
          is_active?: boolean | null
          start_date?: string | null
          title: string
          tuition_id: string
          type?: string | null
          xp_reward: number
        }
        Update: {
          created_at?: string
          description?: string
          difficulty?: string
          end_date?: string | null
          id?: string
          is_active?: boolean | null
          start_date?: string | null
          title?: string
          tuition_id?: string
          type?: string | null
          xp_reward?: number
        }
        Relationships: [
          {
            foreignKeyName: "challenges_tuition_id_fkey"
            columns: ["tuition_id"]
            isOneToOne: false
            referencedRelation: "tuitions"
            referencedColumns: ["id"]
          },
        ]
      }
      class_fees: {
        Row: {
          amount: number
          class: string
          created_at: string
          due_day: number | null
          id: string
          late_fee_amount: number | null
          late_fee_percentage: number | null
          tuition_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          class: string
          created_at?: string
          due_day?: number | null
          id?: string
          late_fee_amount?: number | null
          late_fee_percentage?: number | null
          tuition_id: string
        }
        Update: {
          amount?: number
          class?: string
          created_at?: string
          due_day?: number | null
          id?: string
          late_fee_amount?: number | null
          late_fee_percentage?: number | null
          tuition_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_fees_tuition_id_fkey"
            columns: ["tuition_id"]
            isOneToOne: false
            referencedRelation: "tuitions"
            referencedColumns: ["id"]
          },
        ]
      }
      divisions: {
        Row: {
          class: string
          created_at: string
          id: string
          name: string
          tuition_id: string
        }
        ComputedFields: never
        Insert: {
          class: string
          created_at?: string
          id?: string
          name: string
          tuition_id: string
        }
        Update: {
          class?: string
          created_at?: string
          id?: string
          name?: string
          tuition_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "divisions_tuition_id_fkey"
            columns: ["tuition_id"]
            isOneToOne: false
            referencedRelation: "tuitions"
            referencedColumns: ["id"]
          },
        ]
      }
      faculty: {
        Row: {
          created_at: string
          email: string | null
          id: string
          name: string
          phone: string | null
          tuition_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          name: string
          phone?: string | null
          tuition_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          phone?: string | null
          tuition_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "faculty_tuition_id_fkey"
            columns: ["tuition_id"]
            isOneToOne: false
            referencedRelation: "tuitions"
            referencedColumns: ["id"]
          },
        ]
      }
      faculty_payments: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          faculty_id: string
          id: string
          notes: string | null
          payment_date: string
          payment_method: string | null
          payment_reference: string | null
          salary_month: string | null
          session_id: string | null
          tuition_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          faculty_id: string
          id?: string
          notes?: string | null
          payment_date?: string
          payment_method?: string | null
          payment_reference?: string | null
          salary_month?: string | null
          session_id?: string | null
          tuition_id: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          faculty_id?: string
          id?: string
          notes?: string | null
          payment_date?: string
          payment_method?: string | null
          payment_reference?: string | null
          salary_month?: string | null
          session_id?: string | null
          tuition_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "faculty_payments_faculty_id_fkey"
            columns: ["faculty_id"]
            isOneToOne: false
            referencedRelation: "faculty"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "faculty_payments_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "faculty_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "faculty_payments_tuition_id_fkey"
            columns: ["tuition_id"]
            isOneToOne: false
            referencedRelation: "tuitions"
            referencedColumns: ["id"]
          },
        ]
      }
      faculty_rates: {
        Row: {
          class: string
          created_at: string
          faculty_id: string
          hourly_rate: number
          id: string
          tuition_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          class: string
          created_at?: string
          faculty_id: string
          hourly_rate?: number
          id?: string
          tuition_id: string
          updated_at?: string
        }
        Update: {
          class?: string
          created_at?: string
          faculty_id?: string
          hourly_rate?: number
          id?: string
          tuition_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "faculty_rates_faculty_id_fkey"
            columns: ["faculty_id"]
            isOneToOne: false
            referencedRelation: "faculty"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "faculty_rates_tuition_id_fkey"
            columns: ["tuition_id"]
            isOneToOne: false
            referencedRelation: "tuitions"
            referencedColumns: ["id"]
          },
        ]
      }
      faculty_sessions: {
        Row: {
          amount: number
          class: string
          created_at: string
          created_by: string | null
          faculty_id: string
          hourly_rate: number
          hours: number
          id: string
          notes: string | null
          session_date: string
          subject_id: string | null
          tuition_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          class: string
          created_at?: string
          created_by?: string | null
          faculty_id: string
          hourly_rate?: number
          hours?: number
          id?: string
          notes?: string | null
          session_date?: string
          subject_id?: string | null
          tuition_id: string
          updated_at?: string
        }
        Update: {
          amount?: number
          class?: string
          created_at?: string
          created_by?: string | null
          faculty_id?: string
          hourly_rate?: number
          hours?: number
          id?: string
          notes?: string | null
          session_date?: string
          subject_id?: string | null
          tuition_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "faculty_sessions_faculty_id_fkey"
            columns: ["faculty_id"]
            isOneToOne: false
            referencedRelation: "faculty"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "faculty_sessions_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "faculty_sessions_tuition_id_fkey"
            columns: ["tuition_id"]
            isOneToOne: false
            referencedRelation: "tuitions"
            referencedColumns: ["id"]
          },
        ]
      }
      faculty_subjects: {
        Row: {
          created_at: string
          faculty_id: string
          id: string
          subject_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          faculty_id: string
          id?: string
          subject_id: string
        }
        Update: {
          created_at?: string
          faculty_id?: string
          id?: string
          subject_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "faculty_subjects_faculty_id_fkey"
            columns: ["faculty_id"]
            isOneToOne: false
            referencedRelation: "faculty"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "faculty_subjects_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      fee_payments: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          fee_id: string
          id: string
          notes: string | null
          payment_date: string
          payment_method: string | null
          payment_reference: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          fee_id: string
          id?: string
          notes?: string | null
          payment_date?: string
          payment_method?: string | null
          payment_reference?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          fee_id?: string
          id?: string
          notes?: string | null
          payment_date?: string
          payment_method?: string | null
          payment_reference?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fee_payments_fee_id_fkey"
            columns: ["fee_id"]
            isOneToOne: false
            referencedRelation: "student_fees"
            referencedColumns: ["id"]
          },
        ]
      }
      homework: {
        Row: {
          class: string
          created_at: string
          description: string | null
          due_date: string
          id: string
          subject_id: string | null
          title: string
          tuition_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          class: string
          created_at?: string
          description?: string | null
          due_date: string
          id?: string
          subject_id?: string | null
          title: string
          tuition_id: string
          updated_at?: string
        }
        Update: {
          class?: string
          created_at?: string
          description?: string | null
          due_date?: string
          id?: string
          subject_id?: string | null
          title?: string
          tuition_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "homework_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "homework_tuition_id_fkey"
            columns: ["tuition_id"]
            isOneToOne: false
            referencedRelation: "tuitions"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_settings: {
        Row: {
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          tuition_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          phone?: string | null
          tuition_id?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          tuition_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_tuition_id_fkey"
            columns: ["tuition_id"]
            isOneToOne: false
            referencedRelation: "tuitions"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          tuition_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          tuition_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          tuition_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_tuition_id_fkey"
            columns: ["tuition_id"]
            isOneToOne: false
            referencedRelation: "tuitions"
            referencedColumns: ["id"]
          },
        ]
      }
      rooms: {
        Row: {
          capacity: number | null
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          tuition_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          capacity?: number | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          tuition_id: string
          updated_at?: string
        }
        Update: {
          capacity?: number | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          tuition_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rooms_tuition_id_fkey"
            columns: ["tuition_id"]
            isOneToOne: false
            referencedRelation: "tuitions"
            referencedColumns: ["id"]
          },
        ]
      }
      student_attendance: {
        Row: {
          created_at: string
          date: string
          faculty_id: string | null
          id: string
          notes: string | null
          status: string
          student_id: string | null
          subject_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date: string
          faculty_id?: string | null
          id?: string
          notes?: string | null
          status: string
          student_id?: string | null
          subject_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          date?: string
          faculty_id?: string | null
          id?: string
          notes?: string | null
          status?: string
          student_id?: string | null
          subject_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_attendance_faculty_id_fkey"
            columns: ["faculty_id"]
            isOneToOne: false
            referencedRelation: "faculty"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_attendance_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      student_badges: {
        Row: {
          badge_id: string
          earned_at: string
          id: string
          student_id: string | null
        }
        ComputedFields: never
        Insert: {
          badge_id: string
          earned_at?: string
          id?: string
          student_id?: string | null
        }
        Update: {
          badge_id?: string
          earned_at?: string
          id?: string
          student_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_badges_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      student_challenges: {
        Row: {
          challenge_id: string | null
          completed_at: string
          id: string
          status: string | null
          student_id: string | null
        }
        ComputedFields: never
        Insert: {
          challenge_id?: string | null
          completed_at?: string
          id?: string
          status?: string | null
          student_id?: string | null
        }
        Update: {
          challenge_id?: string | null
          completed_at?: string
          id?: string
          status?: string | null
          student_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_challenges_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_challenges_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      student_fees: {
        Row: {
          amount: number
          created_at: string
          discount_amount: number | null
          discount_reason: string | null
          due_date: string
          fee_type: string | null
          id: string
          notes: string | null
          paid_date: string | null
          partial_amount_paid: number | null
          payment_method: string | null
          payment_reference: string | null
          status: string
          student_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          discount_amount?: number | null
          discount_reason?: string | null
          due_date: string
          fee_type?: string | null
          id?: string
          notes?: string | null
          paid_date?: string | null
          partial_amount_paid?: number | null
          payment_method?: string | null
          payment_reference?: string | null
          status: string
          student_id?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          discount_amount?: number | null
          discount_reason?: string | null
          due_date?: string
          fee_type?: string | null
          id?: string
          notes?: string | null
          paid_date?: string | null
          partial_amount_paid?: number | null
          payment_method?: string | null
          payment_reference?: string | null
          status?: string
          student_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_fees_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      student_rewards: {
        Row: {
          id: string
          purchased_at: string
          reward_id: string
          student_id: string | null
          used: boolean
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          purchased_at?: string
          reward_id: string
          student_id?: string | null
          used?: boolean
          used_at?: string | null
        }
        Update: {
          id?: string
          purchased_at?: string
          reward_id?: string
          student_id?: string | null
          used?: boolean
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_rewards_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      student_test_results: {
        Row: {
          created_at: string
          id: string
          is_absent: boolean
          marks: number
          student_id: string | null
          test_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_absent?: boolean
          marks: number
          student_id?: string | null
          test_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          is_absent?: boolean
          marks?: number
          student_id?: string | null
          test_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_test_results_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_test_results_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "weekly_tests"
            referencedColumns: ["id"]
          },
        ]
      }
      student_xp: {
        Row: {
          amount: number
          category: string
          created_at: string
          id: string
          student_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          category: string
          created_at?: string
          id?: string
          student_id?: string | null
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          id?: string
          student_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_xp_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      students: {
        Row: {
          address: string | null
          avatar: string | null
          class: string
          created_at: string
          date_of_birth: string | null
          division_id: string | null
          email: string | null
          father_phone: string | null
          gender: string | null
          id: string
          mother_phone: string | null
          name: string
          parent_name: string | null
          parent_phone: string | null
          phone: string | null
          roll_no: number | null
          school_name: string | null
          team: string | null
          total_xp: number
          tuition_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          avatar?: string | null
          class: string
          created_at?: string
          date_of_birth?: string | null
          division_id?: string | null
          email?: string | null
          father_phone?: string | null
          gender?: string | null
          id?: string
          mother_phone?: string | null
          name: string
          parent_name?: string | null
          parent_phone?: string | null
          phone?: string | null
          roll_no?: number | null
          school_name?: string | null
          team?: string | null
          total_xp?: number
          tuition_id: string
          user_id?: string | null
        }
        Update: {
          address?: string | null
          avatar?: string | null
          class?: string
          created_at?: string
          date_of_birth?: string | null
          division_id?: string | null
          email?: string | null
          father_phone?: string | null
          gender?: string | null
          id?: string
          mother_phone?: string | null
          name?: string
          parent_name?: string | null
          parent_phone?: string | null
          phone?: string | null
          roll_no?: number | null
          school_name?: string | null
          team?: string | null
          total_xp?: number
          tuition_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "students_division_id_fkey"
            columns: ["division_id"]
            isOneToOne: false
            referencedRelation: "divisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "students_tuition_id_fkey"
            columns: ["tuition_id"]
            isOneToOne: false
            referencedRelation: "tuitions"
            referencedColumns: ["id"]
          },
        ]
      }
      subjects: {
        Row: {
          class: string
          created_at: string
          id: string
          name: string
          tuition_id: string
        }
        ComputedFields: never
        Insert: {
          class: string
          created_at?: string
          id?: string
          name: string
          tuition_id: string
        }
        Update: {
          class?: string
          created_at?: string
          id?: string
          name?: string
          tuition_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subjects_tuition_id_fkey"
            columns: ["tuition_id"]
            isOneToOne: false
            referencedRelation: "tuitions"
            referencedColumns: ["id"]
          },
        ]
      }
      term_exam_results: {
        Row: {
          created_at: string
          grade: string | null
          id: string
          is_absent: boolean
          marks: number | null
          student_id: string
          subject_id: string
          term_exam_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          grade?: string | null
          id?: string
          is_absent?: boolean
          marks?: number | null
          student_id: string
          subject_id: string
          term_exam_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          grade?: string | null
          id?: string
          is_absent?: boolean
          marks?: number | null
          student_id?: string
          subject_id?: string
          term_exam_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "term_exam_results_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "term_exam_results_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "term_exam_results_term_exam_id_fkey"
            columns: ["term_exam_id"]
            isOneToOne: false
            referencedRelation: "term_exams"
            referencedColumns: ["id"]
          },
        ]
      }
      term_exam_subjects: {
        Row: {
          created_at: string
          exam_date: string | null
          id: string
          max_marks: number
          subject_id: string
          term_exam_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          exam_date?: string | null
          id?: string
          max_marks?: number
          subject_id: string
          term_exam_id: string
        }
        Update: {
          created_at?: string
          exam_date?: string | null
          id?: string
          max_marks?: number
          subject_id?: string
          term_exam_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "term_exam_subjects_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "term_exam_subjects_term_exam_id_fkey"
            columns: ["term_exam_id"]
            isOneToOne: false
            referencedRelation: "term_exams"
            referencedColumns: ["id"]
          },
        ]
      }
      term_exams: {
        Row: {
          academic_year: string
          class: string
          created_at: string
          end_date: string | null
          id: string
          name: string
          start_date: string | null
          term: string
          tuition_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year: string
          class: string
          created_at?: string
          end_date?: string | null
          id?: string
          name: string
          start_date?: string | null
          term: string
          tuition_id: string
          updated_at?: string
        }
        Update: {
          academic_year?: string
          class?: string
          created_at?: string
          end_date?: string | null
          id?: string
          name?: string
          start_date?: string | null
          term?: string
          tuition_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "term_exams_tuition_id_fkey"
            columns: ["tuition_id"]
            isOneToOne: false
            referencedRelation: "tuitions"
            referencedColumns: ["id"]
          },
        ]
      }
      timetable: {
        Row: {
          class: string
          created_at: string
          day_of_week: number
          division_id: string | null
          end_date: string | null
          end_time: string
          event_type: string | null
          faculty_id: string
          id: string
          notes: string | null
          room_id: string | null
          room_number: string | null
          specific_date: string | null
          start_date: string | null
          start_time: string
          subject_id: string
          tuition_id: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          class: string
          created_at?: string
          day_of_week: number
          division_id?: string | null
          end_date?: string | null
          end_time: string
          event_type?: string | null
          faculty_id: string
          id?: string
          notes?: string | null
          room_id?: string | null
          room_number?: string | null
          specific_date?: string | null
          start_date?: string | null
          start_time: string
          subject_id: string
          tuition_id: string
          type?: string
          updated_at?: string
        }
        Update: {
          class?: string
          created_at?: string
          day_of_week?: number
          division_id?: string | null
          end_date?: string | null
          end_time?: string
          event_type?: string | null
          faculty_id?: string
          id?: string
          notes?: string | null
          room_id?: string | null
          room_number?: string | null
          specific_date?: string | null
          start_date?: string | null
          start_time?: string
          subject_id?: string
          tuition_id?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "timetable_division_id_fkey"
            columns: ["division_id"]
            isOneToOne: false
            referencedRelation: "divisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timetable_faculty_id_fkey"
            columns: ["faculty_id"]
            isOneToOne: false
            referencedRelation: "faculty"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timetable_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timetable_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timetable_tuition_id_fkey"
            columns: ["tuition_id"]
            isOneToOne: false
            referencedRelation: "tuitions"
            referencedColumns: ["id"]
          },
        ]
      }
      tuition_backups: {
        Row: {
          backup_data: NonNullable<Json>
          created_at: string
          created_by: string | null
          file_size: number | null
          id: string
          status: string
          tuition_id: string
        }
        ComputedFields: never
        Insert: {
          backup_data: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          file_size?: number | null
          id?: string
          status?: string
          tuition_id: string
        }
        Update: {
          backup_data?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          file_size?: number | null
          id?: string
          status?: string
          tuition_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tuition_backups_tuition_id_fkey"
            columns: ["tuition_id"]
            isOneToOne: false
            referencedRelation: "tuitions"
            referencedColumns: ["id"]
          },
        ]
      }
      tuition_whatsapp_settings: {
        Row: {
          created_at: string
          display_number: string | null
          is_enabled: boolean
          sender_secret_name: string | null
          tuition_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_number?: string | null
          is_enabled?: boolean
          sender_secret_name?: string | null
          tuition_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_number?: string | null
          is_enabled?: boolean
          sender_secret_name?: string | null
          tuition_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tuition_whatsapp_settings_tuition_id_fkey"
            columns: ["tuition_id"]
            isOneToOne: true
            referencedRelation: "tuitions"
            referencedColumns: ["id"]
          },
        ]
      }
      tuitions: {
        Row: {
          address: string | null
          created_at: string
          email: string | null
          features: Json | null
          id: string
          is_active: boolean
          logo_url: string | null
          name: string
          phone: string | null
          portal_email: string | null
          salary_payout_mode: string
          slug: string | null
          subscription_end_date: string | null
          subscription_start_date: string | null
          subscription_status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          email?: string | null
          features?: Json | null
          id?: string
          is_active?: boolean
          logo_url?: string | null
          name: string
          phone?: string | null
          portal_email?: string | null
          salary_payout_mode?: string
          slug?: string | null
          subscription_end_date?: string | null
          subscription_start_date?: string | null
          subscription_status?: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          created_at?: string
          email?: string | null
          features?: Json | null
          id?: string
          is_active?: boolean
          logo_url?: string | null
          name?: string
          phone?: string | null
          portal_email?: string | null
          salary_payout_mode?: string
          slug?: string | null
          subscription_end_date?: string | null
          subscription_start_date?: string | null
          subscription_status?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          tuition_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          tuition_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          tuition_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_tuition_id_fkey"
            columns: ["tuition_id"]
            isOneToOne: false
            referencedRelation: "tuitions"
            referencedColumns: ["id"]
          },
        ]
      }
      weekly_tests: {
        Row: {
          class: string | null
          created_at: string
          division_id: string | null
          id: string
          max_marks: number
          name: string
          subject: string
          test_date: string
          tuition_id: string
        }
        ComputedFields: never
        Insert: {
          class?: string | null
          created_at?: string
          division_id?: string | null
          id?: string
          max_marks: number
          name: string
          subject: string
          test_date: string
          tuition_id: string
        }
        Update: {
          class?: string | null
          created_at?: string
          division_id?: string | null
          id?: string
          max_marks?: number
          name?: string
          subject?: string
          test_date?: string
          tuition_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "weekly_tests_tuition_id_fkey"
            columns: ["tuition_id"]
            isOneToOne: false
            referencedRelation: "tuitions"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_logs: {
        Row: {
          created_at: string
          delivered_at: string | null
          delivery_status: string
          error_code: string | null
          error_message: string | null
          failed_at: string | null
          id: string
          message_id: string | null
          read_at: string | null
          recipient: string
          sent_by: string | null
          status: string
          status_updated_at: string | null
          student_id: string | null
          template_name: string
          tuition_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delivered_at?: string | null
          delivery_status?: string
          error_code?: string | null
          error_message?: string | null
          failed_at?: string | null
          id?: string
          message_id?: string | null
          read_at?: string | null
          recipient: string
          sent_by?: string | null
          status?: string
          status_updated_at?: string | null
          student_id?: string | null
          template_name: string
          tuition_id: string
        }
        Update: {
          created_at?: string
          delivered_at?: string | null
          delivery_status?: string
          error_code?: string | null
          error_message?: string | null
          failed_at?: string | null
          id?: string
          message_id?: string | null
          read_at?: string | null
          recipient?: string
          sent_by?: string | null
          status?: string
          status_updated_at?: string | null
          student_id?: string | null
          template_name?: string
          tuition_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_logs_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_logs_tuition_id_fkey"
            columns: ["tuition_id"]
            isOneToOne: false
            referencedRelation: "tuitions"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_scheduled_dispatches: {
        Row: {
          claimed_at: string | null
          created_at: string
          created_by: string | null
          dispatched_at: string | null
          error_message: string | null
          failed_count: number
          id: string
          messages: NonNullable<Json>
          progress_offset: number
          recipient_count: number
          scheduled_date: string
          sent_count: number
          status: string
          template: string
          title: string
          tuition_id: string
        }
        ComputedFields: never
        Insert: {
          claimed_at?: string | null
          created_at?: string
          created_by?: string | null
          dispatched_at?: string | null
          error_message?: string | null
          failed_count?: number
          id?: string
          messages?: NonNullable<Json>
          progress_offset?: number
          recipient_count?: number
          scheduled_date: string
          sent_count?: number
          status?: string
          template: string
          title?: string
          tuition_id: string
        }
        Update: {
          claimed_at?: string | null
          created_at?: string
          created_by?: string | null
          dispatched_at?: string | null
          error_message?: string | null
          failed_count?: number
          id?: string
          messages?: NonNullable<Json>
          progress_offset?: number
          recipient_count?: number
          scheduled_date?: string
          sent_count?: number
          status?: string
          template?: string
          title?: string
          tuition_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_scheduled_dispatches_tuition_id_fkey"
            columns: ["tuition_id"]
            isOneToOne: false
            referencedRelation: "tuitions"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      _monthly_report_days: {
        Args: { _from: string; _to: string; _tuition_id: string }
        Returns: {
          class: string
          date: string
          name: string
          status: string
          student_id: string
        }[]
      }
      _monthly_report_scores: {
        Args: { _from: string; _to: string; _tuition_id: string }
        Returns: {
          class: string
          is_absent: boolean
          max_marks: number
          score: number
          student_id: string
          student_name: string
          subject: string
          test_date: string
          test_key: string
          test_name: string
        }[]
      }
      _monthly_report_window: {
        Args: { _month: string; _tuition_id: string }
        Returns: {
          d: string
          e: string
          p: string
          pe: string
        }[]
      }
      bulk_mark_attendance: {
        Args: { _records: Json }
        Returns: {
          created_at: string
          date: string
          faculty_id: string | null
          id: string
          notes: string | null
          status: string
          student_id: string | null
          subject_id: string | null
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "student_attendance"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      bulk_record_fee_payments: { Args: { _records: Json }; Returns: Json }
      edit_fee_payment: {
        Args: {
          p_amount: number
          p_notes?: string
          p_payment_date?: string
          p_payment_id: string
          p_payment_method: string
          p_reference?: string
        }
        Returns: Json
      }
      get_class_outstanding_report: {
        Args: {
          _class: string
          _division_id: string
          _from: string
          _to: string
          _tuition_id: string
        }
        Returns: {
          class: string
          division_id: string
          last_payment_date: string
          late_fee: number
          missed_count: number
          missed_months: string[]
          name: string
          outstanding: number
          paid_total: number
          phone: string
          roll_no: number
          student_id: string
        }[]
      }
      get_monthly_report_activity: {
        Args: { _month: string; _tuition_id: string }
        Returns: Json
      }
      get_monthly_report_attendance: {
        Args: { _month: string; _tuition_id: string }
        Returns: Json
      }
      get_monthly_report_attendance_sheet: {
        Args: { _month: string; _offset?: number; _tuition_id: string }
        Returns: Json
      }
      get_monthly_report_communication: {
        Args: { _month: string; _tuition_id: string }
        Returns: Json
      }
      get_monthly_report_delivery: {
        Args: { _month: string; _tuition_id: string }
        Returns: Json
      }
      get_monthly_report_faculty: {
        Args: { _month: string; _tuition_id: string }
        Returns: Json
      }
      get_monthly_report_fees: {
        Args: { _month: string; _tuition_id: string }
        Returns: Json
      }
      get_monthly_report_summary: {
        Args: { _month: string; _tuition_id: string }
        Returns: Json
      }
      get_monthly_report_tests: {
        Args: { _month: string; _tuition_id: string }
        Returns: Json
      }
      get_platform_usage: { Args: { _month: string }; Returns: Json }
      get_tuition_dashboard_stats: {
        Args: {
          _month_end?: string
          _month_start?: string
          _today?: string
          _tuition_id: string
        }
        Returns: Json
      }
      get_user_email: { Args: Record<PropertyKey, never>; Returns: string }
      get_user_tuition_id: { Args: { _user_id: string }; Returns: string }
      get_whatsapp_stats: {
        Args: { _from: string; _to: string; _tuition_id: string }
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      mark_overdue_fees: { Args: Record<PropertyKey, never>; Returns: number }
      record_fee_payment:
        | {
            Args: {
              p_amount: number
              p_fee_id: string
              p_notes?: string
              p_payment_method: string
              p_reference?: string
            }
            Returns: Json
          }
        | {
            Args: {
              p_amount: number
              p_fee_id: string
              p_notes?: string
              p_payment_date?: string
              p_payment_method: string
              p_reference?: string
            }
            Returns: Json
          }
      set_fee_status_manual: {
        Args: { p_fee_id: string; p_status: string }
        Returns: Json
      }
      setup_tuition_admin: {
        Args: { _full_name: string; _tuition_id: string; _user_id: string }
        Returns: undefined
      }
      void_fee_payment: { Args: { p_payment_id: string }; Returns: Json }
      void_fee_payments: { Args: { p_fee_id: string }; Returns: Json }
    }
    Enums: {
      app_role: "super_admin" | "tuition_admin" | "student" | "parent"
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
      app_role: ["super_admin", "tuition_admin", "student", "parent"],
    },
  },
} as const
