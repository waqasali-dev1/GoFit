// Pass a server-only service-role client and the user verified by Supabase Auth.
export async function hasAiAccess(admin, user) {
  if (!user?.id) return false;
  const { data, error } = await admin
    .schema("public")
    .from("ai_access_requests")
    .select("user_id")
    .eq("user_id", user.id)
    .not("approved_at", "is", null)
    .limit(1);

  // Let the handler's unavailable path handle database failures.
  if (error) throw error;
  return data?.[0]?.user_id === user.id;
}
