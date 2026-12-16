// Author: Alamdar Hussain
import { NextResponse } from "next/server";
import { isAuthorized } from "../../../../lib/auth";
export const dynamic = "force-dynamic";
function template(type, context) {
  const c = context || {};
  const title = c.title || "the role", company = c.company || "your company";
  if (type === "mock-interview") return `Mock interview for ${title} at ${company}:\n1. Tell me about yourself — Senior Full Stack Developer, Dubai, LEOS International since 2023, 8+ years.\n2. Deep-dive your strongest stack match with a production example and measurable outcome.\n3. How do you optimise Core Web Vitals and SEO?\n4. Describe an e-commerce/Shopify launch you contributed to.\n5. Availability: immediately. Salary: open to discussion. Visa: not needed. Arabic: fluent.`;
  return `Dear ${company} Hiring Team,\n\nI am excited to apply for ${title}. I am Alamdar Hussain, a Senior Full Stack Developer based in Dubai, UAE, currently at LEOS International LLC since February 2023, with 8+ years building web applications, dashboards, e-commerce platforms and APIs across React, Next.js, Node.js, TypeScript, Angular, Vue, Laravel, PHP, WordPress, Shopify, PostgreSQL, MongoDB and AWS, with a strong focus on SEO and Core Web Vitals.\n\nI am available immediately, require no visa sponsorship, and I am fluent in Arabic and English. I would welcome a conversation about contributing to ${company}.\n\nKind regards,\nAlamdar Hussain\nlinkedin.com/in/alamdar-developer`;
}
export async function POST(request) {
  try {
    if (!isAuthorized(request)) return NextResponse.json({error:"Unauthorized"},{status:401});
    const { type = "cover-letter", prompt = "", context = {} } = await request.json();
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ mode:"template", text: template(type, context), note:"OPENAI_API_KEY not set in Vercel — template fallback used. Add the key to enable real AI generation." });
    }
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method:"POST",
      headers:{ "Content-Type":"application/json", Authorization:`Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        messages:[
          { role:"system", content:"You help Alamdar Hussain, Senior Full Stack Developer in Dubai (LEOS International since Feb 2023, 8+ years, React/Next.js/Node/TypeScript/Angular/Vue/Laravel/PHP/WordPress/Shopify/PostgreSQL/MongoDB/AWS/SEO, Arabic fluent, available immediately, no visa sponsorship, salary can discuss). Never invent skills or experience beyond this." },
          { role:"user", content: prompt || `Write a ${type} for ${JSON.stringify(context)}` },
        ],
      }),
    });
    const data = await res.json().catch(()=>({}));
    if (!res.ok) return NextResponse.json({ mode:"template", text: template(type, context), note:`AI provider error (${res.status}) — template fallback used.` });
    return NextResponse.json({ mode:"ai", text: data.choices?.[0]?.message?.content || template(type, context) });
  } catch(e){ return NextResponse.json({error:String(e.message||e)},{status:500}); }
}
