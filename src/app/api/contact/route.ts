import { NextResponse } from "next/server";
import { Resend } from "resend";
import { contactFormSchema } from "@/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // 1. Zod Validation
    const validationResult = contactFormSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed. Please check the submitted fields.",
          errors: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { fullName, email, companyName, service, budget, message, websiteUrl } =
      validationResult.data;

    // 2. Anti-spam honeypot check
    if (websiteUrl && websiteUrl.length > 0) {
      // Silently discard spam bots
      return NextResponse.json({
        success: true,
        message: "Inquiry received successfully.",
      });
    }

    // 3. Resend Integration check
    const resendApiKey = process.env.RESEND_API_KEY;
    const receiverEmail = process.env.CONTACT_RECEIVER_EMAIL || "contact@tracelabs.dev";

    if (!resendApiKey) {
      // Resend API key is not yet configured by the operator
      // Log lead information securely to server telemetry for follow-up
      console.warn(
        `[TRACE Labs Lead Received - RESEND_API_KEY Missing]:\n` +
          `Name: ${fullName}\n` +
          `Email: ${email}\n` +
          `Company: ${companyName || "N/A"}\n` +
          `Service: ${service}\n` +
          `Budget: ${budget || "Not Specified"}\n` +
          `Message: ${message}\n` +
          `Timestamp: ${new Date().toISOString()}`
      );

      return NextResponse.json({
        success: true,
        isConfigured: false,
        message:
          "Thank you for contacting TRACE Labs. Your project details have been recorded. Our team will review your requirements and reach out within 24 hours.",
      });
    }

    // 4. Send email via Resend
    const resend = new Resend(resendApiKey);

    const { data: emailData, error: emailError } = await resend.emails.send({
      from: "TRACE Labs Inquiries <onboarding@resend.dev>",
      to: [receiverEmail],
      replyTo: email,
      subject: `[New Project Inquiry] ${service} - ${fullName}`,
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #080F1F; color: #F8FAFC; padding: 24px; margin: 0; }
              .container { max-width: 600px; margin: 0 auto; background-color: #0C172E; border: 1px solid #2563EB; border-radius: 12px; padding: 32px; }
              h1 { color: #60A5FA; font-size: 24px; margin-top: 0; }
              .field { margin-bottom: 16px; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 12px; }
              .label { font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #94A3B8; margin-bottom: 4px; }
              .value { font-size: 16px; color: #F8FAFC; font-weight: 500; }
              .message-box { background-color: #101C32; border-radius: 8px; padding: 16px; margin-top: 8px; white-space: pre-wrap; font-size: 15px; color: #E2E8F0; line-height: 1.6; }
              .footer { margin-top: 24px; font-size: 12px; color: #64748B; text-align: center; }
            </style>
          </head>
          <body>
            <div class="container">
              <h1>New Project Inquiry — TRACE Labs</h1>
              
              <div class="field">
                <div class="label">Client Name</div>
                <div class="value">${fullName}</div>
              </div>

              <div class="field">
                <div class="label">Email Address</div>
                <div class="value"><a href="mailto:${email}" style="color: #60A5FA;">${email}</a></div>
              </div>

              <div class="field">
                <div class="label">Company / Organization</div>
                <div class="value">${companyName || "N/A (Individual / Not Provided)"}</div>
              </div>

              <div class="field">
                <div class="label">Requested Service</div>
                <div class="value">${service}</div>
              </div>

              <div class="field">
                <div class="label">Estimated Budget</div>
                <div class="value">${budget || "Flexible / Not Specified"}</div>
              </div>

              <div class="field" style="border-bottom: none;">
                <div class="label">Project Scope & Details</div>
                <div class="message-box">${message}</div>
              </div>

              <div class="footer">
                Delivered automatically via TRACE Labs Website Platform (${new Date().toUTCString()})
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
          message:
            "Could not dispatch automated email via provider. Please email us directly at contact@tracelabs.dev.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      isConfigured: true,
      id: emailData?.id,
      message:
        "Thank you! Your project inquiry has been securely delivered to our senior technical team. We will respond within 24 hours.",
    });
  } catch (error) {
    console.error("[Contact API Error]:", error);
    return NextResponse.json(
      {
        success: false,
        message: "An internal server error occurred while processing your inquiry.",
      },
      { status: 500 }
    );
  }
}
