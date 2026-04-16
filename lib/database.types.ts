export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          username: string
          avatar_url: string | null
          bio: string | null
          onboarding_completed: boolean
          interests_primary: string[]
          interests_explore: string[]
          created_at: string
        }
        Insert: {
          id: string
          username: string
          avatar_url?: string | null
          bio?: string | null
          onboarding_completed?: boolean
          interests_primary?: string[]
          interests_explore?: string[]
          created_at?: string
        }
        Update: {
          username?: string
          avatar_url?: string | null
          bio?: string | null
          onboarding_completed?: boolean
          interests_primary?: string[]
          interests_explore?: string[]
        }
      }
      skills: {
        Row: {
          id: string
          slug: string
          name: string
          color: string | null
          created_at: string
        }
        Insert: {
          id?: string
          slug: string
          name: string
          color?: string | null
          created_at?: string
        }
        Update: {
          slug?: string
          name?: string
          color?: string | null
        }
      }
      videos: {
        Row: {
          id: string
          user_id: string
          caption: string
          video_path: string
          thumb_path: string | null
          duration_sec: number | null
          status: 'processing' | 'ready' | 'failed'
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          caption: string
          video_path: string
          thumb_path?: string | null
          duration_sec?: number | null
          status?: 'processing' | 'ready' | 'failed'
          created_at?: string
        }
        Update: {
          caption?: string
          video_path?: string
          thumb_path?: string | null
          duration_sec?: number | null
          status?: 'processing' | 'ready' | 'failed'
        }
      }
      video_skills: {
        Row: {
          video_id: string
          skill_id: string
          created_at: string
        }
        Insert: {
          video_id: string
          skill_id: string
          created_at?: string
        }
        Update: {
          video_id?: string
          skill_id?: string
        }
      }
      likes: {
        Row: {
          user_id: string
          video_id: string
          created_at: string
        }
        Insert: {
          user_id: string
          video_id: string
          created_at?: string
        }
        Update: never
      }
      follows: {
        Row: {
          follower_id: string
          following_id: string
          created_at: string
        }
        Insert: {
          follower_id: string
          following_id: string
          created_at?: string
        }
        Update: never
      }
      saves: {
        Row: {
          user_id: string
          video_id: string
          created_at: string
        }
        Insert: {
          user_id: string
          video_id: string
          created_at?: string
        }
        Update: never
      }
      comments: {
        Row: {
          id: string
          user_id: string
          video_id: string
          body: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          video_id: string
          body: string
          created_at?: string
        }
        Update: {
          body?: string
        }
      }
      learning_sessions: {
        Row: {
          id: string
          user_id: string
          skill_id: string
          minutes: number
          note: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          skill_id: string
          minutes: number
          note?: string | null
          created_at?: string
        }
        Update: {
          skill_id?: string
          minutes?: number
          note?: string | null
        }
      }
    }
    Views: {
      feed_view: {
        Row: {
          video_id: string
          caption: string
          thumb_path: string | null
          created_at: string
          username: string
          skill_slugs: string[] | null
          likes_count: number | null
          comments_count: number | null
          video_path: string | null
        }
      }
    }
    Functions: {
      current_streak: {
        Args: {
          target_user_id: string
        }
        Returns: number
      }
      resolve_skill_ids: {
        Args: {
          p_slugs: string[]
        }
        Returns: {
          id: string
          slug: string
        }[]
      }
    }
  }
}

