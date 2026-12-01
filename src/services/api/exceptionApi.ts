import { ExceptionItem, ExceptionStatus } from '../../types';
import { mockExceptions } from '../../mocks/exceptions';
import { simulateDelay, wrapResponse, ApiResponse } from './client';

let exceptionsState: ExceptionItem[] = [...mockExceptions];

export const exceptionApi = {
  // GET /api/v1/exceptions
  async getExceptions(): Promise<ApiResponse<ExceptionItem[]>> {
    return wrapResponse(await simulateDelay(exceptionsState));
  },

  // PUT /api/v1/exceptions/:id/status
  async updateExceptionStatus(id: string, status: ExceptionStatus): Promise<ApiResponse<ExceptionItem>> {
    const index = exceptionsState.findIndex((e) => e.id === id);
    if (index === -1) throw new Error('Exception not found');

    exceptionsState[index] = {
      ...exceptionsState[index],
      status,
    };

    return wrapResponse(await simulateDelay(exceptionsState[index]));
  },
};
