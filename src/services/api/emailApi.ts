import { Email } from '../../types';
import { mockEmails } from '../../mocks/emails';
import { simulateDelay, wrapResponse, ApiResponse } from './client';

let emailsState: Email[] = [...mockEmails];

export interface EmailFilterParams {
  search?: string;
  status?: string;
}

export const emailApi = {
  // GET /api/v1/emails
  async getEmails(params: EmailFilterParams = {}): Promise<ApiResponse<Email[]>> {
    const { search = '', status = 'ALL' } = params;
    let filtered = [...emailsState];

    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (eml) =>
          eml.sender.toLowerCase().includes(q) ||
          eml.subject.toLowerCase().includes(q) ||
          (eml.invoiceNumber && eml.invoiceNumber.toLowerCase().includes(q)) ||
          (eml.vendorName && eml.vendorName.toLowerCase().includes(q))
      );
    }

    if (status && status !== 'ALL') {
      filtered = filtered.filter((eml) => eml.processingStatus === status);
    }

    return wrapResponse(await simulateDelay(filtered));
  },

  // GET /api/v1/emails/:id
  async getEmailById(id: string): Promise<ApiResponse<Email>> {
    const found = emailsState.find((eml) => eml.id === id);
    if (!found) throw new Error('Email not found');
    return wrapResponse(await simulateDelay(found));
  },

  // POST /api/v1/emails/:id/process-attachment
  async processEmailAttachment(emailId: string, attachmentId: string): Promise<ApiResponse<{ invoiceId: string }>> {
    const emailIndex = emailsState.findIndex((e) => e.id === emailId);
    if (emailIndex === -1) throw new Error('Email not found');

    const generatedInvoiceId = 'inv-002'; // Simulates generated invoice ID
    const updatedAttachments = emailsState[emailIndex].attachments.map((att) =>
      att.id === attachmentId
        ? {
            ...att,
            processingStatus: 'Pending Review' as const,
            extractedInvoiceId: generatedInvoiceId,
            extractedDate: new Date().toISOString(),
          }
        : att
    );

    emailsState[emailIndex] = {
      ...emailsState[emailIndex],
      processingStatus: 'Pending Review',
      attachments: updatedAttachments,
    };

    return wrapResponse(
      await simulateDelay(
        {
          invoiceId: generatedInvoiceId,
        },
        900
      )
    );
  },
};
