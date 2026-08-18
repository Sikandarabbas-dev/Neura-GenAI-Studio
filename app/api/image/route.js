export async function POST(req) {
  try {
    const { prompt } = await req.json();

    if (!prompt) {
      return Response.json({ error: "Prompt is required" });
    }

    const response = await fetch("https://api.x.ai/v1/images/generations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.XAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "grok-imagine-image",
        prompt: prompt,
        n: 1,
        size: "1024x1024",
      }),
    });

    const data = await response.json();

    console.log("XAI RESPONSE:", data);

    if (!response.ok) {
      return Response.json({
        error: data.error?.message || "xAI error",
      });
    }

    // Usually image comes like: data.data[0].url
    const imageUrl = data?.data?.[0]?.url;

    return Response.json({
      image: imageUrl || null,
    });
  } catch (error) {
    console.error("SERVER ERROR:", error);
    return Response.json({ error: error.message });
  }
}
