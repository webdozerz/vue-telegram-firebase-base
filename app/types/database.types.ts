export type Json
  = | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: '14.1'
  }
  public: {
    Tables: {
      comments: {
        Row: {
          content: string
          created_at: string | null
          id: string
          parent_id: string | null
          project_id: number
          updated_at: string | null
          user_id: number
        }
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          parent_id?: string | null
          project_id: number
          updated_at?: string | null
          user_id: number
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          parent_id?: string | null
          project_id?: number
          updated_at?: string | null
          user_id?: number
        }
        Relationships: [
          {
            foreignKeyName: 'comments_parent_id_fkey'
            columns: ['parent_id']
            isOneToOne: false
            referencedRelation: 'comments'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'comments_project_id_fkey'
            columns: ['project_id']
            isOneToOne: false
            referencedRelation: 'projects'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'comments_project_id_fkey'
            columns: ['project_id']
            isOneToOne: false
            referencedRelation: 'projects_with_authors'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'comments_project_id_fkey'
            columns: ['project_id']
            isOneToOne: false
            referencedRelation: 'recent_projects'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'comments_project_id_fkey'
            columns: ['project_id']
            isOneToOne: false
            referencedRelation: 'top_projects'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'comments_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'users'
            referencedColumns: ['id']
          }
        ]
      }
      likes: {
        Row: {
          created_at: string | null
          id: string
          project_id: number
          user_id: number
        }
        Insert: {
          created_at?: string | null
          id?: string
          project_id: number
          user_id: number
        }
        Update: {
          created_at?: string | null
          id?: string
          project_id?: number
          user_id?: number
        }
        Relationships: [
          {
            foreignKeyName: 'likes_project_id_fkey'
            columns: ['project_id']
            isOneToOne: false
            referencedRelation: 'projects'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'likes_project_id_fkey'
            columns: ['project_id']
            isOneToOne: false
            referencedRelation: 'projects_with_authors'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'likes_project_id_fkey'
            columns: ['project_id']
            isOneToOne: false
            referencedRelation: 'recent_projects'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'likes_project_id_fkey'
            columns: ['project_id']
            isOneToOne: false
            referencedRelation: 'top_projects'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'likes_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'users'
            referencedColumns: ['id']
          }
        ]
      }
      projects: {
        Row: {
          created_at: string
          demo_url: string | null
          description: string | null
          id: number
          owner_id: number | null
          repo_url: string | null
          score_avg: number | null
          score_count: number | null
          tags: Json | null
          title: string | null
        }
        Insert: {
          created_at?: string
          demo_url?: string | null
          description?: string | null
          id?: number
          owner_id?: number | null
          repo_url?: string | null
          score_avg?: number | null
          score_count?: number | null
          tags?: Json | null
          title?: string | null
        }
        Update: {
          created_at?: string
          demo_url?: string | null
          description?: string | null
          id?: number
          owner_id?: number | null
          repo_url?: string | null
          score_avg?: number | null
          score_count?: number | null
          tags?: Json | null
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'projects_owner_id_fkey'
            columns: ['owner_id']
            isOneToOne: false
            referencedRelation: 'users'
            referencedColumns: ['id']
          }
        ]
      }
      ratings: {
        Row: {
          comment: string | null
          created_at: string
          id: number
          project_id: number | null
          score: number | null
          user_id: number | null
        }
        Insert: {
          comment?: string | null
          created_at?: string
          id?: number
          project_id?: number | null
          score?: number | null
          user_id?: number | null
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: number
          project_id?: number | null
          score?: number | null
          user_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: 'ratings_project_id_fkey'
            columns: ['project_id']
            isOneToOne: false
            referencedRelation: 'projects'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'ratings_project_id_fkey'
            columns: ['project_id']
            isOneToOne: false
            referencedRelation: 'projects_with_authors'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'ratings_project_id_fkey'
            columns: ['project_id']
            isOneToOne: false
            referencedRelation: 'recent_projects'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'ratings_project_id_fkey'
            columns: ['project_id']
            isOneToOne: false
            referencedRelation: 'top_projects'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'ratings_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'users'
            referencedColumns: ['id']
          }
        ]
      }
      user_sessions: {
        Row: {
          created_at: string | null
          expires_at: string
          id: string
          last_active: string | null
          session_token: string | null
          telegram_init_data_hash: string | null
          user_id: number | null
        }
        Insert: {
          created_at?: string | null
          expires_at: string
          id?: string
          last_active?: string | null
          session_token?: string | null
          telegram_init_data_hash?: string | null
          user_id?: number | null
        }
        Update: {
          created_at?: string | null
          expires_at?: string
          id?: string
          last_active?: string | null
          session_token?: string | null
          telegram_init_data_hash?: string | null
          user_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: 'user_sessions_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'users'
            referencedColumns: ['id']
          }
        ]
      }
      users: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string
          display_name: string | null
          id: number
          tech_stack: Json | null
          telegram_id: string
          username: string | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string | null
          id?: number
          tech_stack?: Json | null
          telegram_id: string
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string | null
          id?: number
          tech_stack?: Json | null
          telegram_id?: string
          username?: string | null
        }
        Relationships: []
      }
      views: {
        Row: {
          id: string
          ip_hash: string | null
          project_id: number
          user_id: number | null
          viewed_at: string | null
        }
        Insert: {
          id?: string
          ip_hash?: string | null
          project_id: number
          user_id?: number | null
          viewed_at?: string | null
        }
        Update: {
          id?: string
          ip_hash?: string | null
          project_id?: number
          user_id?: number | null
          viewed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'views_project_id_fkey'
            columns: ['project_id']
            isOneToOne: false
            referencedRelation: 'projects'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'views_project_id_fkey'
            columns: ['project_id']
            isOneToOne: false
            referencedRelation: 'projects_with_authors'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'views_project_id_fkey'
            columns: ['project_id']
            isOneToOne: false
            referencedRelation: 'recent_projects'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'views_project_id_fkey'
            columns: ['project_id']
            isOneToOne: false
            referencedRelation: 'top_projects'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'views_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'users'
            referencedColumns: ['id']
          }
        ]
      }
    }
    Views: {
      projects_with_authors: {
        Row: {
          author_avatar: string | null
          author_display_name: string | null
          author_tech_stack: Json | null
          author_username: string | null
          created_at: string | null
          demo_url: string | null
          description: string | null
          id: number | null
          owner_id: number | null
          repo_url: string | null
          score_avg: number | null
          score_count: number | null
          tags: Json | null
          title: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'projects_owner_id_fkey'
            columns: ['owner_id']
            isOneToOne: false
            referencedRelation: 'users'
            referencedColumns: ['id']
          }
        ]
      }
      recent_projects: {
        Row: {
          author_display_name: string | null
          author_username: string | null
          created_at: string | null
          demo_url: string | null
          description: string | null
          hours_ago: number | null
          id: number | null
          owner_id: number | null
          repo_url: string | null
          score_avg: number | null
          score_count: number | null
          tags: Json | null
          title: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'projects_owner_id_fkey'
            columns: ['owner_id']
            isOneToOne: false
            referencedRelation: 'users'
            referencedColumns: ['id']
          }
        ]
      }
      top_projects: {
        Row: {
          author_display_name: string | null
          author_username: string | null
          created_at: string | null
          demo_url: string | null
          description: string | null
          id: number | null
          owner_id: number | null
          repo_url: string | null
          score_avg: number | null
          score_count: number | null
          score_total: number | null
          tags: Json | null
          title: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'projects_owner_id_fkey'
            columns: ['owner_id']
            isOneToOne: false
            referencedRelation: 'users'
            referencedColumns: ['id']
          }
        ]
      }
    }
    Functions: {
      is_telegram_user_owner: {
        Args: { target_user_id: string, user_telegram_id: string }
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

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
  | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
  | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
      & DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never = never
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    & DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R
    }
      ? R
      : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables']
    & DefaultSchema['Views'])
    ? (DefaultSchema['Tables']
      & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
        ? R
        : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
  | keyof DefaultSchema['Tables']
  | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
    Insert: infer I
  }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
  | keyof DefaultSchema['Tables']
  | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
    Update: infer U
  }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
  | keyof DefaultSchema['Enums']
  | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never = never
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
  | keyof DefaultSchema['CompositeTypes']
  | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never = never
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {}
  }
} as const
