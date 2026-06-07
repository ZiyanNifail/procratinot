// Supabase Edge Function — Email Notifications (Resend)
// Secrets required: RESEND_API_KEY, RESEND_FROM_EMAIL (optional), APP_URL (optional)
// Deploy: supabase functions deploy send-email
// Schedule deadline_check hourly: Supabase Dashboard → Edge Functions → Schedules → 0 * * * *

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY') ?? ''
const FROM_EMAIL = Deno.env.get('RESEND_FROM_EMAIL') ?? 'ProcrastiNot <onboarding@resend.dev>'
const APP_URL = Deno.env.get('APP_URL') ?? 'http://localhost:5173'

// ── Email helper ──────────────────────────────────────────────────────────────
async function sendEmail(to: string | string[], subject: string, html: string) {
  if (!RESEND_API_KEY) throw new Error('RESEND_API_KEY not configured')

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from: FROM_EMAIL, to, subject, html }),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Resend error ${res.status}: ${text}`)
  }

  return res.json()
}

// ── Shared email styles ───────────────────────────────────────────────────────
const emailWrap = (accentColor: string, content: string) => `
  <div style="font-family:monospace;background:#0D0B1E;color:#F5EDD4;padding:32px;max-width:520px;margin:0 auto;border:3px solid ${accentColor};">
    ${content}
    <div style="margin-top:24px;border-top:1px solid ${accentColor}44;padding-top:16px;">
      <p style="margin:0;font-size:11px;color:#7A6E58;">ProcrastiNot · Don't procrastinate. Collaborate.</p>
    </div>
  </div>
`

const ctaButton = (url: string, label: string, bg: string) =>
  `<a href="${url}" style="display:inline-block;background:${bg};color:#0D0B1E;padding:10px 20px;text-decoration:none;font-weight:700;margin-top:20px;">${label} →</a>`

// ── Main handler ──────────────────────────────────────────────────────────────
serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const body = await req.json() as Record<string, unknown>
    const type = body.type as string

    // ── Invite email (legacy — kept for compatibility) ──────────────────────
    if (type === 'invite') {
      const { inviteeEmail, inviteeName, guildName, course, inviterName } = body as {
        inviteeEmail: string
        inviteeName: string
        guildName: string
        course?: string
        inviterName: string
      }

      await sendEmail(
        inviteeEmail,
        `⚔️ ${inviterName} invited you to join ${guildName}`,
        emailWrap('#D4AF37', `
          <h1 style="color:#D4AF37;font-size:16px;margin:0 0 20px;letter-spacing:0.05em;">⚔️ GUILD INVITE</h1>
          <p style="margin:0 0 12px;">Hey <strong>${inviteeName}</strong>,</p>
          <p style="margin:0 0 12px;"><strong>${inviterName}</strong> has added you to <strong>${guildName}</strong>${course ? ` · ${course}` : ''} on ProcrastiNot.</p>
          <p style="margin:0 0 4px;">Sign in to:</p>
          <ul style="margin:4px 0 0 0;padding-left:20px;color:#C8B89A;line-height:1.8;">
            <li>Collaborate on assignments</li>
            <li>Earn XP and level up your Aura</li>
            <li>Track tasks and deadlines</li>
          </ul>
          ${ctaButton(APP_URL, 'Open ProcrastiNot', '#D4AF37')}
        `)
      )
    }

    // ── Invite link email (token-based accept/decline flow) ──────────────────
    else if (type === 'group_invite_link') {
      const { inviteeEmail, inviteeName, guildName, inviterName, token } = body as {
        inviteeEmail: string
        inviteeName: string
        guildName: string
        inviterName: string
        token: string
      }

      const inviteUrl = `${APP_URL}/invite/${token}`

      await sendEmail(
        inviteeEmail,
        `⚔️ ${inviterName} invited you to join ${guildName} on ProcrastiNot`,
        emailWrap('#D4AF37', `
          <h1 style="color:#D4AF37;font-size:16px;margin:0 0 20px;letter-spacing:0.05em;">⚔️ GUILD INVITE</h1>
          <p style="margin:0 0 12px;">Hey <strong>${inviteeName}</strong>,</p>
          <p style="margin:0 0 20px;"><strong>${inviterName}</strong> has invited you to join the guild <strong>${guildName}</strong> on ProcrastiNot.</p>
          <p style="margin:0 0 8px;color:#C8B89A;font-size:12px;">This invite expires in 7 days.</p>
          ${ctaButton(inviteUrl, 'Accept Invitation', '#D4AF37')}
          <p style="margin:16px 0 0;font-size:11px;color:#7A6E58;">Or copy this link: ${inviteUrl}</p>
        `)
      )
    }

    // ── New assignment email ─────────────────────────────────────────────────
    else if (type === 'assignment_created') {
      const { groupId, assignmentTitle, dueDate, marks, creatorId } = body as {
        groupId: string
        assignmentTitle: string
        dueDate?: string
        marks: number
        creatorId: string
      }

      const supabaseAdmin = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      )

      // Fetch group info + member emails + creator name in parallel
      const [groupRes, membersRes, creatorRes] = await Promise.all([
        supabaseAdmin.from('groups').select('name, course').eq('id', groupId).single(),
        supabaseAdmin.from('group_members').select('profiles(email, name)').eq('group_id', groupId),
        supabaseAdmin.from('profiles').select('name').eq('id', creatorId).maybeSingle(),
      ])

      const guildName = groupRes.data?.name ?? 'your guild'
      const creatorName = creatorRes.data?.name ?? 'A teammate'
      const memberRows = (membersRes.data ?? []) as unknown as { profiles: { email: string; name: string } | null }[]
      const emails = memberRows.map((r) => r.profiles?.email).filter((e): e is string => !!e)

      if (emails.length > 0) {
        const dueLine = dueDate
          ? `<p style="margin:0 0 8px;">📅 Due: <strong>${new Date(dueDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</strong></p>`
          : ''

        await sendEmail(
          emails,
          `📋 New assignment in ${guildName}: ${assignmentTitle}`,
          emailWrap('#D4AF37', `
            <h1 style="color:#D4AF37;font-size:16px;margin:0 0 20px;letter-spacing:0.05em;">📋 NEW ASSIGNMENT</h1>
            <p style="margin:0 0 16px;"><strong>${creatorName}</strong> added a new assignment to <strong>${guildName}</strong>.</p>
            <div style="background:#1A1030;border:2px solid #D4AF3755;padding:16px;margin:0 0 4px;">
              <p style="margin:0 0 10px;font-size:15px;color:#D4AF37;">${assignmentTitle}</p>
              <p style="margin:0 0 8px;">🏆 Worth <strong>${marks} marks</strong></p>
              ${dueLine}
            </div>
            ${ctaButton(APP_URL, 'View Assignment', '#D4AF37')}
          `)
        )
      }
    }

    // ── Deadline reminder check (called by cron) ─────────────────────────────
    else if (type === 'deadline_check') {
      const supabaseAdmin = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      )

      const now = new Date()
      const in25h = new Date(now.getTime() + 25 * 60 * 60 * 1000)

      // Tasks due within next 25 hours, not yet completed, with an assignee
      const { data: dueTasks, error: tasksErr } = await supabaseAdmin
        .from('tasks')
        .select('id, title, due_date, status, assignee_id, assignments(title, group_id, groups(name))')
        .gte('due_date', now.toISOString())
        .lte('due_date', in25h.toISOString())
        .neq('status', 'completed')
        .not('assignee_id', 'is', null)

      if (tasksErr) throw tasksErr
      if (!dueTasks || dueTasks.length === 0) {
        return new Response(JSON.stringify({ sent: 0 }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })
      }

      // Filter out tasks that already had a reminder sent
      const taskIds = dueTasks.map((t) => t.id as string)
      const { data: alreadySent } = await supabaseAdmin
        .from('notification_log')
        .select('ref_id')
        .eq('type', 'deadline_reminder')
        .in('ref_id', taskIds)

      const sentSet = new Set(((alreadySent ?? []) as { ref_id: string }[]).map((r) => r.ref_id))
      const toNotify = dueTasks.filter((t) => !sentSet.has(t.id as string))

      let sent = 0
      for (const task of toNotify) {
        const { data: profile } = await supabaseAdmin
          .from('profiles')
          .select('email, name')
          .eq('id', task.assignee_id as string)
          .maybeSingle()

        if (!profile?.email) continue

        const assignment = task.assignments as { title: string; groups: { name: string } } | null
        const assignmentTitle = assignment?.title ?? 'Unknown assignment'
        const guildName = assignment?.groups?.name ?? 'your guild'
        const dueTime = new Date(task.due_date as string).toLocaleString('en-US', {
          weekday: 'long', hour: '2-digit', minute: '2-digit'
        })

        try {
          await sendEmail(
            profile.email,
            `⏰ Task due soon: ${task.title}`,
            emailWrap('#C0584F', `
              <h1 style="color:#C0584F;font-size:16px;margin:0 0 20px;letter-spacing:0.05em;">⏰ TASK DUE SOON</h1>
              <p style="margin:0 0 16px;">Hey <strong>${profile.name}</strong>, your task is due in under 24 hours.</p>
              <div style="background:#1A1030;border:2px solid #C0584F55;padding:16px;margin:0 0 4px;">
                <p style="margin:0 0 10px;font-size:15px;color:#F5EDD4;">${task.title as string}</p>
                <p style="margin:0 0 8px;color:#C8B89A;">📋 ${assignmentTitle} · ${guildName}</p>
                <p style="margin:0;color:#C0584F;">📅 Due: <strong>${dueTime}</strong></p>
              </div>
              ${ctaButton(APP_URL, 'Open Task', '#C0584F')}
            `)
          )

          await supabaseAdmin.from('notification_log').insert({
            user_id: task.assignee_id as string,
            type: 'deadline_reminder',
            ref_id: task.id as string,
          })

          sent++
        } catch (emailErr) {
          console.error(`[send-email] Failed to send to ${profile.email}:`, emailErr)
          // Continue — don't stop the whole batch for one failure
        }
      }

      return new Response(JSON.stringify({ sent, checked: toNotify.length }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    else {
      return new Response(
        JSON.stringify({ error: `Unknown email type: ${type}` }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })

  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('[send-email]', message)
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
