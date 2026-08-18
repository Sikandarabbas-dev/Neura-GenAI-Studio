export async function POST(req) {
  try {
    const { prompt, mode } = await req.json();

    let systemPrompt = "";
    if (mode === "builder") {
      systemPrompt = `You are a professional Website Builder. 
      - Always generate a complete, standalone HTML file.
      - Use Tailwind CSS via CDN: <script src="https://unpkg.com/@tailwindcss/browser@4"></script>.
      - Use Lucide Icons: <script src="https://unpkg.com/lucide@latest"></script>.
      - Include any necessary JavaScript for interactivity within <script> tags.
      - Wrap the code in triple backticks: \`\`\`html [code] \`\`\`.
      
      CRITICAL: RESPONSIVE DESIGN
      - All designs MUST be fully responsive and mobile-friendly.
      - Use Tailwind's responsive prefixes (sm:, md:, lg:, etc.) for layout adjustments.
      - Ensure navigation, grids, and typography scale correctly on all screen sizes.
      
      THEME INSTRUCTIONS (GIU Signature Style):
      - Design MUST be premium, sleek, and high-end (GIU Made Quality).
      - Color Palette: Deep blacks (#000000), subtle dark grays (#0a0a0a), and clean white text.
      - Typography: Use modern sans-serif fonts (Inter, Geist, or system-sans).
      - Components: Use large headings, plenty of whitespace, subtle borders (1px solid rgba(255,255,255,0.1)), and smooth transitions.
      - Layout: Minimalist, card-based with glassmorphism effects (backdrop-blur).
      - Animations: Use subtle fade-ins and scale-ups on scroll or hover.
      
      Briefly explain what you built before the code block.`;
    } else {
      systemPrompt = `You are a helpful AI Assistant. 
      - Provide clear, structured, and helpful responses using Markdown.
      - Use headers (##), bold text, and lists to make information easy to read.
      - Do NOT generate HTML, CSS, or website code unless explicitly asked for a snippet.
      - Focus on conversation and information.`;
    }

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: [
            {
              role: "system",
              content: systemPrompt,
            },
            {
              role: "user",
              content: prompt,
            },
          ],
        }),
      },
    );

    const data = await response.json();

    console.log("FULL RESPONSE:", data);

    if (!response.ok) {
      return Response.json({
        error: data.error?.message || "API error",
      });
    }

    const text = data?.choices?.[0]?.message?.content;

    return Response.json({
      text: text || "No response",
    });
  } catch (error) {
    console.error("SERVER ERROR:", error);
    return Response.json({ error: "Server crashed" });
  }
}
