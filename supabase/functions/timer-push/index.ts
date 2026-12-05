
import { createClient } from "npm:@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get(
  "SUPABASE_SERVICE_ROLE_KEY",
)!;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, apikey, x-client-info, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function response(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

function isUUID(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      value,
    )
  );
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return response({ error: "Method not allowed" }, 405);
  }

  try {
    // 1. Authenticate the requesting user.
    const authHeader = req.headers.get("Authorization");

    if (!authHeader?.startsWith("Bearer ")) {
      return response({ error: "Authentication required" }, 401);
    }

    const token = authHeader.replace("Bearer ", "");

    const authClient = createClient(
      SUPABASE_URL,
      SUPABASE_ANON_KEY,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      },
    );

    const {
      data: { user },
      error: authError,
    } = await authClient.auth.getUser(token);

    if (authError || !user) {
      return response({ error: "Invalid authentication" }, 401);
    }

    // 2. Create a trusted server-side client.
    const admin = createClient(
      SUPABASE_URL,
      SUPABASE_SERVICE_ROLE_KEY,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      },
    );

    const body = await req.json();

    const {
      action,
      timer_session_id,
      scheduled_for,
      title,
      body: notificationBody,
    } = body;

    if (!isUUID(timer_session_id)) {
      return response({ error: "Invalid timer session ID" }, 400);
    }

    // 3. Schedule a notification.
    if (action === "schedule") {
      const scheduledDate = new Date(scheduled_for);

      if (
        !scheduled_for ||
        Number.isNaN(scheduledDate.getTime()) ||
        scheduledDate.getTime() <= Date.now()
      ) {
        return response(
          { error: "A valid future scheduled time is required" },
          400,
        );
      }

      const safeTitle =
        typeof title === "string" && title.trim()
          ? title.trim().slice(0, 120)
          : "DAYNIX Timer";

      const safeBody =
        typeof notificationBody === "string" &&
        notificationBody.trim()
          ? notificationBody.trim().slice(0, 300)
          : "Your timer has finished!";

      // Remove any previous schedule for this timer session.
      const { error: deleteError } = await admin
        .from("timer_push_schedules")
        .delete()
        .eq("user_id", user.id)
        .eq("timer_session_id", timer_session_id);

      if (deleteError) {
        console.error("Previous schedule cleanup failed:", deleteError);
        return response(
          { error: "Could not prepare timer schedule" },
          500,
        );
      }

      // Insert the new schedule.
      const { data, error } = await admin
        .from("timer_push_schedules")
        .insert({
          user_id: user.id,
          timer_session_id,
          scheduled_for: scheduledDate.toISOString(),
          status: "pending",
          payload: {
            title: safeTitle,
            body: safeBody,
          },
        })
        .select("id, scheduled_for, status")
        .single();

      if (error) {
        console.error("Schedule creation failed:", error);
        return response(
          { error: "Could not schedule timer notification" },
          500,
        );
      }

      return response({
        success: true,
        message: "Timer notification scheduled",
        schedule: data,
      });
    }

    // 4. Cancel a scheduled notification.
    if (action === "cancel") {
      const { error } = await admin
        .from("timer_push_schedules")
        .delete()
        .eq("user_id", user.id)
        .eq("timer_session_id", timer_session_id);

      if (error) {
        console.error("Schedule cancellation failed:", error);
        return response(
          { error: "Could not cancel timer notification" },
          500,
        );
      }

      return response({
        success: true,
        message: "Timer notification cancelled",
      });
    }

    return response({ error: "Invalid action" }, 400);
  } catch (error) {
    console.error("timer-push error:", error);

    return response(
      { error: "An unexpected server error occurred" },
      500,
    );
  }
});
