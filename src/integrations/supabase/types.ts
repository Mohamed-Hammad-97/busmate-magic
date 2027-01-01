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
      attendance: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          present: boolean
          registration_id: string
          trip_log_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          present?: boolean
          registration_id: string
          trip_log_id: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          present?: boolean
          registration_id?: string
          trip_log_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_trip_log_id_fkey"
            columns: ["trip_log_id"]
            isOneToOne: false
            referencedRelation: "trip_logs"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_conversations: {
        Row: {
          assigned_to: string | null
          created_at: string
          id: string
          last_message_at: string | null
          parent_id: string
          status: string
          subject: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          created_at?: string
          id?: string
          last_message_at?: string | null
          parent_id: string
          status?: string
          subject?: string | null
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          created_at?: string
          id?: string
          last_message_at?: string | null
          parent_id?: string
          status?: string
          subject?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_conversations_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_conversations_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "parent_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_messages: {
        Row: {
          conversation_id: string
          created_at: string
          id: string
          is_read: boolean
          message: string
          sender_id: string
          sender_type: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          sender_id: string
          sender_type: string
        }
        Update: {
          conversation_id?: string
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          sender_id?: string
          sender_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "chat_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      cities: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      companies: {
        Row: {
          city: string
          contact_person_name: string
          contact_person_phone: string
          created_at: string
          employee_pickup_mode: string
          id: string
          is_active: boolean
          latitude: number | null
          location_address: string | null
          logo_url: string | null
          longitude: number | null
          name: string
          notes: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          city: string
          contact_person_name: string
          contact_person_phone: string
          created_at?: string
          employee_pickup_mode?: string
          id?: string
          is_active?: boolean
          latitude?: number | null
          location_address?: string | null
          logo_url?: string | null
          longitude?: number | null
          name: string
          notes?: string | null
          updated_at?: string
        }
        Update: {
          city?: string
          contact_person_name?: string
          contact_person_phone?: string
          created_at?: string
          employee_pickup_mode?: string
          id?: string
          is_active?: boolean
          latitude?: number | null
          location_address?: string | null
          logo_url?: string | null
          longitude?: number | null
          name?: string
          notes?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      company_accounts: {
        Row: {
          company_id: string
          created_at: string
          email: string
          full_name: string
          id: string
          is_active: boolean
          password_hash: string
          password_reset_requested_at: string | null
          permissions: NonNullable<Json>
          phone: string | null
          role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          email: string
          full_name: string
          id?: string
          is_active?: boolean
          password_hash: string
          password_reset_requested_at?: string | null
          permissions?: NonNullable<Json>
          phone?: string | null
          role?: string
          updated_at?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          is_active?: boolean
          password_hash?: string
          password_reset_requested_at?: string | null
          permissions?: NonNullable<Json>
          phone?: string | null
          role?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_accounts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      company_employees: {
        Row: {
          company_id: string
          company_line_id: string | null
          created_at: string
          department: string | null
          full_name: string
          id: string
          is_active: boolean
          national_id: string | null
          notes: string | null
          phone: string
          pickup_address: string | null
          pickup_latitude: number | null
          pickup_longitude: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          company_line_id?: string | null
          created_at?: string
          department?: string | null
          full_name: string
          id?: string
          is_active?: boolean
          national_id?: string | null
          notes?: string | null
          phone: string
          pickup_address?: string | null
          pickup_latitude?: number | null
          pickup_longitude?: number | null
          updated_at?: string
        }
        Update: {
          company_id?: string
          company_line_id?: string | null
          created_at?: string
          department?: string | null
          full_name?: string
          id?: string
          is_active?: boolean
          national_id?: string | null
          notes?: string | null
          phone?: string
          pickup_address?: string | null
          pickup_latitude?: number | null
          pickup_longitude?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_employees_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_employees_company_line_id_fkey"
            columns: ["company_line_id"]
            isOneToOne: false
            referencedRelation: "company_lines"
            referencedColumns: ["id"]
          },
        ]
      }
      company_invoices: {
        Row: {
          company_approval_status: string
          company_approved_at: string | null
          company_approved_by: string | null
          company_comment: string | null
          company_id: string
          created_at: string
          created_by: string | null
          id: string
          invoice_number: string
          issued_date: string | null
          line_items: NonNullable<Json>
          notes: string | null
          paid_date: string | null
          period_end: string
          period_start: string
          status: string
          total_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_approval_status?: string
          company_approved_at?: string | null
          company_approved_by?: string | null
          company_comment?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          invoice_number: string
          issued_date?: string | null
          line_items?: NonNullable<Json>
          notes?: string | null
          paid_date?: string | null
          period_end: string
          period_start: string
          status?: string
          total_amount?: number
          updated_at?: string
        }
        Update: {
          company_approval_status?: string
          company_approved_at?: string | null
          company_approved_by?: string | null
          company_comment?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          invoice_number?: string
          issued_date?: string | null
          line_items?: NonNullable<Json>
          notes?: string | null
          paid_date?: string | null
          period_end?: string
          period_start?: string
          status?: string
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_invoices_company_approved_by_fkey"
            columns: ["company_approved_by"]
            isOneToOne: false
            referencedRelation: "company_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_invoices_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      company_lines: {
        Row: {
          company_id: string
          created_at: string
          driver_id: string | null
          driver_rate_per_shift: number
          id: string
          is_active: boolean
          name: string
          notes: string | null
          number_of_shifts: number
          price_per_shift: number
          route_details: string | null
          shift_times: NonNullable<Json>
          supervisor_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          driver_id?: string | null
          driver_rate_per_shift?: number
          id?: string
          is_active?: boolean
          name: string
          notes?: string | null
          number_of_shifts?: number
          price_per_shift?: number
          route_details?: string | null
          shift_times?: NonNullable<Json>
          supervisor_id?: string | null
          updated_at?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          driver_id?: string | null
          driver_rate_per_shift?: number
          id?: string
          is_active?: boolean
          name?: string
          notes?: string | null
          number_of_shifts?: number
          price_per_shift?: number
          route_details?: string | null
          shift_times?: NonNullable<Json>
          supervisor_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_lines_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_lines_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_lines_supervisor_id_fkey"
            columns: ["supervisor_id"]
            isOneToOne: false
            referencedRelation: "supervisors"
            referencedColumns: ["id"]
          },
        ]
      }
      company_notifications: {
        Row: {
          company_id: string
          created_at: string
          id: string
          is_read: boolean
          message: string
          metadata: Json | null
          notification_type: string
          title: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          metadata?: Json | null
          notification_type: string
          title: string
        }
        Update: {
          company_id?: string
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          metadata?: Json | null
          notification_type?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_notifications_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      company_portal_messages: {
        Row: {
          channel_ref_id: string | null
          channel_type: string
          company_id: string
          created_at: string
          id: string
          is_read: boolean
          message: string
          sender_id: string
          sender_name: string
          sender_type: string
        }
        ComputedFields: never
        Insert: {
          channel_ref_id?: string | null
          channel_type: string
          company_id: string
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          sender_id: string
          sender_name: string
          sender_type: string
        }
        Update: {
          channel_ref_id?: string | null
          channel_type?: string
          company_id?: string
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          sender_id?: string
          sender_name?: string
          sender_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_portal_messages_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_submissions: {
        Row: {
          created_at: string
          email: string
          handled_by: string | null
          id: string
          message: string
          name: string
          notes: string | null
          status: string
          subject: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          handled_by?: string | null
          id?: string
          message: string
          name: string
          notes?: string | null
          status?: string
          subject?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          handled_by?: string | null
          id?: string
          message?: string
          name?: string
          notes?: string | null
          status?: string
          subject?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_submissions_handled_by_fkey"
            columns: ["handled_by"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_acceptances: {
        Row: {
          accepted_at: string
          contract_version: string
          created_at: string
          id: string
          parent_id: string
          registration_id: string
          signature_name: string
          snapshot: NonNullable<Json>
          subscription_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          contract_version?: string
          created_at?: string
          id?: string
          parent_id: string
          registration_id: string
          signature_name: string
          snapshot?: NonNullable<Json>
          subscription_id?: string | null
          updated_at?: string
        }
        Update: {
          accepted_at?: string
          contract_version?: string
          created_at?: string
          id?: string
          parent_id?: string
          registration_id?: string
          signature_name?: string
          snapshot?: NonNullable<Json>
          subscription_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contract_acceptances_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "parent_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contract_acceptances_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contract_acceptances_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_participants: {
        Row: {
          can_send: boolean | null
          conversation_id: string
          created_at: string
          id: string
          last_read_at: string | null
          participant_ref_id: string | null
          participant_type: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          can_send?: boolean | null
          conversation_id: string
          created_at?: string
          id?: string
          last_read_at?: string | null
          participant_ref_id?: string | null
          participant_type: string
          user_id?: string | null
        }
        Update: {
          can_send?: boolean | null
          conversation_id?: string
          created_at?: string
          id?: string
          last_read_at?: string | null
          participant_ref_id?: string | null
          participant_type?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversation_participants_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "unified_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      corporate_driver_attendance: {
        Row: {
          attendance_date: string
          company_line_id: string
          created_at: string
          driver_id: string | null
          extra_fee_amount: number
          extra_fee_reason: string | null
          id: string
          is_present: boolean
          notes: string | null
          shift_number: number
          shift_rate: number
          supervisor_id: string | null
        }
        ComputedFields: never
        Insert: {
          attendance_date: string
          company_line_id: string
          created_at?: string
          driver_id?: string | null
          extra_fee_amount?: number
          extra_fee_reason?: string | null
          id?: string
          is_present?: boolean
          notes?: string | null
          shift_number?: number
          shift_rate?: number
          supervisor_id?: string | null
        }
        Update: {
          attendance_date?: string
          company_line_id?: string
          created_at?: string
          driver_id?: string | null
          extra_fee_amount?: number
          extra_fee_reason?: string | null
          id?: string
          is_present?: boolean
          notes?: string | null
          shift_number?: number
          shift_rate?: number
          supervisor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "corporate_driver_attendance_company_line_id_fkey"
            columns: ["company_line_id"]
            isOneToOne: false
            referencedRelation: "company_lines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "corporate_driver_attendance_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "corporate_driver_attendance_supervisor_id_fkey"
            columns: ["supervisor_id"]
            isOneToOne: false
            referencedRelation: "supervisors"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_feedback: {
        Row: {
          created_at: string
          employee_id: string | null
          id: string
          is_from_parent: boolean
          message: string
          registration_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          employee_id?: string | null
          id?: string
          is_from_parent?: boolean
          message: string
          registration_id: string
        }
        Update: {
          created_at?: string
          employee_id?: string | null
          id?: string
          is_from_parent?: boolean
          message?: string
          registration_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_feedback_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_feedback_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_line_bookings: {
        Row: {
          boarded_at: string | null
          boarding_code: string
          cancelled_at: string | null
          cancelled_by: string | null
          created_at: string
          discount_amount: number
          dropoff_station_id: string | null
          dropped_at: string | null
          final_price: number
          id: string
          marked_paid_at: string | null
          marked_paid_by: string | null
          original_price: number
          parent_id: string | null
          passenger_name: string
          passenger_phone: string
          payment_method: Database["public"]["Enums"]["daily_line_payment_method"]
          payment_proof_url: string | null
          payment_status: Database["public"]["Enums"]["daily_line_payment_status"]
          pickup_station_id: string | null
          promocode_id: string | null
          stop_requested_at: string | null
          trip_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          boarded_at?: string | null
          boarding_code: string
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string
          discount_amount?: number
          dropoff_station_id?: string | null
          dropped_at?: string | null
          final_price?: number
          id?: string
          marked_paid_at?: string | null
          marked_paid_by?: string | null
          original_price?: number
          parent_id?: string | null
          passenger_name: string
          passenger_phone: string
          payment_method: Database["public"]["Enums"]["daily_line_payment_method"]
          payment_proof_url?: string | null
          payment_status?: Database["public"]["Enums"]["daily_line_payment_status"]
          pickup_station_id?: string | null
          promocode_id?: string | null
          stop_requested_at?: string | null
          trip_id: string
          updated_at?: string
        }
        Update: {
          boarded_at?: string | null
          boarding_code?: string
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string
          discount_amount?: number
          dropoff_station_id?: string | null
          dropped_at?: string | null
          final_price?: number
          id?: string
          marked_paid_at?: string | null
          marked_paid_by?: string | null
          original_price?: number
          parent_id?: string | null
          passenger_name?: string
          passenger_phone?: string
          payment_method?: Database["public"]["Enums"]["daily_line_payment_method"]
          payment_proof_url?: string | null
          payment_status?: Database["public"]["Enums"]["daily_line_payment_status"]
          pickup_station_id?: string | null
          promocode_id?: string | null
          stop_requested_at?: string | null
          trip_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_line_bookings_dropoff_station_id_fkey"
            columns: ["dropoff_station_id"]
            isOneToOne: false
            referencedRelation: "daily_line_stations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "daily_line_bookings_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "parent_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "daily_line_bookings_pickup_station_id_fkey"
            columns: ["pickup_station_id"]
            isOneToOne: false
            referencedRelation: "daily_line_stations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "daily_line_bookings_promocode_id_fkey"
            columns: ["promocode_id"]
            isOneToOne: false
            referencedRelation: "daily_line_promocodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "daily_line_bookings_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "daily_line_trips"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_line_promocodes: {
        Row: {
          code: string
          created_at: string
          expires_at: string | null
          id: string
          is_active: boolean
          max_uses: number | null
          promo_type: Database["public"]["Enums"]["daily_line_promo_type"]
          updated_at: string
          used_count: number
          value: number
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          promo_type?: Database["public"]["Enums"]["daily_line_promo_type"]
          updated_at?: string
          used_count?: number
          value?: number
        }
        Update: {
          code?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          promo_type?: Database["public"]["Enums"]["daily_line_promo_type"]
          updated_at?: string
          used_count?: number
          value?: number
        }
        Relationships: []
      }
      daily_line_settings: {
        Row: {
          created_at: string
          id: string
          key: string
          updated_at: string
          value: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          key: string
          updated_at?: string
          value?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          updated_at?: string
          value?: string | null
        }
        Relationships: []
      }
      daily_line_stations: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          latitude: number | null
          line_id: string
          longitude: number | null
          minutes_from_start: number | null
          name: string
          station_order: number
          station_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          latitude?: number | null
          line_id: string
          longitude?: number | null
          minutes_from_start?: number | null
          name: string
          station_order?: number
          station_type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          latitude?: number | null
          line_id?: string
          longitude?: number | null
          minutes_from_start?: number | null
          name?: string
          station_order?: number
          station_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_line_stations_line_id_fkey"
            columns: ["line_id"]
            isOneToOne: false
            referencedRelation: "daily_lines"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_line_trips: {
        Row: {
          available_seats: number
          cancel_cutoff_hours: number
          cash_price: number
          completed_at: string | null
          created_at: string
          created_by: string | null
          current_latitude: number | null
          current_longitude: number | null
          departure_time: string
          driver_id: string | null
          id: string
          instapay_price: number
          last_location_update: string | null
          line_id: string
          notes: string | null
          reopened_at: string | null
          reopened_by: string | null
          started_at: string | null
          status: Database["public"]["Enums"]["daily_line_trip_status"]
          total_seats: number
          trip_date: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          available_seats?: number
          cancel_cutoff_hours?: number
          cash_price?: number
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          current_latitude?: number | null
          current_longitude?: number | null
          departure_time: string
          driver_id?: string | null
          id?: string
          instapay_price?: number
          last_location_update?: string | null
          line_id: string
          notes?: string | null
          reopened_at?: string | null
          reopened_by?: string | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["daily_line_trip_status"]
          total_seats?: number
          trip_date: string
          updated_at?: string
        }
        Update: {
          available_seats?: number
          cancel_cutoff_hours?: number
          cash_price?: number
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          current_latitude?: number | null
          current_longitude?: number | null
          departure_time?: string
          driver_id?: string | null
          id?: string
          instapay_price?: number
          last_location_update?: string | null
          line_id?: string
          notes?: string | null
          reopened_at?: string | null
          reopened_by?: string | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["daily_line_trip_status"]
          total_seats?: number
          trip_date?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_line_trips_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "daily_line_trips_line_id_fkey"
            columns: ["line_id"]
            isOneToOne: false
            referencedRelation: "daily_lines"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_lines: {
        Row: {
          city: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          route_mode: string
          route_waypoints: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          city: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          route_mode?: string
          route_waypoints?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          city?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          route_mode?: string
          route_waypoints?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      driver_accounts: {
        Row: {
          created_at: string
          driver_id: string | null
          id: string
          is_active: boolean
          phone: string
          supervisor_id: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          driver_id?: string | null
          id?: string
          is_active?: boolean
          phone: string
          supervisor_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          driver_id?: string | null
          id?: string
          is_active?: boolean
          phone?: string
          supervisor_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "driver_accounts_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "driver_accounts_supervisor_id_fkey"
            columns: ["supervisor_id"]
            isOneToOne: false
            referencedRelation: "supervisors"
            referencedColumns: ["id"]
          },
        ]
      }
      drivers: {
        Row: {
          belongs_to: string
          categories: string[]
          city: string
          created_at: string
          documents_url: string | null
          full_name: string
          id: string
          is_active: boolean
          license_number: string
          phone: string
          updated_at: string
          vehicle_color: string | null
          vehicle_model: string | null
          vehicle_plate: string | null
        }
        ComputedFields: never
        Insert: {
          belongs_to?: string
          categories?: string[]
          city?: string
          created_at?: string
          documents_url?: string | null
          full_name: string
          id?: string
          is_active?: boolean
          license_number: string
          phone: string
          updated_at?: string
          vehicle_color?: string | null
          vehicle_model?: string | null
          vehicle_plate?: string | null
        }
        Update: {
          belongs_to?: string
          categories?: string[]
          city?: string
          created_at?: string
          documents_url?: string | null
          full_name?: string
          id?: string
          is_active?: boolean
          license_number?: string
          phone?: string
          updated_at?: string
          vehicle_color?: string | null
          vehicle_model?: string | null
          vehicle_plate?: string | null
        }
        Relationships: []
      }
      employee_notifications: {
        Row: {
          city: string
          created_at: string
          id: string
          is_read: boolean
          message: string
          notification_type: string
          read_by: string[]
          registration_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          city: string
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          notification_type?: string
          read_by?: string[]
          registration_id: string
          title: string
        }
        Update: {
          city?: string
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          notification_type?: string
          read_by?: string[]
          registration_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_notifications_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      employees: {
        Row: {
          cities: string[]
          city: string | null
          created_at: string
          departments: Database["public"]["Enums"]["department"][]
          email: string
          full_name: string
          id: string
          is_active: boolean
          phone: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cities?: string[]
          city?: string | null
          created_at?: string
          departments?: Database["public"]["Enums"]["department"][]
          email: string
          full_name: string
          id?: string
          is_active?: boolean
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          cities?: string[]
          city?: string | null
          created_at?: string
          departments?: Database["public"]["Enums"]["department"][]
          email?: string
          full_name?: string
          id?: string
          is_active?: boolean
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      exam_line_runs: {
        Row: {
          created_at: string
          departure_time: string
          id: string
          line_id: string
          notes: string | null
          run_date: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          departure_time: string
          id?: string
          line_id: string
          notes?: string | null
          run_date: string
        }
        Update: {
          created_at?: string
          departure_time?: string
          id?: string
          line_id?: string
          notes?: string | null
          run_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "exam_line_runs_line_id_fkey"
            columns: ["line_id"]
            isOneToOne: false
            referencedRelation: "exam_temporary_lines"
            referencedColumns: ["id"]
          },
        ]
      }
      exam_run_students: {
        Row: {
          created_at: string
          id: string
          registration_id: string
          run_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          registration_id: string
          run_id: string
        }
        Update: {
          created_at?: string
          id?: string
          registration_id?: string
          run_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exam_run_students_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exam_run_students_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "exam_line_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      exam_schedule_student_exceptions: {
        Row: {
          created_at: string
          id: string
          included: boolean
          registration_id: string
          schedule_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          included: boolean
          registration_id: string
          schedule_id: string
        }
        Update: {
          created_at?: string
          id?: string
          included?: boolean
          registration_id?: string
          schedule_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exam_schedule_student_exceptions_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exam_schedule_student_exceptions_schedule_id_fkey"
            columns: ["schedule_id"]
            isOneToOne: false
            referencedRelation: "exam_schedules"
            referencedColumns: ["id"]
          },
        ]
      }
      exam_schedules: {
        Row: {
          created_at: string
          created_by: string | null
          exam_date: string
          exam_name: string
          exam_time: string
          grade: string
          id: string
          notes: string | null
          school_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          exam_date: string
          exam_name: string
          exam_time: string
          grade: string
          id?: string
          notes?: string | null
          school_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          exam_date?: string
          exam_name?: string
          exam_time?: string
          grade?: string
          id?: string
          notes?: string | null
          school_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exam_schedules_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      exam_temporary_lines: {
        Row: {
          created_at: string
          created_by: string | null
          driver_id: string | null
          duration_days: number
          id: string
          is_active: boolean
          name: string
          notes: string | null
          start_date: string
          supervisor_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          driver_id?: string | null
          duration_days?: number
          id?: string
          is_active?: boolean
          name: string
          notes?: string | null
          start_date: string
          supervisor_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          driver_id?: string | null
          duration_days?: number
          id?: string
          is_active?: boolean
          name?: string
          notes?: string | null
          start_date?: string
          supervisor_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exam_temporary_lines_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exam_temporary_lines_supervisor_id_fkey"
            columns: ["supervisor_id"]
            isOneToOne: false
            referencedRelation: "supervisors"
            referencedColumns: ["id"]
          },
        ]
      }
      homepage_gallery: {
        Row: {
          alt_text: string | null
          created_at: string
          display_order: number
          id: string
          image_url: string
          is_active: boolean
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alt_text?: string | null
          created_at?: string
          display_order?: number
          id?: string
          image_url: string
          is_active?: boolean
          title?: string | null
          updated_at?: string
        }
        Update: {
          alt_text?: string | null
          created_at?: string
          display_order?: number
          id?: string
          image_url?: string
          is_active?: boolean
          title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      homepage_partners: {
        Row: {
          created_at: string
          display_order: number
          id: string
          is_active: boolean
          logo_url: string | null
          name: string
          updated_at: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_order?: number
          id?: string
          is_active?: boolean
          logo_url?: string | null
          name: string
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          created_at?: string
          display_order?: number
          id?: string
          is_active?: boolean
          logo_url?: string | null
          name?: string
          updated_at?: string
          website_url?: string | null
        }
        Relationships: []
      }
      homepage_settings: {
        Row: {
          created_at: string
          id: string
          key: string
          updated_at: string
          value: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          key: string
          updated_at?: string
          value?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          updated_at?: string
          value?: string | null
        }
        Relationships: []
      }
      incident_reports: {
        Row: {
          created_at: string
          description: string
          id: string
          reported_by: string | null
          resolved: boolean
          route_id: string | null
          severity: string
          trip_log_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          id?: string
          reported_by?: string | null
          resolved?: boolean
          route_id?: string | null
          severity?: string
          trip_log_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          reported_by?: string | null
          resolved?: boolean
          route_id?: string | null
          severity?: string
          trip_log_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "incident_reports_route_id_fkey"
            columns: ["route_id"]
            isOneToOne: false
            referencedRelation: "routes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "incident_reports_trip_log_id_fkey"
            columns: ["trip_log_id"]
            isOneToOne: false
            referencedRelation: "trip_logs"
            referencedColumns: ["id"]
          },
        ]
      }
      live_trips: {
        Row: {
          completed_at: string | null
          created_at: string
          current_latitude: number | null
          current_longitude: number | null
          driver_id: string | null
          id: string
          last_location_update: string | null
          route_id: string
          started_at: string | null
          started_by: string | null
          status: Database["public"]["Enums"]["trip_status"]
          supervisor_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          current_latitude?: number | null
          current_longitude?: number | null
          driver_id?: string | null
          id?: string
          last_location_update?: string | null
          route_id: string
          started_at?: string | null
          started_by?: string | null
          status?: Database["public"]["Enums"]["trip_status"]
          supervisor_id?: string | null
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          current_latitude?: number | null
          current_longitude?: number | null
          driver_id?: string | null
          id?: string
          last_location_update?: string | null
          route_id?: string
          started_at?: string | null
          started_by?: string | null
          status?: Database["public"]["Enums"]["trip_status"]
          supervisor_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_trips_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_trips_route_id_fkey"
            columns: ["route_id"]
            isOneToOne: false
            referencedRelation: "routes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_trips_supervisor_id_fkey"
            columns: ["supervisor_id"]
            isOneToOne: false
            referencedRelation: "supervisors"
            referencedColumns: ["id"]
          },
        ]
      }
      other_registrations: {
        Row: {
          car_type: Database["public"]["Enums"]["car_type"]
          city: string
          comments: string | null
          converted_registration_id: string | null
          created_at: string
          education_department: Database["public"]["Enums"]["education_department"]
          emergency_phone: string
          father_phone: string
          grade: string
          id: string
          job: string | null
          mother_phone: string | null
          national_id: string | null
          parent_name: string
          payment_phone: string | null
          pickup_address: string
          pickup_latitude: number
          pickup_longitude: number
          processed_at: string | null
          processed_by: string | null
          school_address: string | null
          school_latitude: number | null
          school_longitude: number | null
          school_name: string
          status: string
          student_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          car_type?: Database["public"]["Enums"]["car_type"]
          city: string
          comments?: string | null
          converted_registration_id?: string | null
          created_at?: string
          education_department?: Database["public"]["Enums"]["education_department"]
          emergency_phone: string
          father_phone: string
          grade: string
          id?: string
          job?: string | null
          mother_phone?: string | null
          national_id?: string | null
          parent_name: string
          payment_phone?: string | null
          pickup_address: string
          pickup_latitude: number
          pickup_longitude: number
          processed_at?: string | null
          processed_by?: string | null
          school_address?: string | null
          school_latitude?: number | null
          school_longitude?: number | null
          school_name: string
          status?: string
          student_name: string
          updated_at?: string
        }
        Update: {
          car_type?: Database["public"]["Enums"]["car_type"]
          city?: string
          comments?: string | null
          converted_registration_id?: string | null
          created_at?: string
          education_department?: Database["public"]["Enums"]["education_department"]
          emergency_phone?: string
          father_phone?: string
          grade?: string
          id?: string
          job?: string | null
          mother_phone?: string | null
          national_id?: string | null
          parent_name?: string
          payment_phone?: string | null
          pickup_address?: string
          pickup_latitude?: number
          pickup_longitude?: number
          processed_at?: string | null
          processed_by?: string | null
          school_address?: string | null
          school_latitude?: number | null
          school_longitude?: number | null
          school_name?: string
          status?: string
          student_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "other_registrations_converted_registration_id_fkey"
            columns: ["converted_registration_id"]
            isOneToOne: false
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      otp_codes: {
        Row: {
          attempts: number
          code: string
          created_at: string
          expires_at: string
          id: string
          phone: string
          verified: boolean | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code: string
          created_at?: string
          expires_at: string
          id?: string
          phone: string
          verified?: boolean | null
        }
        Update: {
          attempts?: number
          code?: string
          created_at?: string
          expires_at?: string
          id?: string
          phone?: string
          verified?: boolean | null
        }
        Relationships: []
      }
      parent_accounts: {
        Row: {
          city: string
          created_at: string
          emergency_phone: string
          family_id: string | null
          father_phone: string
          has_password: boolean
          id: string
          is_active: boolean
          job: string | null
          mother_phone: string | null
          national_id: string
          parent_name: string
          payment_phone: string | null
          pickup_address: string | null
          pickup_latitude: number
          pickup_longitude: number
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          city: string
          created_at?: string
          emergency_phone: string
          family_id?: string | null
          father_phone: string
          has_password?: boolean
          id?: string
          is_active?: boolean
          job?: string | null
          mother_phone?: string | null
          national_id: string
          parent_name: string
          payment_phone?: string | null
          pickup_address?: string | null
          pickup_latitude: number
          pickup_longitude: number
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          city?: string
          created_at?: string
          emergency_phone?: string
          family_id?: string | null
          father_phone?: string
          has_password?: boolean
          id?: string
          is_active?: boolean
          job?: string | null
          mother_phone?: string | null
          national_id?: string
          parent_name?: string
          payment_phone?: string | null
          pickup_address?: string | null
          pickup_latitude?: number
          pickup_longitude?: number
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      parent_phone_credentials: {
        Row: {
          created_at: string
          family_id: string | null
          id: string
          parent_account_id: string | null
          password_hash: string
          phone_normalized: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          family_id?: string | null
          id?: string
          parent_account_id?: string | null
          password_hash: string
          phone_normalized: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          family_id?: string | null
          id?: string
          parent_account_id?: string | null
          password_hash?: string
          phone_normalized?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "parent_phone_credentials_parent_account_id_fkey"
            columns: ["parent_account_id"]
            isOneToOne: false
            referencedRelation: "parent_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_extra_fees: {
        Row: {
          amount: number
          created_at: string
          created_by: string
          fee_type: string
          id: string
          payment_id: string
          reason: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by: string
          fee_type?: string
          id?: string
          payment_id: string
          reason?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string
          fee_type?: string
          id?: string
          payment_id?: string
          reason?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_extra_fees_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          due_date: string
          fawry_cleared: boolean
          fawry_cleared_at: string | null
          fawry_cleared_by: string | null
          fawry_code_expires_at: string | null
          fawry_note: string | null
          fawry_note_resolved_at: string | null
          fawry_note_resolved_by: string | null
          fawry_note_updated_at: string | null
          fawry_note_updated_by: string | null
          fawry_reference_code: string | null
          id: string
          installment_number: number
          notes: string | null
          paid_by: string | null
          paid_by_name: string | null
          paid_date: string | null
          payment_note: string | null
          payment_note_resolved_at: string | null
          payment_note_resolved_by: string | null
          payment_note_updated_at: string | null
          payment_note_updated_by: string | null
          receipt_url: string | null
          status: Database["public"]["Enums"]["payment_status"]
          subscription_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          due_date: string
          fawry_cleared?: boolean
          fawry_cleared_at?: string | null
          fawry_cleared_by?: string | null
          fawry_code_expires_at?: string | null
          fawry_note?: string | null
          fawry_note_resolved_at?: string | null
          fawry_note_resolved_by?: string | null
          fawry_note_updated_at?: string | null
          fawry_note_updated_by?: string | null
          fawry_reference_code?: string | null
          id?: string
          installment_number: number
          notes?: string | null
          paid_by?: string | null
          paid_by_name?: string | null
          paid_date?: string | null
          payment_note?: string | null
          payment_note_resolved_at?: string | null
          payment_note_resolved_by?: string | null
          payment_note_updated_at?: string | null
          payment_note_updated_by?: string | null
          receipt_url?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          subscription_id: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          due_date?: string
          fawry_cleared?: boolean
          fawry_cleared_at?: string | null
          fawry_cleared_by?: string | null
          fawry_code_expires_at?: string | null
          fawry_note?: string | null
          fawry_note_resolved_at?: string | null
          fawry_note_resolved_by?: string | null
          fawry_note_updated_at?: string | null
          fawry_note_updated_by?: string | null
          fawry_reference_code?: string | null
          id?: string
          installment_number?: number
          notes?: string | null
          paid_by?: string | null
          paid_by_name?: string | null
          paid_date?: string | null
          payment_note?: string | null
          payment_note_resolved_at?: string | null
          payment_note_resolved_by?: string | null
          payment_note_updated_at?: string | null
          payment_note_updated_by?: string | null
          receipt_url?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          subscription_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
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
          updated_at?: string
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      registrations: {
        Row: {
          car_type: Database["public"]["Enums"]["car_type"]
          comments: string | null
          created_at: string
          created_by: string | null
          education_department: Database["public"]["Enums"]["education_department"]
          grade: string
          id: string
          parent_id: string
          school_id: string
          status: Database["public"]["Enums"]["registration_status"]
          student_name: string
          student_photo_url: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          car_type: Database["public"]["Enums"]["car_type"]
          comments?: string | null
          created_at?: string
          created_by?: string | null
          education_department: Database["public"]["Enums"]["education_department"]
          grade: string
          id?: string
          parent_id: string
          school_id: string
          status?: Database["public"]["Enums"]["registration_status"]
          student_name?: string
          student_photo_url?: string | null
          updated_at?: string
        }
        Update: {
          car_type?: Database["public"]["Enums"]["car_type"]
          comments?: string | null
          created_at?: string
          created_by?: string | null
          education_department?: Database["public"]["Enums"]["education_department"]
          grade?: string
          id?: string
          parent_id?: string
          school_id?: string
          status?: Database["public"]["Enums"]["registration_status"]
          student_name?: string
          student_photo_url?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "registrations_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "parent_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registrations_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      route_assignments: {
        Row: {
          created_at: string
          id: string
          pickup_order: number | null
          registration_id: string
          route_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          pickup_order?: number | null
          registration_id: string
          route_id: string
        }
        Update: {
          created_at?: string
          id?: string
          pickup_order?: number | null
          registration_id?: string
          route_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "route_assignments_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "route_assignments_route_id_fkey"
            columns: ["route_id"]
            isOneToOne: false
            referencedRelation: "routes"
            referencedColumns: ["id"]
          },
        ]
      }
      routes: {
        Row: {
          car_type: Database["public"]["Enums"]["car_type"]
          created_at: string
          driver_id: string | null
          id: string
          is_active: boolean
          max_seats: number
          name: string
          route_data: Json | null
          route_duration_minutes: number | null
          route_number: number | null
          school_id: string
          supervisor_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          car_type: Database["public"]["Enums"]["car_type"]
          created_at?: string
          driver_id?: string | null
          id?: string
          is_active?: boolean
          max_seats: number
          name: string
          route_data?: Json | null
          route_duration_minutes?: number | null
          route_number?: number | null
          school_id: string
          supervisor_id?: string | null
          updated_at?: string
        }
        Update: {
          car_type?: Database["public"]["Enums"]["car_type"]
          created_at?: string
          driver_id?: string | null
          id?: string
          is_active?: boolean
          max_seats?: number
          name?: string
          route_data?: Json | null
          route_duration_minutes?: number | null
          route_number?: number | null
          school_id?: string
          supervisor_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "routes_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "routes_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "routes_supervisor_id_fkey"
            columns: ["supervisor_id"]
            isOneToOne: false
            referencedRelation: "supervisors"
            referencedColumns: ["id"]
          },
        ]
      }
      salary_payments: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          driver_id: string | null
          id: string
          notes: string | null
          payment_date: string | null
          period_end: string
          period_start: string
          reference_document_url: string | null
          supervisor_id: string | null
          transfer_reference: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          driver_id?: string | null
          id?: string
          notes?: string | null
          payment_date?: string | null
          period_end: string
          period_start: string
          reference_document_url?: string | null
          supervisor_id?: string | null
          transfer_reference?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          driver_id?: string | null
          id?: string
          notes?: string | null
          payment_date?: string | null
          period_end?: string
          period_start?: string
          reference_document_url?: string | null
          supervisor_id?: string | null
          transfer_reference?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "salary_payments_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "salary_payments_supervisor_id_fkey"
            columns: ["supervisor_id"]
            isOneToOne: false
            referencedRelation: "supervisors"
            referencedColumns: ["id"]
          },
        ]
      }
      school_attendance: {
        Row: {
          attendance_date: string
          created_at: string
          created_by: string | null
          driver_id: string | null
          extra_deduction_amount: number
          extra_deduction_reason: string | null
          id: string
          is_present: boolean
          route_id: string
          shift: string
          supervisor_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attendance_date: string
          created_at?: string
          created_by?: string | null
          driver_id?: string | null
          extra_deduction_amount?: number
          extra_deduction_reason?: string | null
          id?: string
          is_present?: boolean
          route_id: string
          shift: string
          supervisor_id?: string | null
          updated_at?: string
        }
        Update: {
          attendance_date?: string
          created_at?: string
          created_by?: string | null
          driver_id?: string | null
          extra_deduction_amount?: number
          extra_deduction_reason?: string | null
          id?: string
          is_present?: boolean
          route_id?: string
          shift?: string
          supervisor_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "school_attendance_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "school_attendance_route_id_fkey"
            columns: ["route_id"]
            isOneToOne: false
            referencedRelation: "routes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "school_attendance_supervisor_id_fkey"
            columns: ["supervisor_id"]
            isOneToOne: false
            referencedRelation: "supervisors"
            referencedColumns: ["id"]
          },
        ]
      }
      schools: {
        Row: {
          city: string | null
          created_at: string
          id: string
          is_active: boolean
          latitude: number
          longitude: number
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          latitude: number
          longitude: number
          name: string
          updated_at?: string
        }
        Update: {
          city?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          latitude?: number
          longitude?: number
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      sensitive_data_access_log: {
        Row: {
          accessed_at: string
          action: string
          id: string
          ip_address: string | null
          record_id: string
          table_name: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accessed_at?: string
          action?: string
          id?: string
          ip_address?: string | null
          record_id: string
          table_name: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          accessed_at?: string
          action?: string
          id?: string
          ip_address?: string | null
          record_id?: string
          table_name?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      staff_advances: {
        Row: {
          advance_date: string
          amount: number
          created_at: string
          created_by: string | null
          driver_id: string | null
          id: string
          notes: string | null
          supervisor_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          advance_date?: string
          amount?: number
          created_at?: string
          created_by?: string | null
          driver_id?: string | null
          id?: string
          notes?: string | null
          supervisor_id?: string | null
          updated_at?: string
        }
        Update: {
          advance_date?: string
          amount?: number
          created_at?: string
          created_by?: string | null
          driver_id?: string | null
          id?: string
          notes?: string | null
          supervisor_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_advances_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_advances_supervisor_id_fkey"
            columns: ["supervisor_id"]
            isOneToOne: false
            referencedRelation: "supervisors"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_coverage: {
        Row: {
          amount: number
          coverage_date: string
          covered_driver_id: string | null
          covered_supervisor_id: string | null
          covering_driver_id: string | null
          covering_supervisor_id: string | null
          created_at: string
          created_by: string | null
          id: string
          notes: string | null
          route_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          coverage_date?: string
          covered_driver_id?: string | null
          covered_supervisor_id?: string | null
          covering_driver_id?: string | null
          covering_supervisor_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          route_id?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          coverage_date?: string
          covered_driver_id?: string | null
          covered_supervisor_id?: string | null
          covering_driver_id?: string | null
          covering_supervisor_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          route_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_coverage_covered_driver_id_fkey"
            columns: ["covered_driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_coverage_covered_supervisor_id_fkey"
            columns: ["covered_supervisor_id"]
            isOneToOne: false
            referencedRelation: "supervisors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_coverage_covering_driver_id_fkey"
            columns: ["covering_driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_coverage_covering_supervisor_id_fkey"
            columns: ["covering_supervisor_id"]
            isOneToOne: false
            referencedRelation: "supervisors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_coverage_route_id_fkey"
            columns: ["route_id"]
            isOneToOne: false
            referencedRelation: "routes"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_monthly_salaries: {
        Row: {
          absence_deduction_override: number | null
          created_at: string
          created_by: string | null
          driver_id: string | null
          id: string
          month: string
          monthly_cost: number
          notes: string | null
          supervisor_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          absence_deduction_override?: number | null
          created_at?: string
          created_by?: string | null
          driver_id?: string | null
          id?: string
          month: string
          monthly_cost?: number
          notes?: string | null
          supervisor_id?: string | null
          updated_at?: string
        }
        Update: {
          absence_deduction_override?: number | null
          created_at?: string
          created_by?: string | null
          driver_id?: string | null
          id?: string
          month?: string
          monthly_cost?: number
          notes?: string | null
          supervisor_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_monthly_salaries_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_monthly_salaries_supervisor_id_fkey"
            columns: ["supervisor_id"]
            isOneToOne: false
            referencedRelation: "supervisors"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_profiles: {
        Row: {
          bank_account_name: string | null
          bank_account_number: string | null
          bank_iban: string | null
          bank_name: string | null
          contract_document_url: string | null
          created_at: string
          driver_id: string | null
          id: string
          id_document_url: string | null
          license_document_url: string | null
          other_documents_urls: Json | null
          supervisor_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_iban?: string | null
          bank_name?: string | null
          contract_document_url?: string | null
          created_at?: string
          driver_id?: string | null
          id?: string
          id_document_url?: string | null
          license_document_url?: string | null
          other_documents_urls?: Json | null
          supervisor_id?: string | null
          updated_at?: string
        }
        Update: {
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_iban?: string | null
          bank_name?: string | null
          contract_document_url?: string | null
          created_at?: string
          driver_id?: string | null
          id?: string
          id_document_url?: string | null
          license_document_url?: string | null
          other_documents_urls?: Json | null
          supervisor_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_profiles_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_profiles_supervisor_id_fkey"
            columns: ["supervisor_id"]
            isOneToOne: false
            referencedRelation: "supervisors"
            referencedColumns: ["id"]
          },
        ]
      }
      student_absences: {
        Row: {
          absence_date: string
          created_at: string
          id: string
          parent_id: string
          reason: string | null
          registration_id: string
        }
        ComputedFields: never
        Insert: {
          absence_date: string
          created_at?: string
          id?: string
          parent_id: string
          reason?: string | null
          registration_id: string
        }
        Update: {
          absence_date?: string
          created_at?: string
          id?: string
          parent_id?: string
          reason?: string | null
          registration_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_absences_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "parent_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_absences_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          created_at: string
          created_by: string
          finance_seen_at: string | null
          id: string
          number_of_installments: number
          registration_id: string
          subscription_type: Database["public"]["Enums"]["subscription_type"]
          updated_at: string
          value: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          finance_seen_at?: string | null
          id?: string
          number_of_installments?: number
          registration_id: string
          subscription_type: Database["public"]["Enums"]["subscription_type"]
          updated_at?: string
          value: number
        }
        Update: {
          created_at?: string
          created_by?: string
          finance_seen_at?: string | null
          id?: string
          number_of_installments?: number
          registration_id?: string
          subscription_type?: Database["public"]["Enums"]["subscription_type"]
          updated_at?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: true
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      supervisors: {
        Row: {
          belongs_to: string
          categories: string[]
          city: string
          created_at: string
          documents_url: string | null
          full_name: string
          id: string
          is_active: boolean
          phone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          belongs_to?: string
          categories?: string[]
          city?: string
          created_at?: string
          documents_url?: string | null
          full_name: string
          id?: string
          is_active?: boolean
          phone: string
          updated_at?: string
        }
        Update: {
          belongs_to?: string
          categories?: string[]
          city?: string
          created_at?: string
          documents_url?: string | null
          full_name?: string
          id?: string
          is_active?: boolean
          phone?: string
          updated_at?: string
        }
        Relationships: []
      }
      trip_logs: {
        Row: {
          arrival_time: string | null
          created_at: string
          created_by: string | null
          departure_time: string | null
          id: string
          notes: string | null
          route_id: string
          trip_date: string
        }
        ComputedFields: never
        Insert: {
          arrival_time?: string | null
          created_at?: string
          created_by?: string | null
          departure_time?: string | null
          id?: string
          notes?: string | null
          route_id: string
          trip_date: string
        }
        Update: {
          arrival_time?: string | null
          created_at?: string
          created_by?: string | null
          departure_time?: string | null
          id?: string
          notes?: string | null
          route_id?: string
          trip_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_logs_route_id_fkey"
            columns: ["route_id"]
            isOneToOne: false
            referencedRelation: "routes"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_notifications: {
        Row: {
          created_at: string
          id: string
          live_trip_id: string
          message: string
          notification_type: Database["public"]["Enums"]["trip_notification_type"]
          read_at: string | null
          registration_id: string | null
          sent_at: string
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          live_trip_id: string
          message: string
          notification_type: Database["public"]["Enums"]["trip_notification_type"]
          read_at?: string | null
          registration_id?: string | null
          sent_at?: string
          title: string
        }
        Update: {
          created_at?: string
          id?: string
          live_trip_id?: string
          message?: string
          notification_type?: Database["public"]["Enums"]["trip_notification_type"]
          read_at?: string | null
          registration_id?: string | null
          sent_at?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_notifications_live_trip_id_fkey"
            columns: ["live_trip_id"]
            isOneToOne: false
            referencedRelation: "live_trips"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trip_notifications_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_student_status: {
        Row: {
          arrived_at: string | null
          created_at: string
          dropped_off_at: string | null
          id: string
          live_trip_id: string
          picked_up_at: string | null
          pickup_order: number | null
          registration_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arrived_at?: string | null
          created_at?: string
          dropped_off_at?: string | null
          id?: string
          live_trip_id: string
          picked_up_at?: string | null
          pickup_order?: number | null
          registration_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          arrived_at?: string | null
          created_at?: string
          dropped_off_at?: string | null
          id?: string
          live_trip_id?: string
          picked_up_at?: string | null
          pickup_order?: number | null
          registration_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_student_status_live_trip_id_fkey"
            columns: ["live_trip_id"]
            isOneToOne: false
            referencedRelation: "live_trips"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trip_student_status_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      unified_conversations: {
        Row: {
          allow_customer_messages: boolean | null
          created_at: string
          created_by: string | null
          id: string
          last_message_at: string | null
          route_id: string | null
          subject: string | null
          type: Database["public"]["Enums"]["conversation_type"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          allow_customer_messages?: boolean | null
          created_at?: string
          created_by?: string | null
          id?: string
          last_message_at?: string | null
          route_id?: string | null
          subject?: string | null
          type: Database["public"]["Enums"]["conversation_type"]
          updated_at?: string
        }
        Update: {
          allow_customer_messages?: boolean | null
          created_at?: string
          created_by?: string | null
          id?: string
          last_message_at?: string | null
          route_id?: string | null
          subject?: string | null
          type?: Database["public"]["Enums"]["conversation_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "unified_conversations_route_id_fkey"
            columns: ["route_id"]
            isOneToOne: false
            referencedRelation: "routes"
            referencedColumns: ["id"]
          },
        ]
      }
      unified_messages: {
        Row: {
          conversation_id: string
          created_at: string
          id: string
          is_read: boolean | null
          message: string
          sender_id: string
          sender_name: string | null
          sender_type: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          created_at?: string
          id?: string
          is_read?: boolean | null
          message: string
          sender_id: string
          sender_name?: string | null
          sender_type: string
        }
        Update: {
          conversation_id?: string
          created_at?: string
          id?: string
          is_read?: boolean | null
          message?: string
          sender_id?: string
          sender_name?: string | null
          sender_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "unified_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "unified_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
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
      can_manage_school_payroll: {
        Args: {
          _driver_ids: string[]
          _route_id: string
          _supervisor_ids: string[]
          _user_id: string
        }
        Returns: boolean
      }
      can_read_conversation: {
        Args: { _conversation_id: string; _user_id: string }
        Returns: boolean
      }
      can_read_exam_registration: {
        Args: { _registration_id: string; _user_id: string }
        Returns: boolean
      }
      can_send_in_conversation: {
        Args: { _conversation_id: string; _user_id: string }
        Returns: boolean
      }
      can_start_route_trip: {
        Args: { _route_id: string; _user_id: string }
        Returns: boolean
      }
      cancel_daily_line_booking: {
        Args: { _booking_id: string }
        Returns: undefined
      }
      cancel_daily_line_trip: { Args: { _trip_id: string }; Returns: undefined }
      cleanup_expired_otps: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      conversation_type_of: {
        Args: { _conversation_id: string }
        Returns: Database["public"]["Enums"]["conversation_type"]
      }
      get_user_departments: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["department"][]
      }
      get_user_driver_id: { Args: { _user_id: string }; Returns: string }
      get_user_parent_ids: { Args: { _user_id: string }; Returns: string[] }
      get_user_supervisor_id: { Args: { _user_id: string }; Returns: string }
      has_department: {
        Args: {
          _department: Database["public"]["Enums"]["department"]
          _user_id: string
        }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_conversation_participant: {
        Args: { _conversation_id: string; _user_id: string }
        Returns: boolean
      }
      is_driver_or_supervisor: { Args: { _user_id: string }; Returns: boolean }
      is_driver_parent: {
        Args: { _parent_id: string; _user_id: string }
        Returns: boolean
      }
      is_driver_registration: {
        Args: { _registration_id: string; _user_id: string }
        Returns: boolean
      }
      is_employee: { Args: { _user_id: string }; Returns: boolean }
      is_parent_line_driver: {
        Args: { _driver_id: string; _user_id: string }
        Returns: boolean
      }
      is_parent_line_supervisor: {
        Args: { _supervisor_id: string; _user_id: string }
        Returns: boolean
      }
      is_parent_route: {
        Args: { _route_id: string; _user_id: string }
        Returns: boolean
      }
      log_sensitive_data_access: {
        Args: { p_record_id: string; p_table_name: string }
        Returns: undefined
      }
      mark_conversation_read: {
        Args: { _conversation_id: string }
        Returns: undefined
      }
      normalize_eg_phone: { Args: { _phone: string }; Returns: string }
      parent_booking_update_is_safe: {
        Args: {
          _boarded_at: string
          _boarding_code: string
          _discount_amount: number
          _dropped_at: string
          _final_price: number
          _id: string
          _marked_paid_at: string
          _marked_paid_by: string
          _original_price: number
          _parent_id: string
          _payment_method: Database["public"]["Enums"]["daily_line_payment_method"]
          _payment_status: Database["public"]["Enums"]["daily_line_payment_status"]
          _promocode_id: string
          _trip_id: string
        }
        Returns: boolean
      }
      parent_registration_update_is_safe: {
        Args: {
          _car_type: Database["public"]["Enums"]["car_type"]
          _created_by: string
          _education_department: Database["public"]["Enums"]["education_department"]
          _grade: string
          _id: string
          _parent_id: string
          _school_id: string
          _status: Database["public"]["Enums"]["registration_status"]
          _student_name: string
        }
        Returns: boolean
      }
      reopen_daily_line_trip: { Args: { _trip_id: string }; Returns: undefined }
      request_company_password_reset: {
        Args: { _email: string }
        Returns: undefined
      }
      request_daily_line_stop: {
        Args: { _booking_id: string }
        Returns: undefined
      }
      set_payment_note: {
        Args: {
          _field: string
          _note: string
          _payment_id: string
          _resolved?: boolean
        }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "super_admin" | "employee"
      car_type: "ac" | "non_ac"
      conversation_type:
        | "staff_dm"
        | "customer_dm"
        | "route_group"
        | "customer_supervisor"
        | "customer_support"
      daily_line_payment_method: "cash" | "instapay"
      daily_line_payment_status: "pending" | "paid" | "cancelled" | "refunded"
      daily_line_promo_type: "percentage" | "fixed"
      daily_line_trip_status:
        | "scheduled"
        | "in_progress"
        | "completed"
        | "cancelled"
      department:
        | "customer_support"
        | "operations"
        | "finance"
        | "reports"
        | "operation_companies"
        | "operation_daily_lines"
      education_department: "national" | "ig" | "american"
      payment_status: "paid" | "pending" | "overdue" | "archived"
      registration_status:
        | "pending_fees"
        | "complete"
        | "cancelled"
        | "archived"
      subscription_type: "monthly" | "yearly"
      trip_notification_type:
        | "trip_started"
        | "arriving_soon"
        | "arrived_at_pickup"
        | "picked_up"
        | "arrived_at_school"
        | "trip_completed"
      trip_status: "pending" | "in_progress" | "completed" | "cancelled"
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
      app_role: ["super_admin", "employee"],
      car_type: ["ac", "non_ac"],
      conversation_type: [
        "staff_dm",
        "customer_dm",
        "route_group",
        "customer_supervisor",
        "customer_support",
      ],
      daily_line_payment_method: ["cash", "instapay"],
      daily_line_payment_status: ["pending", "paid", "cancelled", "refunded"],
      daily_line_promo_type: ["percentage", "fixed"],
      daily_line_trip_status: [
        "scheduled",
        "in_progress",
        "completed",
        "cancelled",
      ],
      department: [
        "customer_support",
        "operations",
        "finance",
        "reports",
        "operation_companies",
        "operation_daily_lines",
      ],
      education_department: ["national", "ig", "american"],
      payment_status: ["paid", "pending", "overdue", "archived"],
      registration_status: [
        "pending_fees",
        "complete",
        "cancelled",
        "archived",
      ],
      subscription_type: ["monthly", "yearly"],
      trip_notification_type: [
        "trip_started",
        "arriving_soon",
        "arrived_at_pickup",
        "picked_up",
        "arrived_at_school",
        "trip_completed",
      ],
      trip_status: ["pending", "in_progress", "completed", "cancelled"],
    },
  },
} as const
