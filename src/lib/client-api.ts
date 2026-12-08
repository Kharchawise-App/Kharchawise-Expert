export class ApiError extends Error {
  fields?: Record<string, string>;

  constructor(message: string, fields?: Record<string, string> | null) {
    super(message);
    this.fields = fields ?? undefined;
  }
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const isForm = init?.body instanceof FormData;
  const response = await fetch(path, {
    ...init,
    headers: {
      ...(isForm ? {} : { "Content-Type": "application/json" }),
      ...init?.headers,
    },
  });

  const data = (await response.json().catch(() => ({}))) as {
    error?: string;
    fields?: Record<string, string> | null;
  };

  if (!response.ok) {
    throw new ApiError(data.error || "Something went wrong. Please try again.", data.fields);
  }

  return data as T;
}
