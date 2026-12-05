export class ApiError extends Error {
  status: number;
  errors: Record<string, string[]> | string[];

  constructor(status: number, message: string, errors: Record<string, string[]> | string[] = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }

  fieldErrors(): Record<string, string[]> {
    return Array.isArray(this.errors) ? {} : this.errors;
  }
}

// Kept for compatibility with any lingering imports; no longer used.
export function buildQuery<T extends object>(_params: T = {} as T): string { return ""; }

export const http = {
  get: async <T>(_path: string): Promise<T> => { throw new ApiError(501, "Mode mock: pas d'appel réseau."); },
  getBlob: async (_path: string): Promise<Blob> => { throw new ApiError(501, "Mode mock: pas d'appel réseau."); },
  post: async <T>(_path: string, _body?: unknown): Promise<T> => { throw new ApiError(501, "Mode mock: pas d'appel réseau."); },
  postForm: async <T>(_path: string, _form: FormData): Promise<T> => { throw new ApiError(501, "Mode mock: pas d'appel réseau."); },
  put: async <T>(_path: string, _body?: unknown): Promise<T> => { throw new ApiError(501, "Mode mock: pas d'appel réseau."); },
  patch: async <T>(_path: string, _body?: unknown): Promise<T> => { throw new ApiError(501, "Mode mock: pas d'appel réseau."); },
  delete: async <T>(_path: string): Promise<T> => { throw new ApiError(501, "Mode mock: pas d'appel réseau."); },
};
