# AWS SES Unsubscribe Form (Next.js & TanStack Form)

This is a high-fidelity implementation showcasing how to send emails via **Amazon Simple Email Service (SES) v2** featuring automated and custom unsubscribe headers in **Next.js** using **TanStack Form**.

---

## ✨ Features Added

1. **Dashboard UI (`src/app/page.tsx`)**:
   - Sleek dashboard built with **TailwindCSS v4** and **Geist Sans/Mono** typography.
   - Fully interactive form powered by **TanStack Form** featuring client-side real-time validation and focus states.
   - Dynamic selectors for choosing the Unsubscribe Method (**Custom RFC-8058 One-Click** vs **AWS Automated Contact List**).
   - **SES Payload Inspector**: Renders a formatted JSON block containing the exact request payload sent to the Amazon SES v2 Client.
   - **Simulated Mode Indicator**: Automatically detects if you do not have AWS credentials configured, displaying a warnings box and outputting the mock payload so you can test form behaviors without AWS access.

2. **Server Action (`src/app/actions.ts`)**:
   - Executes the email send securely server-side.
   - Dynamically resolves your site host using `next/headers` to construct accurate absolute unsubscribe paths.
   - Handles on-demand creation of AWS Contact Lists and Topics (`TanStackFormNewsletter` / `General`) when utilizing the automated method.

3. **Background Unsubscribe API Handler (`src/app/api/unsubscribe/route.ts`)**:
   - Implements an HTTP `POST` handler conforming to **RFC-8058 One-Click Unsubscribe** specifications (used by Gmail/Yahoo).
   - Redirects simple browser `GET` requests to a beautiful, user-facing landing page.

4. **Landing Confirmation Page (`src/app/unsubscribe/page.tsx`)**:
   - Elegant confirmation page displaying a green success token, friendly messages, and a dynamic base64url email decoder showing the exact unsubscribed address.

---

## 🚀 Getting Started

### 1. Install Dependencies

You're using Bun in this project, so install dependencies by running:
```bash
bun install
```

### 2. Run the Development Server

Start the development server:
```bash
bun dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to inspect the application.

---

## 🔑 AWS Credentials (Optional)

To execute real emails via Amazon SES, populate your credentials inside a `.env.local` file at the root of the `test-unsub` directory:

```env
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key_id
AWS_SECRET_ACCESS_KEY=your_secret_access_key
```

*Note: If these environment variables are missing, the application will gracefully run in **Simulated Mode** and output the built payload directly in the UI.*

---

## 🔍 Verification Flow

1. **Manual Unsubscribe Link (`GET`)**:
   - Submit the form on the home dashboard.
   - Inside the Inspector or your inbox, click the generated link. It will open `http://localhost:3000/unsubscribe?recipient_id=<hash>` and display the success card.
2. **One-Click Email Client Header (`POST`)**:
   - Email clients support unsubscribe buttons using HTTP POST requests. 
   - You can test your Route Handler by clicking the **"Trigger one-click unsub (POST)"** button on the dashboard. It will issue a background request to the `/api/unsubscribe` route and alert the response.
