import Link from "next/link";
import { SESv2Client, PutSuppressedDestinationCommand } from "@aws-sdk/client-sesv2";

interface UnsubscribePageProps {
  searchParams: Promise<{
    recipient_id?: string;
  }>;
}

export default async function UnsubscribePage({
  searchParams,
}: UnsubscribePageProps) {
  const params = await searchParams;
  const recipientId = params.recipient_id || "";

  let emailAddress = "";
  if (recipientId) {
    try {
      // Decode base64url recipient_id
      emailAddress = Buffer.from(recipientId, "base64url").toString("utf-8");

      // Add the email to the AWS SES Account-Level Suppression List
      const client = new SESv2Client({ region: process.env.AWS_REGION || "us-east-1" });
      await client.send(
        new PutSuppressedDestinationCommand({
          EmailAddress: emailAddress,
          Reason: "COMPLAINT",
        }),
      );
      console.log(`[Suppression List] Successfully added ${emailAddress} via GET Unsubscribe UI Page.`);
    } catch (e) {
      console.error("Failed to decode email address or suppress user", e);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4 dark:bg-zinc-950">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-xl dark:border-zinc-800 dark:bg-zinc-900 text-center">
        {/* Unsubscribe Success Icon */}
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-500 dark:bg-emerald-950/30 dark:text-emerald-400">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="h-8 w-8"
          >
            <title>Success Checkmark</title>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Unsubscribed Successfully
        </h1>

        <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
          You have been successfully removed from our mailing list. We are sorry
          to see you go!
        </p>

        {emailAddress && (
          <div className="mt-6 rounded-lg bg-zinc-50 px-4 py-3 text-xs font-mono text-zinc-600 dark:bg-zinc-800/50 dark:text-zinc-400">
            Unsubscribed email:{" "}
            <span className="font-semibold text-zinc-800 dark:text-zinc-200">
              {emailAddress}
            </span>
          </div>
        )}

        <div className="mt-8">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-all hover:bg-zinc-800 active:scale-95 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Return to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
