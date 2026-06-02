"use server";

import {
  AlreadyExistsException,
  CreateContactListCommand,
  SESv2Client,
  SendEmailCommand,
  type SendEmailCommandInput,
} from "@aws-sdk/client-sesv2";
import { headers } from "next/headers";

// Helper to initialize the SESv2 Client
// It will attempt to load from environment variables automatically
function getSESClient() {
  const region = process.env.AWS_REGION || "us-east-1";

  // Return client if access keys are present, or let SDK fall back to environment/IAM role
  return new SESv2Client({ region });
}

export type EmailFormState = {
  success: boolean;
  message: string;
  payload?: unknown;
  simulated?: boolean;
};

export async function sendSesEmailAction(
  _prevState: unknown,
  formData: FormData,
): Promise<EmailFormState> {
  const sender = formData.get("sender") as string;
  const recipient = formData.get("recipient") as string;
  const subject = formData.get("subject") as string;
  const body = formData.get("body") as string;
  const method = formData.get("method") as string; // 'automated' | 'custom'

  if (!sender || !recipient || !subject || !body) {
    return { success: false, message: "All fields are required." };
  }

  // Determine current host to build unsubscribe URLs dynamically
  const headersList = await headers();
  const host = headersList.get("host") || "localhost:3000";
  const protocol = host.includes("localhost") ? "http" : "https";
  const baseUrl = `${protocol}://${host}`;

  // Unique recipient identifier (e.g. hashed email or ID in real apps)
  const recipientId = Buffer.from(recipient).toString("base64url");
  const customUnsubscribeUrl = `${baseUrl}/unsubscribe?recipient_id=${recipientId}`;

  const hasCredentials =
    process.env.AWS_ACCESS_KEY_ID &&
    process.env.AWS_ACCESS_KEY_ID !== "YOUR_AWS_ACCESS_KEY_ID_HERE" &&
    process.env.AWS_SECRET_ACCESS_KEY &&
    process.env.AWS_SECRET_ACCESS_KEY !== "YOUR_AWS_SECRET_ACCESS_KEY_HERE";
  const client = getSESClient();

  let emailCommandInput: SendEmailCommandInput;

  if (method === "automated") {
    // 1. Automated (AWS managed Contact Lists & Topics)
    // Add the native contact list unsubscribe token to the body
    const unsubscribeLinkHtml = `<a href="{{amazonSESUnsubscribeUrl}}">unsubscribe here</a>`;
    const unsubscribeLinkText = `unsubscribe here: {{amazonSESUnsubscribeUrl}}`;

    emailCommandInput = {
      FromEmailAddress: sender,
      Destination: {
        ToAddresses: [recipient],
      },
      Content: {
        Simple: {
          Subject: { Data: subject },
          Body: {
            Html: {
              Data: `
                <html>
                  <body style="font-family: sans-serif; padding: 20px; line-height: 1.6; max-width: 600px; margin: 0 auto; color: #333;">
                    <div style="background-color: #fff; padding: 24px; border-radius: 8px; border: 1px solid #e4e4e7;">
                      <h2 style="color: #111; margin-top: 0; font-size: 20px; font-weight: 600;">${subject}</h2>
                      <div style="color: #3f3f46; font-size: 15px; margin: 16px 0;">
                        ${body.replace(/\n/g, "<br>")}
                      </div>
                      <hr style="border: 0; border-top: 1px solid #e4e4e7; margin: 24px 0;">
                      <p style="font-size: 12px; color: #71717a; text-align: center; margin: 0;">
                        This is a promotional email sent via our AWS SES integration.
                        <br>
                        If you no longer wish to receive these emails, you can ${unsubscribeLinkHtml} at any time.
                      </p>
                    </div>
                  </body>
                </html>
              `,
            },
            Text: {
              Data: `${body}\n\n---\nTo unsubscribe from these updates, please visit: ${unsubscribeLinkText}`,
            },
          },
        },
      },
      ListManagementOptions: {
        ContactListName: "TanStackFormNewsletter",
        TopicName: "General",
      },
    };
  } else {
    // 2. Custom Headers (RFC-8058 compliant custom headers)
    const unsubscribeLinkHtml = `<a href="${customUnsubscribeUrl}">unsubscribe here</a>`;
    const unsubscribeLinkText = `unsubscribe here: ${customUnsubscribeUrl}`;

    // Inject List-Unsubscribe & List-Unsubscribe-Post
    // Note: RFC-8058 One-Click requires List-Unsubscribe link to be wrapped in < >
    // The POST endpoint must match the GET endpoint but accept POST requests
    const postUrl = `${baseUrl}/api/unsubscribe?recipient_id=${recipientId}`;

    emailCommandInput = {
      FromEmailAddress: sender,
      Destination: {
        ToAddresses: [recipient],
      },
      Content: {
        Simple: {
          Subject: { Data: subject },
          Body: {
            Html: {
              Data: `
                <html>
                  <body style="font-family: sans-serif; padding: 20px; line-height: 1.6; max-width: 600px; margin: 0 auto; color: #333;">
                    <div style="background-color: #fff; padding: 24px; border-radius: 8px; border: 1px solid #e4e4e7;">
                      <h2 style="color: #111; margin-top: 0; font-size: 20px; font-weight: 600;">${subject}</h2>
                      <div style="color: #3f3f46; font-size: 15px; margin: 16px 0;">
                        ${body.replace(/\n/g, "<br>")}
                      </div>
                      <hr style="border: 0; border-top: 1px solid #e4e4e7; margin: 24px 0;">
                      <p style="font-size: 12px; color: #71717a; text-align: center; margin: 0;">
                        This email was sent via our custom RFC-8058 integration.
                        <br>
                        Changed your mind? Click here to ${unsubscribeLinkHtml}.
                      </p>
                    </div>
                  </body>
                </html>
              `,
            },
            Text: {
              Data: `${body}\n\n---\nTo unsubscribe, visit: ${unsubscribeLinkText}`,
            },
          },
          Headers: [
            {
              Name: "List-Unsubscribe",
              Value: `<${postUrl}>, <mailto:unsubscribe@yourdomain.com?subject=unsubscribe-${recipientId}>`,
            },
            {
              Name: "List-Unsubscribe-Post",
              Value: "List-Unsubscribe=One-Click",
            },
          ],
        },
      },
    };
  }

  // Attempt to execute AWS commands
  try {
    // In simulated mode if credentials are missing
    if (!hasCredentials) {
      console.log("No AWS Credentials detected. Running in SIMULATED mode.");
      return {
        success: true,
        message:
          "Email processed successfully (SIMULATION MODE: No AWS credentials set).",
        simulated: true,
        payload: emailCommandInput,
      };
    }

    // If using automated method, try to ensure the contact list exists
    if (method === "automated") {
      try {
        console.log("Ensuring Contact List 'TanStackFormNewsletter' exists...");
        await client.send(
          new CreateContactListCommand({
            ContactListName: "TanStackFormNewsletter",
            Topics: [
              {
                TopicName: "General",
                DisplayName: "General Updates",
                Description: "General newsletter form updates",
                DefaultSubscriptionStatus: "OPT_IN",
              },
            ],
          }),
        );
        console.log("Created Contact List 'TanStackFormNewsletter'.");
      } catch (err) {
        if (
          err instanceof AlreadyExistsException ||
          (err as { name?: string }).name === "AlreadyExistsException"
        ) {
          console.log("Contact List 'TanStackFormNewsletter' already exists.");
        } else {
          console.error("Error creating contact list:", err);
          // Don't crash; let the email attempt proceed
        }
      }
    }

    const response = await client.send(new SendEmailCommand(emailCommandInput));
    console.log(
      "AWS SES sent email successfully! Message ID:",
      response.MessageId,
    );

    return {
      success: true,
      message: `Email sent successfully! AWS SES Message ID: ${response.MessageId}`,
      simulated: false,
      payload: emailCommandInput,
    };
  } catch (error) {
    console.error("AWS SES sending error:", error);
    const err = error as Error;
    return {
      success: false,
      message: `AWS SES sending failed: ${err.message}. (We have returned the constructed payload below so you can inspect it).`,
      payload: emailCommandInput,
    };
  }
}
