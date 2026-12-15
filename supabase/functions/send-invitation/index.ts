// Edge Function: envía el correo de invitación a una empresa (US-013).
// Secretos: RESEND_API_KEY, INVITE_FROM_EMAIL (p. ej. "Workbook <workbook@cesarhcarpio.com>"),
// SITE_URL (opcional; si falta se usa el site_url que manda la app).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const copy = {
  es: {
    subject: (ws: string) => `Te invitaron a ${ws} en el workbook`,
    role: { member: "miembro", consultant: "consultor" } as Record<string, string>,
    body: (who: string, ws: string, role: string, link: string) =>
      `<p>${who} te invitó a la empresa <strong>${ws}</strong> como ${role} en el workbook de «La empresa que todavía no existe».</p>
       <p><a href="${link}">Aceptar la invitación</a></p>
       <p>La invitación vence en 7 días y solo funciona con este correo.</p>`,
  },
  en: {
    subject: (ws: string) => `You've been invited to ${ws} on the workbook`,
    role: { member: "member", consultant: "consultant" } as Record<string, string>,
    body: (who: string, ws: string, role: string, link: string) =>
      `<p>${who} invited you to the company <strong>${ws}</strong> as ${role} on the workbook for «The Company That Doesn't Exist Yet».</p>
       <p><a href="${link}">Accept the invitation</a></p>
       <p>The invitation expires in 7 days and only works with this email.</p>`,
  },
};

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const { invitation_id, site_url } = await req.json();
    // Cliente con el token de quien llama: las políticas RLS solo le dejan leer
    // invitaciones de empresas donde es propietario.
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    });
    const { data: inv, error } = await supabase
      .from("invitations")
      .select("id, email, role, token, invited_by, workspaces(name)")
      .eq("id", invitation_id)
      .is("accepted_at", null)
      .is("revoked_at", null)
      .single();
    if (error || !inv) return new Response(JSON.stringify({ error: "not_found" }), { status: 404, headers: cors });

    const { data: inviter } = await supabase.from("profiles").select("full_name, locale").eq("id", inv.invited_by).single();
    const lang = inviter?.locale === "en" ? "en" : "es";
    const base = (Deno.env.get("SITE_URL") ?? site_url ?? "").replace(/\/$/, "");
    const link = `${base}${lang === "en" ? "/en" : ""}/invitacion/${inv.token}`;
    const ws = esc((inv.workspaces as unknown as { name: string }).name);
    const t = copy[lang];

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${Deno.env.get("RESEND_API_KEY")}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: Deno.env.get("INVITE_FROM_EMAIL"),
        to: [inv.email],
        subject: t.subject((inv.workspaces as unknown as { name: string }).name),
        html: t.body(esc(inviter?.full_name ?? ""), ws, t.role[inv.role] ?? inv.role, link),
      }),
    });
    if (!res.ok) return new Response(JSON.stringify({ error: "email_failed" }), { status: 502, headers: cors });
    return new Response(JSON.stringify({ ok: true }), { headers: { ...cors, "Content-Type": "application/json" } });
  } catch {
    return new Response(JSON.stringify({ error: "bad_request" }), { status: 400, headers: cors });
  }
});
