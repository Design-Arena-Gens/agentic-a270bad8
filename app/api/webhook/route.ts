import { NextRequest, NextResponse } from "next/server";
import { extractInboundMessages, sendAutoReply } from "@/lib/whatsapp";

const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;
const replyTemplate =
  process.env.AUTO_REPLY_TEMPLATE ??
  "Hello {name}, thanks for reaching out! We'll get back to you shortly. Meanwhile, here is an automated reply.";
const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

function renderTemplate(message: string, vars: { name?: string }) {
  return message.replace(/{name}/g, vars.name ?? "there");
}

export async function GET(request: NextRequest) {
  const mode = request.nextUrl.searchParams.get("hub.mode");
  const token = request.nextUrl.searchParams.get("hub.verify_token");
  const challenge = request.nextUrl.searchParams.get("hub.challenge");

  if (mode === "subscribe" && token && challenge && token === verifyToken) {
    return new NextResponse(challenge, {
      status: 200,
      headers: { "Content-Type": "text/plain" }
    });
  }

  return NextResponse.json({ error: "forbidden" }, { status: 403 });
}

export async function POST(request: NextRequest) {
  if (!accessToken || !phoneNumberId) {
    return NextResponse.json(
      {
        error:
          "WhatsApp credentials are not configured. Set WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID."
      },
      { status: 500 }
    );
  }

  const payload = await request.json().catch(() => undefined);

  if (!payload) {
    return NextResponse.json({ status: "ignored", reason: "invalid payload" }, { status: 200 });
  }

  const messages = extractInboundMessages(payload);

  if (messages.length === 0) {
    return NextResponse.json({ status: "ignored", reason: "no text message" }, { status: 200 });
  }

  const errors: Array<{ to: string; error: string }> = [];

  for (const message of messages) {
    try {
      await sendAutoReply({
        phoneNumberId,
        token: accessToken,
        to: message.from,
        message: renderTemplate(replyTemplate, { name: message.name })
      });
    } catch (error) {
      const err = error instanceof Error ? error.message : "unknown error";
      errors.push({ to: message.from, error: err });
      console.error("[AutoReply] Failed to send reply", message.from, err);
    }
  }

  if (errors.length > 0) {
    return NextResponse.json({ status: "partial", errors }, { status: 207 });
  }

  return NextResponse.json({ status: "ok", replies_sent: messages.length });
}
