export interface CardRequestedData {
  requestId: string;

  customer: {
    documentType: 'DNI' | 'CE' | 'PASSPORT';
    documentNumber: string;
    fullName: string;
    age: number;
    email: string;
  };

  product: {
    type: 'VISA' | 'MASTERCARD';
    currency: 'PEN' | 'USD';
  };

  status: 'PENDING' | 'APPROVED' | 'REJECTED';

  retryCount: number;
  forceError: boolean;
}