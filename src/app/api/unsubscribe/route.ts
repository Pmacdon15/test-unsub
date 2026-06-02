import { type NextRequest, NextResponse } from "next/server";
import { SESv2Client, PutSuppressedDestinationCommand } from "@aws-sdk/client-sesv2";

/**
 * Handle POST request for RFC-8058 One-Click Unsubscribe.
 *
 * Gmail and Yahoo will hit this URL with an HTTP POST request
 * containing query parameters or urlencoded form values in the body.
 *
 * RFC-8058 mandates that:
 * 1. The POST request contains the parameter in the body (e.g. List-Unsubscribe=One-Click).
 * 2. The server must handle this request without requiring additional user action.
 * 3. It should return an HTTP 200 OK.
 */
export async function POST(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const recipientId = searchParams.get("recipient_id");

  if (!recipientId) {
    return new NextResponse("Error: Missing recipient_id query parameter", {
      status: 400,
    });
  }

  try {
    // Decode recipient email for tracking/logging purposes
    const emailAddress = Buffer.from(recipientId, "base64url").toString(
      "utf-8",
    );

    // In a real application, you would update your PostgreSQL, MongoDB, or MySQL database here
    // e.g. await db.newsletter_subs.update({ email: emailAddress }, { status: 'unsubscribed' });
    console.log(
      `[RFC-8058 One-Click Unsubscribe SUCCESS] Recipient ID: ${recipientId}, Email Address: ${emailAddress}`,
    );

    // Add the email to the AWS SES Account-Level Suppression List
    const client = new SESv2Client({ region: process.env.AWS_REGION || "us-east-1" });
    await client.send(
      new PutSuppressedDestinationCommand({
        EmailAddress: emailAddress,
        Reason: "COMPLAINT",
      }),
    );
    console.log(`[Suppression List] Successfully added ${emailAddress} to SES Account Suppression List.`);

    // Return a clean 200 OK text response
    return new NextResponse("Unsubscribe successful", {
      status: 200,
      headers: {
        "Content-Type": "text/plain",
      },
    });
  } catch (error) {
    console.error("Error processing One-Click Unsubscribe:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

/**
 * Fallback GET request to redirect or show unsubscribe message.
 * (Though GET queries are primarily designed to land on the /unsubscribe page directly)
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const recipientId = searchParams.get("recipient_id");

  // Simply redirect GET requests to the beautiful React Unsubscribe UI page
  const redirectUrl = new URL(
    `/unsubscribe?recipient_id=${recipientId || ""}`,
    req.url,
  );
  return NextResponse.redirect(redirectUrl);
}
