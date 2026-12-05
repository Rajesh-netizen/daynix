
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const VAPID_PUBLIC_KEY = Deno.env.get("VAPID_PUBLIC_KEY")!;
const VAPID_PRIVATE_KEY = Deno.env.get("VAPID_PRIVATE_KEY")!;
const VAPID_SUBJECT = Deno.env.get("VAPID_SUBJECT")!;

// Add this as a Supabase Edge Function secret.
// Cron must send the same value in x-timer-push-secret.
const PROCESSOR_SECRET = Deno.env.get("TIMER_PUSH_PROCESSOR_SECRET")!;

const supabase = createClient(
  SUPABASE_URL,
  SERVICE_ROLE_KEY,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  },
);

webpush.setVapidDetails(
  VAPID_SUBJECT,
  VAPID_PUBLIC_KEY,
  VAPID_PRIVATE_KEY,
);

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  if (!PROCESSOR_SECRET) {
    console.error("TIMER_PUSH_PROCESSOR_SECRET is missing");
    return jsonResponse({ error: "Processor is not configured" }, 500);
  }

  const suppliedSecret = req.headers.get("x-timer-push-secret");

  if (suppliedSecret !== PROCESSOR_SECRET) {
    return jsonResponse({ error: "Unauthorized" }, 401);
  }

  try {
    // Atomically claim due schedules.
    const { data: schedules, error: claimError } = await supabase
      .rpc("claim_due_timer_push_schedules", {
        p_limit: 50,
      });

    if (claimError) {
      console.error("Schedule claim failed:", claimError);
      return jsonResponse({ error: "Could not claim schedules" }, 500);
    }

    let sent = 0;
    let failed = 0;
    let skipped = 0;

    for (const schedule of schedules ?? []) {
      try {
        const { data: subscriptions, error: subscriptionError } =
          await supabase
            .from("push_subscriptions")
            .select("id, endpoint, p256dh, auth, expiration_time")
            .eq("user_id", schedule.user_id);

        if (subscriptionError) {
          throw subscriptionError;
        }

        if (!subscriptions?.length) {
          await supabase
            .from("timer_push_schedules")
            .update({
              status: "failed",
              last_error: "No push subscriptions found",
              processing_started_at: null,
            })
            .eq("id", schedule.id);

          skipped++;
          continue;
        }

        const title =
          typeof schedule.payload?.title === "string"
            ? schedule.payload.title
            : "DAYNIX Timer";

        const message =
          typeof schedule.payload?.body === "string"
            ? schedule.payload.body
            : "Your timer has finished!";

        const notificationPayload = JSON.stringify({
          title,
          body: message,
          tag: `daynix-timer-${schedule.timer_session_id}`,
          data: {
            url: "/",
            timerSessionId: schedule.timer_session_id,
          },
        });

        let delivered = 0;
        const deliveryErrors: string[] = [];

        for (const subscription of subscriptions) {
          try {
            await webpush.sendNotification(
              {
                endpoint: subscription.endpoint,
                expirationTime: subscription.expiration_time,
                keys: {
                  p256dh: subscription.p256dh,
                  auth: subscription.auth,
                },
              },
              notificationPayload,
              {
                TTL: 60 * 60,
              },
            );

            delivered++;
          } catch (pushError) {
            const error = pushError as {
              statusCode?: number;
              message?: string;
            };

            console.error(
              "Push delivery failed:",
              subscription.id,
              error.message,
            );

            deliveryErrors.push(error.message ?? "Unknown push error");

            // Remove subscriptions that the push service says are gone.
            if (
              error.statusCode === 404 ||
              error.statusCode === 410
            ) {
              await supabase
                .from("push_subscriptions")
                .delete()
                .eq("id", subscription.id);
            }
          }
        }

        if (delivered > 0) {
          const { error: updateError } = await supabase
            .from("timer_push_schedules")
            .update({
              status: "sent",
              sent_at: new Date().toISOString(),
              processing_started_at: null,
              last_error:
                deliveryErrors.length > 0
                  ? `${deliveryErrors.length} subscription(s) failed`
                  : null,
            })
            .eq("id", schedule.id);

          if (updateError) throw updateError;

          sent++;
        } else {
          throw new Error(
            deliveryErrors.join("; ") || "All push deliveries failed",
          );
        }
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Unknown error";

        console.error("Schedule processing failed:", schedule.id, message);

        const attempts = schedule.attempts ?? 1;
        const permanentlyFailed = attempts >= 5;

        // Retry temporary failures with increasing delays.
        const retryDelayMinutes = Math.min(
          2 ** Math.max(attempts - 1, 0),
          30,
        );

        await supabase
          .from("timer_push_schedules")
          .update({
            status: permanentlyFailed ? "failed" : "pending",
            scheduled_for: permanentlyFailed
              ? schedule.scheduled_for
              : new Date(
                  Date.now() + retryDelayMinutes * 60 * 1000,
                ).toISOString(),
            processing_started_at: null,
            last_error: message.slice(0, 1000),
          })
          .eq("id", schedule.id);

        failed++;
      }
    }

    return jsonResponse({
      success: true,
      processed: schedules?.length ?? 0,
      sent,
      failed,
      skipped,
    });
  } catch (error) {
    console.error("Processor error:", error);

    return jsonResponse({
      error: "Unexpected processor error",
    }, 500);
  }
});
