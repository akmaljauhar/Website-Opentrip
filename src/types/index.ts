/**
 * types — the shape of rows in the Supabase tables (column names as in the database).
 */
export type EventStatus = 'draft' | 'open' | 'past'

/**
 * Fields marked "005" come from supabase/migrations/005_event_details_fields.sql.
 * They are optional here because the database may not have them yet.
 */
export interface Event {
  id: string
  title: string
  slug: string
  description: string
  event_location: string
  poster_url: string | null
  thumbnail_url: string | null
  banner_url: string | null
  google_form_url: string | null
  status: EventStatus
  created_at: string
  updated_at: string
  /** 005 */ artist_name?: string
  /** 005 */ registration_deadline?: string | null
  /** 005 */ is_full?: boolean
  /** 005 */ includes?: string[]
  /** 005 */ notes?: string
}

export interface EventDate {
  id: string
  event_id: string
  event_date: string
  created_at: string
}

export interface EventRoute {
  id: string
  event_id: string
  city: string
  price: number
  price_max: number | null
  meeting_point: string
  created_at: string
  /** 005 */ departure_time?: string
  /** 005 */ is_full?: boolean
  /** 005 */ sort_order?: number
}

export interface EventDocumentation {
  id: string
  event_id: string
  image_url: string
  caption: string | null
  display_order: number
  created_at: string
}

export interface EventWithDetails extends Event {
  event_dates: EventDate[]
  event_routes: EventRoute[]
  event_documentation: EventDocumentation[]
}
