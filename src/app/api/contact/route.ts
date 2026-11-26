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
          message: "Please check the highlighted fields and try again.",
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
        message: "Message received.",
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
          "Thanks for reaching out! We've saved your message and will get back to you within 24 hours.",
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
              body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #FAFAFA; color: #111827; padding: 24px; margin: 0; }
              .container { max-width: 600px; margin: 0 auto; background-color: #FFFFFF; border: 1px solid #EA580C; border-radius: 12px; padding: 32px; }
              h1 { color: #EA580C; font-size: 24px; margin-top: 0; }
              .field { margin-bottom: 16px; border-bottom: 1px solid #E5E7EB; padding-bottom: 12px; }
              .label { font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #6B7280; margin-bottom: 4px; }
              .value { font-size: 16px; color: #111827; font-weight: 500; }
              .message-box { background-color: #FFF7ED; border: 1px solid #FED7AA; border-radius: 8px; padding: 16px; margin-top: 8px; white-space: pre-wrap; font-size: 15px; color: #111827; line-height: 1.6; }
              .footer { margin-top: 24px; font-size: 12px; color: #6B7280; text-align: center; }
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
                <div class="value"><a href="mailto:${email}" style="color: #EA580C;">${email}</a></div>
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
            "We couldn't send your message right now. Please email us directly at contact@tracelabs.dev.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      isConfigured: true,
      id: emailData?.id,
      message:
        "Thanks for reaching out! Your message is on its way to our team, and we'll reply within 24 hours.",
    });
  } catch (error) {
    console.error("[Contact API Error]:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong on our end. Please try again or email contact@tracelabs.dev.",
      },
      { status: 500 }
    );
  }
}
