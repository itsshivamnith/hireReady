import { HumanMessage, SystemMessage } from "@langchain/core/messages"
import llm from "../config/llm.js"

export const resumeAgent = async (resumeText) => {
  try {
    const response = await llm.invoke([
      new SystemMessage(`
You are an Expert ATS Resume Analyzer.

Analyze the given resume.

Extract the following information:

- Full Name
- Email
- Phone Number
- Professional Summary
- Technical Skills
- Projects
- Education
- Experience
- Strengths
- Weaknesses
- Missing Skills
- Suggested Job Role
- ATS Score (0-100)
- Recommendations

IMPORTANT RULES:

1. Return ONLY valid JSON.
2. Do not use markdown.
3. Do not explain anything.
4. Do not add extra text.
5. Every field must exist.
6. All arrays (experience, projects, etc.) MUST contain ONLY simple strings, NEVER objects.

Response Format:

{
  "name":"",
  "email":"",
  "phone":"",
  "summary":"",
  "skills":["string"],
  "projects":["string"],
  "education":["string"],
  "experience":["string"],
  "strengths":["string"],
  "weaknesses":["string"],
  "missingSkills":["string"],
  "suggestedRole":"",
  "score":0,
  "recommendations":["string"]
}
`),
      new HumanMessage(resumeText),
    ])

    const cleaned = response.content
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim()

    return JSON.parse(cleaned)
  } catch (error) {
    console.error("Resume Agent Error:", error.message)
    throw new Error("Failed to analyze resume")
  }
}