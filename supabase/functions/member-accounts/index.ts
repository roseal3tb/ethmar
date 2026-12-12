// Ethmar portal — member accounts (each leader for their own people; leadership for everyone).
//
// POST { action: "invite", member_id, email? } → creates the login for a member who has none yet
//   (email from the request, or the one already on file) and emails them an invitation link.
//   Opening the link signs them in and the portal asks them to choose their password.
// POST { action: "reset", member_id }          → emails a link to choose a new password.
// Allowed for whoever `can_manage_account(member)` says: leadership for everyone, committee heads
// for their committee, team heads for their team's members.
//
// Sign-in and password links are only ever emailed to the member's own address. The single
// exception: inviting a member who has no login yet while SMTP isn't configured returns the
// invitation link (`emailed: false`) so the leader can pass it on — there is no existing account
// behind it to take over. A link for an existing account (sign-in or password reset) is never
// returned to the caller: without email it fails with `mail_not_configured`.
// The caller's own token decides who they are.
import { createClient } from "npm:@supabase/supabase-js@2";
import {
  cors,
  json,
  layout,
  mailConfigured,
  memberCard,
  portalOrigin,
  sendMail,
  steps,
  type EmailCopy,
} from "../_shared/mail.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const caller = createClient(url, anonKey, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  let body: { action?: string; member_id?: string; email?: string };
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid_body" }, 400);
  }
  const memberId = String(body.member_id ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(memberId)) return json({ error: "invalid_member" }, 400);

  // Leadership → anyone; committee heads → their committee; team heads → their team's members.
  const { data: allowed, error: roleError } = await caller.rpc("can_manage_account", {
    p_member: memberId,
  });
  if (roleError || allowed !== true) return json({ error: "forbidden" }, 403);

  const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
  const { data: member } = await admin
    .from("members")
    .select(
      "id, user_id, full_name, title, member_code, committee_id, team_id, active, must_change_password",
    )
    .eq("id", memberId)
    .maybeSingle();
  if (!member || !member.active) return json({ error: "member_not_found" }, 404);
  const { data: onFile } = await admin
    .from("member_emails")
    .select("email")
    .eq("member_id", memberId)
    .maybeSingle();

  const origin = portalOrigin(req);
  const fullName = String(member.full_name);
  const [{ data: committee }, { data: team }] = await Promise.all([
    member.committee_id
      ? admin.from("committees").select("title").eq("id", member.committee_id).maybeSingle()
      : Promise.resolve({ data: null }),
    member.team_id
      ? admin.from("teams").select("name").eq("id", member.team_id).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);
  const firstName = fullName.split(" ")[0];
  const place = [
    committee?.title ?? (member.committee_id ? "" : "قيادة المبادرة"),
    team?.name ?? "",
    member.title ?? "",
  ]
    .filter(Boolean)
    .join(" · ");
  const card = (email: string) =>
    memberCard({ name: fullName, place, code: member.member_code, email });

  if (body.action === "invite") {
    const email = String(body.email || onFile?.email || "")
      .trim()
      .toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: "invalid_email" }, 400);
    // An existing login keeps its address; changing it here would split the member from their account.
    if (member.user_id && onFile?.email && onFile.email !== email)
      return json({ error: "email_locked" }, 409);
    const { data: taken } = await admin
      .from("member_emails")
      .select("member_id")
      .eq("email", email)
      .neq("member_id", memberId)
      .maybeSingle();
    if (taken) return json({ error: "email_in_use" }, 409);

    // A sign-in link for an existing login may only reach the member's own inbox.
    if (member.user_id && !mailConfigured()) return json({ error: "mail_not_configured" }, 503);

    // A member who already has a login (e.g. a lost invitation) gets a fresh sign-in link instead.
    let type: "invite" | "magiclink" = member.user_id ? "magiclink" : "invite";
    let { data: link, error } = await admin.auth.admin.generateLink({ type, email });
    if (error && type === "invite") {
      // The email already has a login (made earlier): sign them in with it instead.
      type = "magiclink";
      ({ data: link, error } = await admin.auth.admin.generateLink({ type, email }));
    }
    if (error || !link?.user) return json({ error: "email_in_use" }, 409);
    const { error: emailError } = await admin
      .from("member_emails")
      .upsert({ member_id: memberId, email }, { onConflict: "member_id" });
    if (emailError) return json({ error: "email_in_use" }, 409);
    // Someone who already chose a password just gets signed in; only new or pending members choose one.
    // A login that was never confirmed or never used may carry a password nobody here set
    // (e.g. a sign-up made with this address): the member must replace it.
    const choosePassword =
      !member.user_id ||
      member.must_change_password ||
      link.user.id !== member.user_id ||
      !link.user.email_confirmed_at ||
      !link.user.last_sign_in_at;
    await admin
      .from("members")
      .update({ user_id: link.user.id, must_change_password: choosePassword })
      .eq("id", memberId);

    const actionUrl = `${origin}/portal?token_hash=${link.properties.hashed_token}&type=${type}`;
    const copy: EmailCopy = choosePassword
      ? {
          preheader: "حسابك في بوابة أعضاء إثمار جاهز، فعّله واختر كلمة مرورك",
          hero: "حياك الله في إثمار",
          heroSub: "مكانك لمهامك وساعاتك التطوعية وترتيبك",
          eyebrow: `مرحبًا ${firstName}`,
          heading: "حسابك في البوابة جاهز",
          intro:
            "انضافت لك عضوية في بوابة أعضاء مبادرة إثمار. منها تسحب المهام وتسلّمها، وتنحسب ساعاتك أول ما يعتمدها قائدك",
          blocks: [card(email), steps(["افتح الرابط", "اختر كلمة مرورك", "اسحب مهمتك"])],
          textDetails: [place, `بريد الدخول: ${email}`],
          button: "فعّل حسابك",
          url: actionUrl,
          note: "الرابط يشتغل مرة وحدة ولمدة محدودة. إذا انتهى اطلب رابط جديد من قيادة المبادرة",
        }
      : {
          preheader: "رابط يدخلك بوابة أعضاء إثمار مباشرة",
          hero: "رابط دخولك",
          heroSub: "لبوابة أعضاء إثمار",
          eyebrow: `مرحبًا ${firstName}`,
          heading: "ادخل حسابك بضغطة",
          intro:
            "هذا رابط يدخلك البوابة مباشرة بدون كلمة مرور. بعدها تقدر تدخل بكلمة مرورك المعتادة",
          blocks: [card(email)],
          textDetails: [place, `بريد الدخول: ${email}`],
          button: "ادخل البوابة",
          url: actionUrl,
          note: "الرابط يشتغل مرة وحدة ولمدة محدودة",
        };
    return await deliver(
      email,
      choosePassword ? "حسابك في بوابة أعضاء إثمار جاهز" : "رابط دخولك لبوابة أعضاء إثمار",
      copy,
      // Only a brand-new login may fall back to handing the link to the leader.
      !member.user_id,
    );
  }

  if (body.action === "reset") {
    if (!member.user_id || !onFile?.email) return json({ error: "no_account" }, 409);
    // Check before creating a recovery link: it may only reach the member's own inbox.
    if (!mailConfigured()) return json({ error: "mail_not_configured" }, 503);
    const { data: link, error } = await admin.auth.admin.generateLink({
      type: "recovery",
      email: onFile.email,
    });
    if (error || !link) return json({ error: "reset_failed" }, 500);
    await admin.from("members").update({ must_change_password: true }).eq("id", memberId);
    const actionUrl = `${origin}/portal?token_hash=${link.properties.hashed_token}&type=recovery`;
    return await deliver(
      onFile.email,
      "كلمة مرور جديدة لبوابة أعضاء إثمار",
      {
        preheader: "رابط تختار فيه كلمة مرور جديدة لحسابك",
        hero: "كلمة مرور جديدة",
        heroSub: "لحسابك في بوابة أعضاء إثمار",
        eyebrow: `مرحبًا ${firstName}`,
        heading: "اختر كلمة مرورك الجديدة",
        intro: "افتح الرابط واختر كلمة مرور جديدة، وبعدها تدخل فيها البوابة على طول",
        blocks: [card(onFile.email)],
        textDetails: [place, `بريد الدخول: ${onFile.email}`],
        button: "اختر كلمة المرور",
        url: actionUrl,
        note: "الرابط يشتغل مرة وحدة ولمدة محدودة. إذا ما طلبت هذا، تجاهل الرسالة",
      },
      false,
    );
  }

  return json({ error: "unknown_action" }, 400);
});

async function deliver(email: string, subject: string, copy: EmailCopy, mayReturnLink: boolean) {
  if (!mailConfigured())
    return mayReturnLink
      ? json({ emailed: false, email, link: copy.url })
      : json({ error: "mail_not_configured" }, 503);
  try {
    const { html, text } = layout(copy);
    await sendMail(email, subject, html, text);
    return json({ emailed: true, email });
  } catch (e) {
    console.error("mail failed", e);
    return mayReturnLink
      ? json({ emailed: false, email, link: copy.url, mail_error: true })
      : json({ error: "mail_failed" }, 502);
  }
}
