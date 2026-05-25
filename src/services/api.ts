/**
 * Standard Server API client
 */
export async function fetchServer(endpoint: string, options: RequestInit = {}) {
  const url = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!res.ok) {
    const errorText = await res.text();
    let parsedError;
    try {
      parsedError = JSON.parse(errorText);
    } catch {
      parsedError = { error: errorText };
    }
    throw new Error(parsedError.error || parsedError.details || `Erro do servidor: ${res.status}`);
  }

  return res.json();
}
