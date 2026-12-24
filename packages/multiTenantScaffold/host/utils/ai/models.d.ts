export type FetchedProviderModel = {
  id: string;
  label: string;
  contextWindow?: number;
  maxOutputTokens?: number;
};

export function fetchProviderModels(input: {
  apiUrl: string;
  protocol: string;
  apiKey: string;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}): Promise<FetchedProviderModel[]>;
