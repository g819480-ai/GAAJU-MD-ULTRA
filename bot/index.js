// ====== SESSION ID PARSER ======
function parseBotSession(sessionString) {
  try {
    if (!sessionString || typeof sessionString !== "string") {
      throw new Error("SESSION_ID is empty");
    }

    let cleanedSession = sessionString.trim();

    // Remove accidental quotes added around the environment variable.
    cleanedSession = cleanedSession
      .replace(/^["']|["']$/g, "")
      .trim();

    // Remove GAAJU-MD: prefix.
    if (cleanedSession.startsWith("GAAJU-MD:")) {
      UltraCleanLogger.info("🔍 Detected GAAJU-MD: prefix");

      cleanedSession = cleanedSession
        .substring("GAAJU-MD:".length)
        .trim()
        .replace(/^~+/, "");
    }

    if (!cleanedSession) {
      throw new Error("No session data found after GAAJU-MD:");
    }

    // Normalize base64 so sessions copied through Render
    // environment variables are decoded correctly.
    const normalizeBase64 = value => {
      return String(value)
        .trim()
        .replace(/\r?\n/g, "")
        .replace(/\s+/g, "")
        .replace(/-/g, "+")
        .replace(/_/g, "/");
    };

    const addBase64Padding = value => {
      return value + "=".repeat((4 - (value.length % 4)) % 4);
    };

    const decodeBase64 = value => {
      const normalized = normalizeBase64(value);
      const padded = addBase64Padding(normalized);

      return Buffer.from(padded, "base64")
        .toString("utf8")
        .replace(/^\uFEFF/, "")
        .trim();
    };

    // Try parsing JSON directly.
    const parseJson = value => {
      try {
        const parsed = JSON.parse(value);

        if (parsed && typeof parsed === "object") {
          return parsed;
        }

        return null;
      } catch {
        return null;
      }
    };

    // 1. Raw JSON session.
    let sessionData = null;

    if (
      cleanedSession.startsWith("{") ||
      cleanedSession.startsWith("[")
    ) {
      sessionData = parseJson(cleanedSession);
    }

    // 2. Standard GAAJU-MD base64(JSON) session.
    if (!sessionData) {
      try {
        const decoded = decodeBase64(cleanedSession);
        sessionData = parseJson(decoded);
      } catch {}
    }

    // 3. Handle a possible nested base64 session.
    if (!sessionData) {
      try {
        const firstDecoded = decodeBase64(cleanedSession);

        if (firstDecoded) {
          const secondDecoded = decodeBase64(firstDecoded);
          sessionData = parseJson(secondDecoded);
        }
      } catch {}
    }

    if (!sessionData || typeof sessionData !== "object") {
      throw new Error("SESSION_ID is not valid base64 JSON");
    }

    UltraCleanLogger.success("✅ SESSION_ID parsed successfully");

    return sessionData;

  } catch (error) {
    UltraCleanLogger.error(
      `❌ Failed to parse session: ${error.message}`
    );

    return null;
  }
}
