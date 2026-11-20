export async function parseJsonResponse<T>(
  response: Response,
  fallbackErrorMessage = 'Réponse serveur invalide. Veuillez réessayer dans quelques instants.',
): Promise<T> {
  const rawText = await response.text();
  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  const trimmed = rawText.trim();

  const looksLikeHtml =
    contentType.includes('text/html') ||
    trimmed.startsWith('<!DOCTYPE') ||
    trimmed.startsWith('<!doctype') ||
    trimmed.startsWith('<html') ||
    trimmed.startsWith('<');

  if (looksLikeHtml) {
    throw new Error(
      "Le service backend (/api) est indisponible sur cet hébergement (une page HTML a été renvoyée au lieu d'une réponse JSON). Si le site est déployé sur Netlify, vérifiez que netlify/functions et la variable GEMINI_API_KEY sont bien configurées.",
    );
  }

  if (!trimmed) {
    if (!response.ok) {
      throw new Error(fallbackErrorMessage);
    }
    return {} as T;
  }

  try {
    return JSON.parse(trimmed) as T;
  } catch {
    throw new Error(fallbackErrorMessage);
  }
}
