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
      articles: {
        Row: {
          author_name: string
          category: string
          content_markdown: string
          created_at: string
          excerpt: string
          id: string
          legal_checked_at: string | null
          meta_description: string | null
          meta_title: string | null
          published_at: string | null
          slug: string
          tags: string[]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_name?: string
          category?: string
          content_markdown?: string
          created_at?: string
          excerpt?: string
          id?: string
          legal_checked_at?: string | null
          meta_description?: string | null
          meta_title?: string | null
          published_at?: string | null
          slug: string
          tags?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          author_name?: string
          category?: string
          content_markdown?: string
          created_at?: string
          excerpt?: string
          id?: string
          legal_checked_at?: string | null
          meta_description?: string | null
          meta_title?: string | null
          published_at?: string | null
          slug?: string
          tags?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      beta_feedback: {
        Row: {
          account_type: string | null
          category: string
          created_at: string
          id: string
          message: string
          page_path: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_type?: string | null
          category: string
          created_at?: string
          id?: string
          message: string
          page_path?: string | null
          status?: string
          user_id: string
        }
        Update: {
          account_type?: string | null
          category?: string
          created_at?: string
          id?: string
          message?: string
          page_path?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      billing_config: {
        Row: {
          created_at: string
          currency: string
          id: boolean
          notice: string | null
          payments_enabled: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string
          id?: boolean
          notice?: string | null
          payments_enabled?: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string
          id?: boolean
          notice?: string | null
          payments_enabled?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      compliance_audits: {
        Row: {
          answers: NonNullable<Json>
          band: string
          claim_token_hash: string | null
          contact_name: string | null
          created_at: string
          email: string | null
          gaps: string[]
          id: string
          property_count: string | null
          score: number
          updates_consent_at: string | null
          utm: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          band: string
          claim_token_hash?: string | null
          contact_name?: string | null
          created_at?: string
          email?: string | null
          gaps?: string[]
          id?: string
          property_count?: string | null
          score: number
          updates_consent_at?: string | null
          utm?: NonNullable<Json>
        }
        Update: {
          answers?: NonNullable<Json>
          band?: string
          claim_token_hash?: string | null
          contact_name?: string | null
          created_at?: string
          email?: string | null
          gaps?: string[]
          id?: string
          property_count?: string | null
          score?: number
          updates_consent_at?: string | null
          utm?: NonNullable<Json>
        }
        Relationships: []
      }
      landlord_funnel_events: {
        Row: {
          created_at: string
          event: string
          id: string
          last_at: string
          occurrences: number
          user_id: string
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event: string
          id?: string
          last_at?: string
          occurrences?: number
          user_id: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          created_at?: string
          event?: string
          id?: string
          last_at?: string
          occurrences?: number
          user_id?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: []
      }
      legal_facts: {
        Row: {
          change_summary: string | null
          created_at: string
          fact_text: string
          id: string
          last_verified_at: string | null
          rejected_at: string | null
          revision: number
          source_url: string
          status: string
          topic: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          change_summary?: string | null
          created_at?: string
          fact_text: string
          id?: string
          last_verified_at?: string | null
          rejected_at?: string | null
          revision?: number
          source_url: string
          status?: string
          topic: string
          updated_at?: string
        }
        Update: {
          change_summary?: string | null
          created_at?: string
          fact_text?: string
          id?: string
          last_verified_at?: string | null
          rejected_at?: string | null
          revision?: number
          source_url?: string
          status?: string
          topic?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "legal_facts_source_url_fkey"
            columns: ["source_url"]
            isOneToOne: false
            referencedRelation: "legal_sources"
            referencedColumns: ["source_url"]
          },
        ]
      }
      legal_monitor_settings: {
        Row: {
          email_enabled: boolean
          id: boolean
        }
        ComputedFields: never
        Insert: {
          email_enabled?: boolean
          id?: boolean
        }
        Update: {
          email_enabled?: boolean
          id?: boolean
        }
        Relationships: []
      }
      legal_sources: {
        Row: {
          change_summary: string | null
          check_error: string | null
          confirmed_at: string | null
          id: string
          last_checked_at: string | null
          notice_to_quit: boolean
          page_hash: string | null
          page_text: string | null
          source_url: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          change_summary?: string | null
          check_error?: string | null
          confirmed_at?: string | null
          id?: string
          last_checked_at?: string | null
          notice_to_quit?: boolean
          page_hash?: string | null
          page_text?: string | null
          source_url: string
          title: string
          updated_at?: string
        }
        Update: {
          change_summary?: string | null
          check_error?: string | null
          confirmed_at?: string | null
          id?: string
          last_checked_at?: string | null
          notice_to_quit?: boolean
          page_hash?: string | null
          page_text?: string | null
          source_url?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      listing_alert_settings: {
        Row: {
          id: boolean
          live_delivery: boolean
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          live_delivery?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          id?: boolean
          live_delivery?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      listing_alert_subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
          last_alert_sent_at: string | null
          unsubscribe_token: string
          utm: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          last_alert_sent_at?: string | null
          unsubscribe_token?: string
          utm?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          last_alert_sent_at?: string | null
          unsubscribe_token?: string
          utm?: NonNullable<Json>
        }
        Relationships: []
      }
      maintenance_tickets: {
        Row: {
          created_at: string
          description: string
          id: string
          landlord_notes: string | null
          photo_urls: string[]
          property_id: string
          resolved_at: string | null
          status: Database["public"]["Enums"]["maintenance_status"]
          tenant_id: string
          title: string
          updated_at: string
          urgency: Database["public"]["Enums"]["maintenance_urgency"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          id?: string
          landlord_notes?: string | null
          photo_urls?: string[]
          property_id: string
          resolved_at?: string | null
          status?: Database["public"]["Enums"]["maintenance_status"]
          tenant_id: string
          title: string
          updated_at?: string
          urgency?: Database["public"]["Enums"]["maintenance_urgency"]
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          landlord_notes?: string | null
          photo_urls?: string[]
          property_id?: string
          resolved_at?: string | null
          status?: Database["public"]["Enums"]["maintenance_status"]
          tenant_id?: string
          title?: string
          updated_at?: string
          urgency?: Database["public"]["Enums"]["maintenance_urgency"]
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_tickets_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "property_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      marketing_group_settings: {
        Row: {
          groups: NonNullable<Json>
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          groups?: NonNullable<Json>
          id: string
          updated_at?: string
        }
        Update: {
          groups?: NonNullable<Json>
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      marketing_insights: {
        Row: {
          active: boolean
          created_at: string
          evidence: NonNullable<Json>
          id: string
          insight: string
          kind: string
          verdict: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          evidence?: NonNullable<Json>
          id?: string
          insight: string
          kind: string
          verdict?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          evidence?: NonNullable<Json>
          id?: string
          insight?: string
          kind?: string
          verdict?: string
        }
        Relationships: []
      }
      marketing_post_results: {
        Row: {
          comments: number
          created_at: string
          entered_by: string | null
          follows_gained: number
          group_name: string
          id: string
          link_clicks: number
          post_id: string
          reach: number
          reactions: number
          shares: number
        }
        ComputedFields: never
        Insert: {
          comments?: number
          created_at?: string
          entered_by?: string | null
          follows_gained?: number
          group_name: string
          id?: string
          link_clicks?: number
          post_id: string
          reach?: number
          reactions?: number
          shares?: number
        }
        Update: {
          comments?: number
          created_at?: string
          entered_by?: string | null
          follows_gained?: number
          group_name?: string
          id?: string
          link_clicks?: number
          post_id?: string
          reach?: number
          reactions?: number
          shares?: number
        }
        Relationships: [
          {
            foreignKeyName: "marketing_post_results_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "marketing_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      marketing_posts: {
        Row: {
          angle: string
          body: string
          created_at: string
          created_by: string | null
          id: string
          link_url: string | null
          notes: string | null
          persona: string
          platform: string
          posted_at: string | null
          results: NonNullable<Json>
          scheduled_for: string
          skip_reason: string | null
          status: string
          topic: string
          updated_at: string
          utm_campaign: string
        }
        ComputedFields: never
        Insert: {
          angle: string
          body: string
          created_at?: string
          created_by?: string | null
          id?: string
          link_url?: string | null
          notes?: string | null
          persona: string
          platform?: string
          posted_at?: string | null
          results?: NonNullable<Json>
          scheduled_for: string
          skip_reason?: string | null
          status?: string
          topic: string
          updated_at?: string
          utm_campaign: string
        }
        Update: {
          angle?: string
          body?: string
          created_at?: string
          created_by?: string | null
          id?: string
          link_url?: string | null
          notes?: string | null
          persona?: string
          platform?: string
          posted_at?: string | null
          results?: NonNullable<Json>
          scheduled_for?: string
          skip_reason?: string | null
          status?: string
          topic?: string
          updated_at?: string
          utm_campaign?: string
        }
        Relationships: []
      }
      marketing_visits: {
        Row: {
          created_at: string
          id: string
          landing_path: string | null
          utm_campaign: string
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          landing_path?: string | null
          utm_campaign: string
          utm_source?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          landing_path?: string | null
          utm_campaign?: string
          utm_source?: string | null
        }
        Relationships: []
      }
      marketing_weekly_reviews: {
        Row: {
          comparison: NonNullable<Json>
          created_at: string
          id: string
          missing_results: string[]
          next_plan: string[]
          stop: string[]
          week_start: string
          worked: string[]
        }
        ComputedFields: never
        Insert: {
          comparison?: NonNullable<Json>
          created_at?: string
          id?: string
          missing_results?: string[]
          next_plan?: string[]
          stop?: string[]
          week_start: string
          worked?: string[]
        }
        Update: {
          comparison?: NonNullable<Json>
          created_at?: string
          id?: string
          missing_results?: string[]
          next_plan?: string[]
          stop?: string[]
          week_start?: string
          worked?: string[]
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          email_enabled: boolean
          email_muted_types: Database["public"]["Enums"]["notification_type"][]
          in_app_enabled: boolean
          muted_types: Database["public"]["Enums"]["notification_type"][]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          email_enabled?: boolean
          email_muted_types?: Database["public"]["Enums"]["notification_type"][]
          in_app_enabled?: boolean
          muted_types?: Database["public"]["Enums"]["notification_type"][]
          updated_at?: string
          user_id: string
        }
        Update: {
          email_enabled?: boolean
          email_muted_types?: Database["public"]["Enums"]["notification_type"][]
          in_app_enabled?: boolean
          muted_types?: Database["public"]["Enums"]["notification_type"][]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          actor_id: string | null
          body: string | null
          created_at: string
          entity_id: string
          entity_type: string
          id: string
          link_path: string
          read_at: string | null
          recipient_id: string
          title: string
          type: Database["public"]["Enums"]["notification_type"]
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          body?: string | null
          created_at?: string
          entity_id: string
          entity_type: string
          id?: string
          link_path: string
          read_at?: string | null
          recipient_id: string
          title: string
          type: Database["public"]["Enums"]["notification_type"]
        }
        Update: {
          actor_id?: string | null
          body?: string | null
          created_at?: string
          entity_id?: string
          entity_type?: string
          id?: string
          link_path?: string
          read_at?: string | null
          recipient_id?: string
          title?: string
          type?: Database["public"]["Enums"]["notification_type"]
        }
        Relationships: []
      }
      passport_shares: {
        Row: {
          additional_tenants: NonNullable<Json>
          declined_at: string | null
          declined_reason: string | null
          deposit_cert_number: string | null
          deposit_cert_path: string | null
          deposit_payment_method: string | null
          deposit_protected_at: string | null
          deposit_received_at: string | null
          deposit_scheme: string | null
          deposit_status: string
          final_inspection_responded_at: string | null
          final_inspection_response: string | null
          final_inspection_submitted_at: string | null
          final_meter_readings: string | null
          final_oil_level: string | null
          formal_application_at: string | null
          id: string
          info_requested_at: string | null
          info_requested_items: string[]
          inventory_completed_at: string | null
          landlord_checks_confirmed_at: string | null
          lease_document_path: string | null
          lease_kind: string
          lease_oil_clause: boolean | null
          lease_sent_at: string | null
          lease_signed_at: string | null
          lease_signed_name: string | null
          lease_status: string | null
          listing_id: string
          oil_handover_level: string | null
          prescribed_info_given_at: string | null
          rent_frequency: string | null
          rent_payment_method: string | null
          rent_status: string
          shared_at: string
          status: Database["public"]["Enums"]["share_status"]
          tenancy_completed_at: string | null
          tenancy_start_date: string | null
          tenancy_status: string
          tenant_id: string | null
          tenant_phone: string | null
          tin_given_at: string | null
          tin_on_file_reported_at: string | null
          withdraw_count: number
          withdrawn_at: string | null
          withdrawn_reason: string | null
        }
        ComputedFields: never
        Insert: {
          additional_tenants?: NonNullable<Json>
          declined_at?: string | null
          declined_reason?: string | null
          deposit_cert_number?: string | null
          deposit_cert_path?: string | null
          deposit_payment_method?: string | null
          deposit_protected_at?: string | null
          deposit_received_at?: string | null
          deposit_scheme?: string | null
          deposit_status?: string
          final_inspection_responded_at?: string | null
          final_inspection_response?: string | null
          final_inspection_submitted_at?: string | null
          final_meter_readings?: string | null
          final_oil_level?: string | null
          formal_application_at?: string | null
          id?: string
          info_requested_at?: string | null
          info_requested_items?: string[]
          inventory_completed_at?: string | null
          landlord_checks_confirmed_at?: string | null
          lease_document_path?: string | null
          lease_kind?: string
          lease_oil_clause?: boolean | null
          lease_sent_at?: string | null
          lease_signed_at?: string | null
          lease_signed_name?: string | null
          lease_status?: string | null
          listing_id: string
          oil_handover_level?: string | null
          prescribed_info_given_at?: string | null
          rent_frequency?: string | null
          rent_payment_method?: string | null
          rent_status?: string
          shared_at?: string
          status?: Database["public"]["Enums"]["share_status"]
          tenancy_completed_at?: string | null
          tenancy_start_date?: string | null
          tenancy_status?: string
          tenant_id?: string | null
          tenant_phone?: string | null
          tin_given_at?: string | null
          tin_on_file_reported_at?: string | null
          withdraw_count?: number
          withdrawn_at?: string | null
          withdrawn_reason?: string | null
        }
        Update: {
          additional_tenants?: NonNullable<Json>
          declined_at?: string | null
          declined_reason?: string | null
          deposit_cert_number?: string | null
          deposit_cert_path?: string | null
          deposit_payment_method?: string | null
          deposit_protected_at?: string | null
          deposit_received_at?: string | null
          deposit_scheme?: string | null
          deposit_status?: string
          final_inspection_responded_at?: string | null
          final_inspection_response?: string | null
          final_inspection_submitted_at?: string | null
          final_meter_readings?: string | null
          final_oil_level?: string | null
          formal_application_at?: string | null
          id?: string
          info_requested_at?: string | null
          info_requested_items?: string[]
          inventory_completed_at?: string | null
          landlord_checks_confirmed_at?: string | null
          lease_document_path?: string | null
          lease_kind?: string
          lease_oil_clause?: boolean | null
          lease_sent_at?: string | null
          lease_signed_at?: string | null
          lease_signed_name?: string | null
          lease_status?: string | null
          listing_id?: string
          oil_handover_level?: string | null
          prescribed_info_given_at?: string | null
          rent_frequency?: string | null
          rent_payment_method?: string | null
          rent_status?: string
          shared_at?: string
          status?: Database["public"]["Enums"]["share_status"]
          tenancy_completed_at?: string | null
          tenancy_start_date?: string | null
          tenancy_status?: string
          tenant_id?: string | null
          tenant_phone?: string | null
          tin_given_at?: string | null
          tin_on_file_reported_at?: string | null
          withdraw_count?: number
          withdrawn_at?: string | null
          withdrawn_reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "passport_shares_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "property_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "passport_shares_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pricing_items: {
        Row: {
          category: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          key: string
          name: string
          price_pence: number
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          key: string
          name: string
          price_pence?: number
          sort_order?: number
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          key?: string
          name?: string
          price_pence?: number
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      pricing_tiers: {
        Row: {
          cap_pence: number
          completion_fee_pence: number
          created_at: string
          id: string
          key: string
          max_properties: number | null
          min_properties: number
          monthly_pence: number
          name: string
          per_extra_unit_pence: number
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cap_pence?: number
          completion_fee_pence?: number
          created_at?: string
          id?: string
          key: string
          max_properties?: number | null
          min_properties?: number
          monthly_pence?: number
          name: string
          per_extra_unit_pence?: number
          sort_order?: number
          updated_at?: string
        }
        Update: {
          cap_pence?: number
          completion_fee_pence?: number
          created_at?: string
          id?: string
          key?: string
          max_properties?: number | null
          min_properties?: number
          monthly_pence?: number
          name?: string
          per_extra_unit_pence?: number
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_type: Database["public"]["Enums"]["account_type"]
          created_at: string
          full_name: string
          hear_about_us: string | null
          id: string
          phone: string | null
          updated_at: string
          welcome_email_sent_at: string | null
        }
        ComputedFields: never
        Insert: {
          account_type?: Database["public"]["Enums"]["account_type"]
          created_at?: string
          full_name?: string
          hear_about_us?: string | null
          id: string
          phone?: string | null
          updated_at?: string
          welcome_email_sent_at?: string | null
        }
        Update: {
          account_type?: Database["public"]["Enums"]["account_type"]
          created_at?: string
          full_name?: string
          hear_about_us?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          welcome_email_sent_at?: string | null
        }
        Relationships: []
      }
      property_certificates: {
        Row: {
          appliance_label: string | null
          created_at: string
          document_path: string | null
          expires_on: string | null
          id: string
          issued_on: string | null
          kind: string
          landlord_id: string
          notes: string | null
          property_id: string
          reference: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          appliance_label?: string | null
          created_at?: string
          document_path?: string | null
          expires_on?: string | null
          id?: string
          issued_on?: string | null
          kind: string
          landlord_id: string
          notes?: string | null
          property_id: string
          reference?: string | null
          updated_at?: string
        }
        Update: {
          appliance_label?: string | null
          created_at?: string
          document_path?: string | null
          expires_on?: string | null
          id?: string
          issued_on?: string | null
          kind?: string
          landlord_id?: string
          notes?: string | null
          property_id?: string
          reference?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_certificates_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "property_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      property_listings: {
        Row: {
          address: string
          alerts_sent_at: string | null
          available_from: string | null
          bathrooms: number | null
          bedrooms: number | null
          bills_included: string[]
          created_at: string
          deposit: number
          description: string | null
          enforce_empty_in_full_out: boolean
          existing_deposit_scheme: string | null
          existing_tenancy_start: string | null
          features: string[]
          furnished: string | null
          garden: string | null
          heating_type: string
          id: string
          is_published: boolean
          is_test: boolean
          landlord_id: string
          location: string | null
          min_tenancy_months: number | null
          monthly_rent: number
          ni_landlord_reg_number: string
          occupancy_status: string
          parking: string | null
          photo_urls: string[]
          property_type: string | null
          status: string
          tenancy_ended_at: string | null
          tenant_preferences: string[]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address: string
          alerts_sent_at?: string | null
          available_from?: string | null
          bathrooms?: number | null
          bedrooms?: number | null
          bills_included?: string[]
          created_at?: string
          deposit: number
          description?: string | null
          enforce_empty_in_full_out?: boolean
          existing_deposit_scheme?: string | null
          existing_tenancy_start?: string | null
          features?: string[]
          furnished?: string | null
          garden?: string | null
          heating_type: string
          id?: string
          is_published?: boolean
          is_test?: boolean
          landlord_id: string
          location?: string | null
          min_tenancy_months?: number | null
          monthly_rent: number
          ni_landlord_reg_number: string
          occupancy_status?: string
          parking?: string | null
          photo_urls?: string[]
          property_type?: string | null
          status?: string
          tenancy_ended_at?: string | null
          tenant_preferences?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          address?: string
          alerts_sent_at?: string | null
          available_from?: string | null
          bathrooms?: number | null
          bedrooms?: number | null
          bills_included?: string[]
          created_at?: string
          deposit?: number
          description?: string | null
          enforce_empty_in_full_out?: boolean
          existing_deposit_scheme?: string | null
          existing_tenancy_start?: string | null
          features?: string[]
          furnished?: string | null
          garden?: string | null
          heating_type?: string
          id?: string
          is_published?: boolean
          is_test?: boolean
          landlord_id?: string
          location?: string | null
          min_tenancy_months?: number | null
          monthly_rent?: number
          ni_landlord_reg_number?: string
          occupancy_status?: string
          parking?: string | null
          photo_urls?: string[]
          property_type?: string | null
          status?: string
          tenancy_ended_at?: string | null
          tenant_preferences?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      property_tenancy_records: {
        Row: {
          created_at: string
          existing_deposit_reference: string | null
          existing_tenant_email: string | null
          existing_tenant_name: string | null
          id: string
          landlord_id: string
          listing_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          existing_deposit_reference?: string | null
          existing_tenant_email?: string | null
          existing_tenant_name?: string | null
          id?: string
          landlord_id: string
          listing_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          existing_deposit_reference?: string | null
          existing_tenant_email?: string | null
          existing_tenant_name?: string | null
          id?: string
          landlord_id?: string
          listing_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_tenancy_records_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: true
            referencedRelation: "property_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      reminder_log: {
        Row: {
          created_at: string
          entity_id: string
          entity_type: string
          id: string
          kind: string
          recipient_id: string
          run_date: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entity_id: string
          entity_type: string
          id?: string
          kind: string
          recipient_id: string
          run_date?: string
        }
        Update: {
          created_at?: string
          entity_id?: string
          entity_type?: string
          id?: string
          kind?: string
          recipient_id?: string
          run_date?: string
        }
        Relationships: []
      }
      tenancy_deposit_settlements: {
        Row: {
          created_at: string
          deductions: NonNullable<Json>
          deposit_total: number
          id: string
          proposed_at: string | null
          proposed_return: number
          return_method: string | null
          returned_at: string | null
          scheme_dispute_ref: string | null
          share_id: string
          tenant_comment: string | null
          tenant_responded_at: string | null
          tenant_response: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deductions?: NonNullable<Json>
          deposit_total?: number
          id?: string
          proposed_at?: string | null
          proposed_return?: number
          return_method?: string | null
          returned_at?: string | null
          scheme_dispute_ref?: string | null
          share_id: string
          tenant_comment?: string | null
          tenant_responded_at?: string | null
          tenant_response?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          deductions?: NonNullable<Json>
          deposit_total?: number
          id?: string
          proposed_at?: string | null
          proposed_return?: number
          return_method?: string | null
          returned_at?: string | null
          scheme_dispute_ref?: string | null
          share_id?: string
          tenant_comment?: string | null
          tenant_responded_at?: string | null
          tenant_response?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenancy_deposit_settlements_share_id_fkey"
            columns: ["share_id"]
            isOneToOne: true
            referencedRelation: "passport_shares"
            referencedColumns: ["id"]
          },
        ]
      }
      tenancy_inventory_items: {
        Row: {
          condition: string | null
          created_at: string
          final_condition: string | null
          final_notes: string | null
          final_photo_path: string | null
          id: string
          notes: string | null
          photo_path: string | null
          room: string
          share_id: string
          sort_order: number
          tenant_comment: string | null
          tenant_disputed: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          condition?: string | null
          created_at?: string
          final_condition?: string | null
          final_notes?: string | null
          final_photo_path?: string | null
          id?: string
          notes?: string | null
          photo_path?: string | null
          room: string
          share_id: string
          sort_order?: number
          tenant_comment?: string | null
          tenant_disputed?: boolean
          updated_at?: string
        }
        Update: {
          condition?: string | null
          created_at?: string
          final_condition?: string | null
          final_notes?: string | null
          final_photo_path?: string | null
          id?: string
          notes?: string | null
          photo_path?: string | null
          room?: string
          share_id?: string
          sort_order?: number
          tenant_comment?: string | null
          tenant_disputed?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenancy_inventory_items_share_id_fkey"
            columns: ["share_id"]
            isOneToOne: false
            referencedRelation: "passport_shares"
            referencedColumns: ["id"]
          },
        ]
      }
      tenancy_invites: {
        Row: {
          created_at: string
          email: string
          expires_at: string
          id: string
          landlord_id: string
          revoked_at: string | null
          share_id: string
          token_hash: string
          used_at: string | null
          used_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          expires_at: string
          id?: string
          landlord_id: string
          revoked_at?: string | null
          share_id: string
          token_hash: string
          used_at?: string | null
          used_by?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          landlord_id?: string
          revoked_at?: string | null
          share_id?: string
          token_hash?: string
          used_at?: string | null
          used_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tenancy_invites_share_id_fkey"
            columns: ["share_id"]
            isOneToOne: false
            referencedRelation: "passport_shares"
            referencedColumns: ["id"]
          },
        ]
      }
      tenancy_notices: {
        Row: {
          acknowledged_at: string | null
          acknowledged_by: string | null
          created_at: string
          end_date: string
          id: string
          notice_weeks: number
          reason: string | null
          served_by: string
          served_by_role: string
          served_on: string
          share_id: string
          updated_at: string
          withdrawn_at: string | null
        }
        ComputedFields: never
        Insert: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          created_at?: string
          end_date: string
          id?: string
          notice_weeks: number
          reason?: string | null
          served_by: string
          served_by_role: string
          served_on: string
          share_id: string
          updated_at?: string
          withdrawn_at?: string | null
        }
        Update: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          created_at?: string
          end_date?: string
          id?: string
          notice_weeks?: number
          reason?: string | null
          served_by?: string
          served_by_role?: string
          served_on?: string
          share_id?: string
          updated_at?: string
          withdrawn_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tenancy_notices_share_id_fkey"
            columns: ["share_id"]
            isOneToOne: false
            referencedRelation: "passport_shares"
            referencedColumns: ["id"]
          },
        ]
      }
      tenancy_receipts: {
        Row: {
          amount: number
          created_at: string
          due_date: string | null
          id: string
          issued_at: string
          kind: string
          method: string
          notes: string | null
          period_label: string | null
          share_id: string
          statutory_cash: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          due_date?: string | null
          id?: string
          issued_at?: string
          kind: string
          method: string
          notes?: string | null
          period_label?: string | null
          share_id: string
          statutory_cash?: boolean
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          due_date?: string | null
          id?: string
          issued_at?: string
          kind?: string
          method?: string
          notes?: string | null
          period_label?: string | null
          share_id?: string
          statutory_cash?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenancy_receipts_share_id_fkey"
            columns: ["share_id"]
            isOneToOne: false
            referencedRelation: "passport_shares"
            referencedColumns: ["id"]
          },
        ]
      }
      tenant_passports: {
        Row: {
          accept_empty_in_full_out: boolean
          affordability_max: number | null
          annual_income: number | null
          created_at: string
          employment_status: string | null
          guarantor_address: string | null
          guarantor_email: string | null
          guarantor_employment_status: string | null
          guarantor_name: string | null
          guarantor_phone: string | null
          id: string
          id_document_expiry: string | null
          id_document_number: string | null
          id_document_path: string | null
          id_document_type: string | null
          id_failure_reason: string | null
          id_provider: string | null
          id_session_id: string | null
          id_status: Database["public"]["Enums"]["verification_status"]
          id_verified_at: string | null
          identity_verified: boolean
          income_breakdown: NonNullable<Json>
          income_doc_signal: string | null
          income_document_path: string | null
          income_verified: boolean
          is_first_time_renter: boolean
          issuing_country: string | null
          monthly_income_net: number | null
          preferred_heating: string | null
          previous_landlord_email: string | null
          previous_landlord_email_2: string | null
          previous_landlord_name: string | null
          previous_landlord_name_2: string | null
          previous_landlord_phone: string | null
          previous_landlord_phone_2: string | null
          reference_document_path: string | null
          reference_verified: boolean
          tenancy_duration: string | null
          tenancy_end_date: string | null
          tenancy_end_date_2: string | null
          tenancy_start_date: string | null
          tenancy_start_date_2: string | null
          updated_at: string
          user_id: string
          verification_fee_paid_at: string | null
          verified_date_of_birth: string | null
          verified_full_name: string | null
          willing_direct_payment_apa: boolean
        }
        ComputedFields: never
        Insert: {
          accept_empty_in_full_out?: boolean
          affordability_max?: number | null
          annual_income?: number | null
          created_at?: string
          employment_status?: string | null
          guarantor_address?: string | null
          guarantor_email?: string | null
          guarantor_employment_status?: string | null
          guarantor_name?: string | null
          guarantor_phone?: string | null
          id?: string
          id_document_expiry?: string | null
          id_document_number?: string | null
          id_document_path?: string | null
          id_document_type?: string | null
          id_failure_reason?: string | null
          id_provider?: string | null
          id_session_id?: string | null
          id_status?: Database["public"]["Enums"]["verification_status"]
          id_verified_at?: string | null
          identity_verified?: boolean
          income_breakdown?: NonNullable<Json>
          income_doc_signal?: string | null
          income_document_path?: string | null
          income_verified?: boolean
          is_first_time_renter?: boolean
          issuing_country?: string | null
          monthly_income_net?: number | null
          preferred_heating?: string | null
          previous_landlord_email?: string | null
          previous_landlord_email_2?: string | null
          previous_landlord_name?: string | null
          previous_landlord_name_2?: string | null
          previous_landlord_phone?: string | null
          previous_landlord_phone_2?: string | null
          reference_document_path?: string | null
          reference_verified?: boolean
          tenancy_duration?: string | null
          tenancy_end_date?: string | null
          tenancy_end_date_2?: string | null
          tenancy_start_date?: string | null
          tenancy_start_date_2?: string | null
          updated_at?: string
          user_id: string
          verification_fee_paid_at?: string | null
          verified_date_of_birth?: string | null
          verified_full_name?: string | null
          willing_direct_payment_apa?: boolean
        }
        Update: {
          accept_empty_in_full_out?: boolean
          affordability_max?: number | null
          annual_income?: number | null
          created_at?: string
          employment_status?: string | null
          guarantor_address?: string | null
          guarantor_email?: string | null
          guarantor_employment_status?: string | null
          guarantor_name?: string | null
          guarantor_phone?: string | null
          id?: string
          id_document_expiry?: string | null
          id_document_number?: string | null
          id_document_path?: string | null
          id_document_type?: string | null
          id_failure_reason?: string | null
          id_provider?: string | null
          id_session_id?: string | null
          id_status?: Database["public"]["Enums"]["verification_status"]
          id_verified_at?: string | null
          identity_verified?: boolean
          income_breakdown?: NonNullable<Json>
          income_doc_signal?: string | null
          income_document_path?: string | null
          income_verified?: boolean
          is_first_time_renter?: boolean
          issuing_country?: string | null
          monthly_income_net?: number | null
          preferred_heating?: string | null
          previous_landlord_email?: string | null
          previous_landlord_email_2?: string | null
          previous_landlord_name?: string | null
          previous_landlord_name_2?: string | null
          previous_landlord_phone?: string | null
          previous_landlord_phone_2?: string | null
          reference_document_path?: string | null
          reference_verified?: boolean
          tenancy_duration?: string | null
          tenancy_end_date?: string | null
          tenancy_end_date_2?: string | null
          tenancy_start_date?: string | null
          tenancy_start_date_2?: string | null
          updated_at?: string
          user_id?: string
          verification_fee_paid_at?: string | null
          verified_date_of_birth?: string | null
          verified_full_name?: string | null
          willing_direct_payment_apa?: boolean
        }
        Relationships: []
      }
      verification_audit_logs: {
        Row: {
          created_at: string
          event_type: string
          id: string
          payload: NonNullable<Json>
          provider: string
          session_id: string
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          payload?: NonNullable<Json>
          provider: string
          session_id: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          payload?: NonNullable<Json>
          provider?: string
          session_id?: string
          tenant_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      approve_legal_fact: {
        Args: { p_id: string; p_revision: number }
        Returns: boolean
      }
      configure_legal_monitor: {
        Args: { p_secret: string; p_url: string }
        Returns: number
      }
      create_existing_tenancy: { Args: { p_listing: string }; Returns: string }
      emit_notification: {
        Args: {
          p_actor_id: string
          p_body: string
          p_entity_id: string
          p_entity_type: string
          p_link_path: string
          p_recipient_id: string
          p_title: string
          p_type: Database["public"]["Enums"]["notification_type"]
        }
        Returns: string
      }
      funnel_record_auth_step: {
        Args: { p_at?: string; p_event: string; p_user: string }
        Returns: undefined
      }
      get_my_phone: { Args: Record<PropertyKey, never>; Returns: string }
      is_admin_profile: { Args: { _uid: string }; Returns: boolean }
      legal_monitor_active: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      log_confirmation_email_sent: {
        Args: { p_email: string }
        Returns: undefined
      }
      log_landlord_funnel_event: {
        Args: {
          p_event: string
          p_utm_campaign?: string
          p_utm_content?: string
          p_utm_medium?: string
          p_utm_source?: string
        }
        Returns: boolean
      }
      record_legal_source_check: {
        Args: {
          p_expected_hash: string
          p_hash: string
          p_id: string
          p_summary: string
          p_text: string
        }
        Returns: boolean
      }
      request_is_client: { Args: Record<PropertyKey, never>; Returns: boolean }
    }
    Enums: {
      account_type: "tenant" | "landlord" | "admin"
      maintenance_status: "reported" | "in_progress" | "resolved" | "cancelled"
      maintenance_urgency: "low" | "medium" | "high" | "emergency"
      notification_type:
        | "application_received"
        | "application_accepted"
        | "application_declined"
        | "lease_issued"
        | "lease_signed_by_tenant"
        | "lease_counter_signed"
        | "property_let_agreed"
        | "receipt_logged"
        | "receipt_confirmed"
        | "deposit_protected"
        | "deposit_deadline_approaching"
        | "inventory_submitted"
        | "inventory_approved"
        | "maintenance_reported"
        | "maintenance_updated"
        | "maintenance_resolved"
        | "rent_due_reminder"
        | "rent_overdue"
        | "identity_verified"
        | "identity_verification_failed"
        | "certificate_expiring"
        | "certificate_expired"
        | "notice_served"
        | "notice_acknowledged"
        | "final_inspection_submitted"
        | "final_inspection_agreed"
        | "final_inspection_disputed"
        | "deposit_settlement_proposed"
        | "deposit_returned"
        | "tenancy_completed"
        | "application_withdrawn"
        | "application_reapplied"
        | "application_info_requested"
        | "tenancy_records_reminder"
        | "tenancy_information_notice_reminder"
        | "landlord_registration_reminder"
      share_status:
        | "pending"
        | "reviewed"
        | "accepted"
        | "withdrawn"
        | "declined"
      verification_status:
        | "unverified"
        | "pending"
        | "verified"
        | "failed"
        | "self_certified"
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
      account_type: ["tenant", "landlord", "admin"],
      maintenance_status: ["reported", "in_progress", "resolved", "cancelled"],
      maintenance_urgency: ["low", "medium", "high", "emergency"],
      notification_type: [
        "application_received",
        "application_accepted",
        "application_declined",
        "lease_issued",
        "lease_signed_by_tenant",
        "lease_counter_signed",
        "property_let_agreed",
        "receipt_logged",
        "receipt_confirmed",
        "deposit_protected",
        "deposit_deadline_approaching",
        "inventory_submitted",
        "inventory_approved",
        "maintenance_reported",
        "maintenance_updated",
        "maintenance_resolved",
        "rent_due_reminder",
        "rent_overdue",
        "identity_verified",
        "identity_verification_failed",
        "certificate_expiring",
        "certificate_expired",
        "notice_served",
        "notice_acknowledged",
        "final_inspection_submitted",
        "final_inspection_agreed",
        "final_inspection_disputed",
        "deposit_settlement_proposed",
        "deposit_returned",
        "tenancy_completed",
        "application_withdrawn",
        "application_reapplied",
        "application_info_requested",
        "tenancy_records_reminder",
        "tenancy_information_notice_reminder",
        "landlord_registration_reminder",
      ],
      share_status: [
        "pending",
        "reviewed",
        "accepted",
        "withdrawn",
        "declined",
      ],
      verification_status: [
        "unverified",
        "pending",
        "verified",
        "failed",
        "self_certified",
      ],
    },
  },
} as const
