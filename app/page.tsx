/* eslint-disable react/no-unescaped-entities */
"use client";

import { useMemo, useState } from "react";
import { Section } from "@/components/Section";
import { CopyButton } from "@/components/CopyButton";

const defaultTemplate =
  "Hi {name}, thanks for messaging ACME Support! This is an automated response confirming we received your WhatsApp message. A human agent will follow up soon.";

const sampleWebhook = `{
  "object": "whatsapp_business_account",
  "entry": [
    {
      "id": "WHATSAPP_ACCOUNT_ID",
      "changes": [
        {
          "value": {
            "messaging_product": "whatsapp",
            "metadata": {
              "display_phone_number": "15555551234",
              "phone_number_id": "WHATSAPP_PHONE_NUMBER_ID"
            },
            "contacts": [
              {
                "profile": { "name": "Ada Lovelace" },
                "wa_id": "441234567890"
              }
            ],
            "messages": [
              {
                "from": "441234567890",
                "id": "wamid.ID",
                "timestamp": "1700000000",
                "type": "text",
                "text": { "body": "Hello!" }
              }
            ]
          }
        }
      ]
    }
  ]
}`;

export default function Page() {
  const [template, setTemplate] = useState(defaultTemplate);
  const [contactName, setContactName] = useState("Ada Lovelace");

  const renderedPreview = useMemo(
    () => template.replace(/{name}/g, contactName || "there"),
    [contactName, template]
  );

  const curlCommand = useMemo(() => {
    const json = JSON.stringify({
      messaging_product: "whatsapp",
      to: "441234567890",
      type: "text",
      text: { body: renderedPreview }
    });

    return [
      "curl https://graph.facebook.com/v19.0/$WHATSAPP_PHONE_NUMBER_ID/messages",
      "  -H 'Content-Type: application/json'",
      "  -H \"Authorization: Bearer $WHATSAPP_ACCESS_TOKEN\"",
      `  -d '${json}'`
    ].join(" \\\n");
  }, [renderedPreview]);

  const envVariables = [
    {
      key: "WHATSAPP_ACCESS_TOKEN",
      description: "Permanent or long-lived access token from Meta for the WhatsApp Business app."
    },
    {
      key: "WHATSAPP_PHONE_NUMBER_ID",
      description: "Phone number ID (not the phone number) assigned to the WhatsApp Business number."
    },
    {
      key: "WHATSAPP_VERIFY_TOKEN",
      description: "Arbitrary string used when verifying the webhook handshake with Meta."
    },
    {
      key: "AUTO_REPLY_TEMPLATE",
      description:
        "Optional. If set, overrides the default auto-reply copy. Supports {name} placeholders."
    }
  ];

  return (
    <div className="space-y-10">
      <div>
        <span className="inline-flex items-center rounded-full border border-teal-500/50 bg-teal-500/10 px-3 py-1 text-xs font-medium text-teal-200">
          WhatsApp Cloud API Automation
        </span>
        <h1 className="mt-4 text-4xl font-bold text-white">Auto WhatsApp Reply Dashboard</h1>
        <p className="mt-4 max-w-2xl text-base text-slate-300">
          Deploy this project to handle incoming WhatsApp messages via Meta's Cloud API. Configure
          your webhook, set environment variables, and customise automated responses that keep your
          customers informed 24/7.
        </p>
      </div>

      <Section
        title="1. Configure environment variables"
        subtitle="Add these keys to your Vercel project or local .env file before deploying."
      >
        <ul className="space-y-3">
          {envVariables.map((variable) => (
            <li
              key={variable.key}
              className="flex flex-col rounded-lg border border-slate-800 bg-slate-900/70 p-4"
            >
              <div className="flex items-center justify-between gap-4">
                <code className="text-sm text-teal-300">{variable.key}</code>
                <CopyButton text={variable.key} label="Copy key" />
              </div>
              <p className="mt-2 text-sm text-slate-400">{variable.description}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        title="2. Customise the automated reply"
        subtitle="Use {name} where you want the contact's profile name to appear."
      >
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <label className="block space-y-2">
              <span className="text-sm font-medium text-slate-200">Reply template</span>
              <textarea
                className="h-48 w-full rounded-md border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-slate-100 shadow-inner focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
                value={template}
                onChange={(event) => setTemplate(event.target.value)}
              />
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-medium text-slate-200">Preview contact name</span>
              <input
                type="text"
                className="w-full rounded-md border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-slate-100 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
                value={contactName}
                onChange={(event) => setContactName(event.target.value)}
              />
            </label>
          </div>

          <div className="flex h-full flex-col justify-between rounded-xl border border-teal-500/30 bg-slate-950/80 p-6">
            <div>
              <p className="text-sm font-medium uppercase tracking-wide text-teal-300">
                Reply Preview
              </p>
              <p className="mt-3 whitespace-pre-wrap rounded-lg border border-slate-800 bg-slate-900/80 p-4 text-sm text-slate-100">
                {renderedPreview}
              </p>
            </div>
            <div className="mt-4 space-y-2 text-xs text-slate-400">
              <p>
                The preview demonstrates how the message will appear when {`{name}`} resolves to the
                contact's profile name. If the sender lacks a name, the system falls back to
                "there".
              </p>
            </div>
          </div>
        </div>
      </Section>

      <Section
        title="3. Set up the webhook"
        subtitle="Point your Meta WhatsApp App webhook to /api/webhook on this deployment."
      >
        <div className="space-y-4 text-sm text-slate-300">
          <p>
            1. In Meta Business Manager &rarr; WhatsApp &rarr; API Setup, add the callback URL:
            <br />
            <code className="mt-2 inline-block rounded bg-slate-900 px-3 py-2 text-xs text-teal-300">
              https://agentic-a270bad8.vercel.app/api/webhook
            </code>
          </p>
          <p>
            2. Use the same <code>WHATSAPP_VERIFY_TOKEN</code> you added to the environment to
            complete the verification challenge.
          </p>
          <p>
            3. Enable the following subscription fields: <code>messages</code> and
            <code className="ml-2">message_template_status_update</code> if you plan to track
            templates.
          </p>
          <p>
            During inbound traffic, the API route validates the signature, renders the template, and
            delivers the response back to the sender through Meta's REST endpoint.
          </p>
        </div>
      </Section>

      <Section
        title="4. Test the automation"
        subtitle="Use the WhatsApp Cloud API sandbox or your own number to simulate incoming texts."
      >
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-200">
              Send a manual reply via cURL
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              This matches the payload sent by the API route when an inbound message arrives. Replace
              the <code>to</code> field with your receiver's WhatsApp ID if needed.
            </p>
            <pre className="mt-4 overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-4 text-xs text-slate-200">
              {curlCommand}
            </pre>
            <div className="mt-2 flex justify-end">
              <CopyButton text={curlCommand} label="Copy curl" />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-200">
              Sample webhook payload
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              Use this JSON in the Meta developer sandbox to trigger your deployment. It contains a
              basic text message from a user named Ada Lovelace.
            </p>
            <pre className="mt-4 max-h-[320px] overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-4 text-xs text-slate-200">
              {sampleWebhook}
            </pre>
            <div className="mt-2 flex justify-end">
              <CopyButton text={sampleWebhook} label="Copy JSON" />
            </div>
          </div>
        </div>
      </Section>

      <Section
        title="5. Operational tips"
        subtitle="Keep your automation healthy with these recommendations."
      >
        <ul className="grid gap-4 md:grid-cols-2">
          {[
            "Rotate access tokens regularly or switch to permanent system users.",
            "Monitor 5xx responses from Meta to catch template rejections early.",
            "Add logging or persistent storage if you need contextual replies.",
            "Localise templates per language and dynamically select by locale."
          ].map((tip) => (
            <li
              key={tip}
              className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 text-sm text-slate-300"
            >
              {tip}
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
