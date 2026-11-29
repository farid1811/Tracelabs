import { NextResponse } from "next/server";
import { Resend } from "resend";
import { contactFormSchema } from "@/types";
import { SITE_CONFIG } from "@/lib/constants";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // 1. Zod validation
    const validationResult = contactFormSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          delivered: false,
          message: "Please check the highlighted fields and try again.",
          errors: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const {
      fullName,
      email,
      companyName,
      service,
      budget,
      timeline,
      message,
      websiteUrl,
    } = validationResult.data;

    // 2. Anti-spam honeypot check
    if (websiteUrl && websiteUrl.length > 0) {
      return NextResponse.json({
        success: true,
        delivered: true,
        message: "Inquiry processed.",
      });
    }

    // 3. Resend integration check
    const resendApiKey = process.env.RESEND_API_KEY;
    const receiverEmail =
      process.env.CONTACT_RECEIVER_EMAIL || SITE_CONFIG.contactEmail;

    if (!resendApiKey) {
      // Do not falsely claim email delivery when RESEND_API_KEY is unconfigured
      return NextResponse.json(
        {
          success: false,
          isConfigured: false,
          delivered: false,
          message: `Automated email delivery is not configured in this environment. Please use the direct email button to send your inquiry to ${SITE_CONFIG.contactEmail}.`,
        },
        { status: 503 }
      );
    }

    // 4. Send email via Resend
    const resend = new Resend(resendApiKey);

    const safeName = escapeHtml(fullName);
    const safeEmail = escapeHtml(email);
    const safeCompany = escapeHtml(companyName || "Not provided");
    const safeService = escapeHtml(service);
    const safeBudget = escapeHtml(budget || "Not specified");
    const safeTimeline = escapeHtml(timeline || "Not specified");
    const safeMessage = escapeHtml(message);

    const { data: emailData, error: emailError } = await resend.emails.send({
      from: "TRACE Labs Inquiries <onboarding@resend.dev>",
      to: [receiverEmail],
      replyTo: email,
      subject: `[Project Inquiry] ${service} — ${fullName}`,
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F4F7FB; color: #101828; padding: 24px; margin: 0; }
              .container { max-width: 600px; margin: 0 auto; background-color: #FFFFFF; border: 1px solid #DCE4EE; border-top: 4px solid #16B8D4; border-radius: 12px; padding: 32px; }
              h1 { color: #101828; font-size: 22px; margin-top: 0; margin-bottom: 20px; }
              .field { margin-bottom: 14px; border-bottom: 1px solid #E2E8F0; padding-bottom: 12px; }
              .label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #64748B; margin-bottom: 4px; font-weight: 600; }
              .value { font-size: 15px; color: #101828; font-weight: 500; }
              .message-box { background-color: #F4F7FB; border: 1px solid #DCE4EE; border-radius: 8px; padding: 16px; margin-top: 8px; white-space: pre-wrap; font-size: 14px; color: #101828; line-height: 1.6; }
              .footer { margin-top: 24px; font-size: 12px; color: #64748B; text-align: center; }
            </style>
          </head>
          <body>
            <div class="container">
              <h1>New Project Inquiry — TRACE Labs</h1>

              <div class="field">
                <div class="label">Name</div>
                <div class="value">${safeName}</div>
              </div>

              <div class="field">
                <div class="label">Email</div>
                <div class="value"><a href="mailto:${safeEmail}" style="color: #0E7490;">${safeEmail}</a></div>
              </div>

              <div class="field">
                <div class="label">Company / Organization</div>
                <div class="value">${safeCompany}</div>
              </div>

              <div class="field">
                <div class="label">Service of Interest</div>
                <div class="value">${safeService}</div>
              </div>

              <div class="field">
                <div class="label">Budget Range</div>
                <div class="value">${safeBudget}</div>
              </div>

              <div class="field">
                <div class="label">Expected Timeline</div>
                <div class="value">${safeTimeline}</div>
              </div>

              <div class="field" style="border-bottom: none;">
                <div class="label">Project Description</div>
                <div class="message-box">${safeMessage}</div>
              </div>

              <div class="footer">
                Delivered via TRACE Labs Website (${new Date().toUTCString()})
              </div>
            </div>
          </body>
        </html>
      `,
    });

    if (emailError) {
      console.error("[Resend Error]:", emailError);
      return NextResponse.json(
        {
          success: false,
          isConfigured: true,
          delivered: false,
          message: `We could not deliver your inquiry right now. Please email us directly at ${SITE_CONFIG.contactEmail}.`,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      isConfigured: true,
      delivered: true,
      id: emailData?.id,
      message:
        "Thank you. Your inquiry has been delivered to our team, and we will review your requirements shortly.",
    });
  } catch (error) {
    console.error("[Contact API Error]:", error);
    return NextResponse.json(
      {
        success: false,
        delivered: false,
        message: `Something went wrong while processing your request. Please try again or email ${SITE_CONFIG.contactEmail}.`,
      },
      { status: 500 }
    );
  }
}
