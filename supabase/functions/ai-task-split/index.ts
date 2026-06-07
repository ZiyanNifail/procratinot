// Supabase Edge Function — AI Task Split (Groq)
// Secrets required: GROQ_API_KEY
// Deploy: supabase functions deploy ai-task-split

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const groqApiKey = Deno.env.get('GROQ_API_KEY')
    if (!groqApiKey) {
      return new Response(
        JSON.stringify({ error: 'GROQ_API_KEY is not configured. Add it in Supabase Dashboard → Edge Functions → Secrets.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const { assignmentTitle, assignmentDescription, totalMarks, memberIds, memberNames, pdfText } =
      await req.json() as {
        assignmentTitle: string
        assignmentDescription?: string
        totalMarks: number
        memberIds: string[]
        memberNames: string[]
        pdfText?: string
      }

    if (!assignmentTitle || !memberIds?.length || !totalMarks) {
      return new Response(
        JSON.stringify({ error: 'assignmentTitle, memberIds, and totalMarks are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Aim for 2–3 tasks per member, capped at 8
    const taskCount = Math.min(Math.max(memberIds.length * 2, 3), 8)

    const pdfSection = pdfText && pdfText.trim().length > 50
      ? `\n\nAssignment spec (extracted from PDF — use this to create specific tasks):\n"""\n${pdfText.slice(0, 6000)}\n"""`
      : ''

    const prompt = `You are splitting a university assignment into tasks for a student group.

Assignment: "${assignmentTitle}"
${assignmentDescription ? `Description: ${assignmentDescription}` : ''}
Total marks: ${totalMarks}
Team: ${memberNames.join(', ')} (${memberIds.length} members)${pdfSection}

Create exactly ${taskCount} concrete, actionable tasks. Respond ONLY with valid JSON:
{"tasks":[{"task":"short action phrase (5-8 words)","reason":"one sentence explaining this specific deliverable","marks":N}]}

Rules:
- marks values must sum to EXACTLY ${totalMarks}
- Each task must be a specific deliverable (research, write, implement, design, test, etc.)
- Distribute work roughly evenly across team size
- No vague tasks like "help with project"
${pdfSection ? '- Base tasks on the actual assignment spec above, not generic ideas' : ''}`

    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${groqApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.4,
        max_tokens: 1400,
        response_format: { type: 'json_object' },
      }),
    })

    if (!groqRes.ok) {
      const errText = await groqRes.text()
      throw new Error(`Groq API returned ${groqRes.status}: ${errText}`)
    }

    const groqData = await groqRes.json()
    const rawContent = groqData.choices?.[0]?.message?.content as string | undefined

    if (!rawContent) throw new Error('Groq returned an empty response')

    let parsed: { tasks: { task: string; reason: string; marks: number }[] }
    try {
      parsed = JSON.parse(rawContent)
    } catch {
      throw new Error(`Groq response was not valid JSON: ${rawContent.slice(0, 200)}`)
    }

    if (!Array.isArray(parsed.tasks) || parsed.tasks.length === 0) {
      throw new Error('Groq response contained no tasks')
    }

    // Adjust marks if they don't sum exactly (floating-point / rounding)
    const rawSum = parsed.tasks.reduce((s, t) => s + (t.marks ?? 0), 0)
    if (rawSum !== totalMarks) {
      const diff = totalMarks - rawSum
      parsed.tasks[parsed.tasks.length - 1].marks += diff
    }

    // Map to AISuggestion shape — assign members round-robin
    const tasks = parsed.tasks.map((t, i) => ({
      id: crypto.randomUUID(),
      task: t.task,
      reason: t.reason,
      marks: Math.max(0, t.marks),
      assignee: memberIds[i % memberIds.length],
      accepted: false,
    }))

    return new Response(JSON.stringify({ tasks }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })

  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('[ai-task-split]', message)
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
