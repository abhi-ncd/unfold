// Hand-maintained to match supabase/migrations. Regenerate with `supabase gen types typescript` if you prefer.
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
          plus_until: string | null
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
          plus_until?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          username?: string
          avatar_url?: string | null
          bio?: string | null
          onboarding_completed?: boolean
          interests_primary?: string[]
          interests_explore?: string[]
          plus_until?: string | null
          created_at?: string
        }
        Relationships: [
        ]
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
          id?: string
          slug?: string
          name?: string
          color?: string | null
          created_at?: string
        }
        Relationships: [
        ]
      }
      videos: {
        Row: {
          id: string
          user_id: string
          caption: string
          video_path: string
          thumb_path: string | null
          duration_sec: number | null
          status: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          caption?: string
          video_path: string
          thumb_path?: string | null
          duration_sec?: number | null
          status?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          caption?: string
          video_path?: string
          thumb_path?: string | null
          duration_sec?: number | null
          status?: string
          created_at?: string
        }
        Relationships: [
          { foreignKeyName: 'videos_user_id_fkey'; columns: ['user_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ]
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
          created_at?: string
        }
        Relationships: [
          { foreignKeyName: 'video_skills_video_id_fkey'; columns: ['video_id']; isOneToOne: false; referencedRelation: 'videos'; referencedColumns: ['id'] },
          { foreignKeyName: 'video_skills_skill_id_fkey'; columns: ['skill_id']; isOneToOne: false; referencedRelation: 'skills'; referencedColumns: ['id'] },
        ]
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
        Update: {
          user_id?: string
          video_id?: string
          created_at?: string
        }
        Relationships: [
          { foreignKeyName: 'likes_video_id_fkey'; columns: ['video_id']; isOneToOne: false; referencedRelation: 'videos'; referencedColumns: ['id'] },
        ]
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
        Update: {
          user_id?: string
          video_id?: string
          created_at?: string
        }
        Relationships: [
          { foreignKeyName: 'saves_video_id_fkey'; columns: ['video_id']; isOneToOne: false; referencedRelation: 'videos'; referencedColumns: ['id'] },
        ]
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
          id?: string
          user_id?: string
          video_id?: string
          body?: string
          created_at?: string
        }
        Relationships: [
          { foreignKeyName: 'comments_user_id_fkey'; columns: ['user_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
          { foreignKeyName: 'comments_video_id_fkey'; columns: ['video_id']; isOneToOne: false; referencedRelation: 'videos'; referencedColumns: ['id'] },
        ]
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
        Update: {
          follower_id?: string
          following_id?: string
          created_at?: string
        }
        Relationships: [
          { foreignKeyName: 'follows_follower_id_fkey'; columns: ['follower_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
          { foreignKeyName: 'follows_following_id_fkey'; columns: ['following_id']; isOneToOne: false; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ]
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
          id?: string
          user_id?: string
          skill_id?: string
          minutes?: number
          note?: string | null
          created_at?: string
        }
        Relationships: [
        ]
      }
      video_views: {
        Row: {
          id: string
          user_id: string
          video_id: string
          seconds: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          video_id: string
          seconds: number
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          video_id?: string
          seconds?: number
          created_at?: string
        }
        Relationships: [
          { foreignKeyName: 'video_views_video_id_fkey'; columns: ['video_id']; isOneToOne: false; referencedRelation: 'videos'; referencedColumns: ['id'] },
        ]
      }
      path_progress: {
        Row: {
          user_id: string
          path_id: string
          lesson_id: string
          completed_at: string
        }
        Insert: {
          user_id: string
          path_id: string
          lesson_id: string
          completed_at?: string
        }
        Update: {
          user_id?: string
          path_id?: string
          lesson_id?: string
          completed_at?: string
        }
        Relationships: [
        ]
      }
      certificates: {
        Row: {
          user_id: string
          path_id: string
          score: number
          code: string
          issued_at: string
        }
        Insert: {
          user_id: string
          path_id: string
          score: number
          code: string
          issued_at?: string
        }
        Update: {
          user_id?: string
          path_id?: string
          score?: number
          code?: string
          issued_at?: string
        }
        Relationships: [
        ]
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
          /** Added in migration 008; missing on older databases. */
          user_id?: string | null
          avatar_url?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      current_streak: { Args: { target_user_id: string }; Returns: number }
      resolve_skill_ids: { Args: { p_slugs: string[] }; Returns: { id: string; slug: string }[] }
    }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}
