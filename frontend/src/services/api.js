const API_BASE = import.meta.env.PROD
  ? ""
  : (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000");
/**
 * Health check endpoint
 */
export async function checkBackendHealth() {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4000);

  try {
    const response = await fetch(`${API_BASE}/health`, {
      method: "GET",
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      return { ok: false, error: `Health check failed with status ${response.status}` };
    }
    const data = await response.json();
    return { ok: true, data };
  } catch (err) {
    clearTimeout(timeoutId);
    return {
      ok: false,
      error: err.name === "AbortError" ? "Backend connection timed out" : (err.message || "Cannot connect to server")
    };
  }
}

/**
 * Send chat message to EcoLife AI backend
 * @param {string} message 
 * @param {string} language ('en' | 'kn' | 'hi')
 * @param {Array<{role: string, content: string}>} history 
 */
export async function sendChatMessage(message, language = "en", history = []) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 45000); // 45 seconds for LLM generation

  try {
    const formattedHistory = history.map((item) => ({
      role: item.role === "user" ? "user" : "model",
      content: item.content,
    }));

    const response = await fetch(`${API_BASE}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: message.trim(),
        language,
        history: formattedHistory,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const data = await response.json();

    if (!response.ok) {
      const errorMsg = data?.detail || `Error (${response.status}): Failed to get AI response.`;
      const error = new Error(errorMsg);
      error.status = response.status;
      throw error;
    }

    return {
      success: true,
      reply: data.reply,
      language: data.language,
    };
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === "AbortError") {
      const timeoutErr = new Error("Request timed out waiting for AI response. Please try again.");
      timeoutErr.status = 408;
      throw timeoutErr;
    }
    throw err;
  }
}
