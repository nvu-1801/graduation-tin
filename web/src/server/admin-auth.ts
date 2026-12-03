import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface AdminContext {
  supabase: SupabaseClient | null;
  user: User | null;
  isAdmin: boolean;
  error: string | null;
}

export async function getAdminContext(): Promise<AdminContext> {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return { supabase, user: null, isAdmin: false, error: null };
    }

    const { data, error } = await supabase.rpc("am_i_admin");
    if (error) {
      return {
        supabase,
        user,
        isAdmin: false,
        error:
          "Không kiểm tra được quyền admin. Hãy chạy migration và cấp UUID admin.",
      };
    }

    return { supabase, user, isAdmin: data === true, error: null };
  } catch (error) {
    return {
      supabase: null,
      user: null,
      isAdmin: false,
      error:
        error instanceof Error
          ? error.message
          : "Supabase chưa được cấu hình.",
    };
  }
}

export async function requireAdmin(): Promise<{
  supabase: SupabaseClient;
  userId: string;
}> {
  const context = await getAdminContext();
  if (!context.supabase || !context.user || !context.isAdmin) {
    throw new Error("UNAUTHORIZED_ADMIN");
  }
  return { supabase: context.supabase, userId: context.user.id };
}
