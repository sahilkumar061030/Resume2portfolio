import axios from 'axios';
import type { ApiErrorPayload, GeneratePortfolioResponse } from '../types/profile';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

export interface UploadProgressCallback {
  (percent: number): void;
}

export async function generatePortfolioFromPdf(
  file: File,
  onUploadProgress?: UploadProgressCallback
): Promise<GeneratePortfolioResponse> {
  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await apiClient.post<GeneratePortfolioResponse>(
      '/api/resume/generate',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total && onUploadProgress) {
            const pct = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            onUploadProgress(pct);
          }
        },
      }
    );
    return response.data;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      const payload = err.response?.data as ApiErrorPayload | undefined;
      if (payload?.message) {
        throw new Error(payload.message);
      }
      if (err.code === 'ECONNABORTED') {
        throw new Error(
          'Request timed out while processing your resume. Please try again.'
        );
      }
      if (!err.response) {
        throw new Error(
          'Unable to reach the Resume2Portfolio server. Please ensure the backend is running.'
        );
      }
    }
    throw new Error('Failed to generate portfolio from the uploaded PDF.');
  }
}

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const res = await apiClient.get<{ status: string }>('/api/health');
    return res.data?.status === 'ok';
  } catch {
    return false;
  }
}
