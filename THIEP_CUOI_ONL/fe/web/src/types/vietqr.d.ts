declare module 'vietqr' {
  export interface VietQrBank {
    bin: string;
    shortName: string;
    transferSupported: number;
  }

  export const BANKS: VietQrBank[];

  export interface VietQrResult {
    code: string;
    desc: string;
    data?: { acqId: string; accountName: string; qrCode: string; qrDataURL: string | null };
  }

  export function generateQR(options: {
    accountNo: string;
    accountName: string;
    acqId: string;
    addInfo?: string;
    amount?: string;
    media?: 'png' | 'jpg' | 'svg';
  }): Promise<VietQrResult>;
}
