import { createCrudApi } from '@/test/fakeApi'

export const API = '*/api/accounting/payment-modes'

export const samplePaymentModes = [
  { paymentModeId: 1, companyId: 1, modeCode: 'CASH', modeName: 'Cash', shortName: 'CSH', remarks: 'Cash payment' },
]

export const createPaymentModeApi = (initial = samplePaymentModes) =>
  createCrudApi({
    base: API,
    paths: {
      list: 'get-payment-modes',
      create: 'create-payment-mode',
      update: 'update-payment-mode',
      remove: 'delete-payment-mode',
    },
    idKey: 'paymentModeId',
    initial,
  })
