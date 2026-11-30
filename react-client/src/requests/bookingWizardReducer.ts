export type WizardStep = 'input' | 'review' | 'confirm' | 'result';

export interface BookingWizardState {
  step: WizardStep;
  resourceId: string;
  quantity: number;
  customerCode: string;
  idempotencyKey: string;
  conflictMessage: string | null;
  createdRequestId: string | null;
}

export type BookingWizardAction =
  | { type: 'SELECT_RESOURCE'; resourceId: string; newKey: string }
  | { type: 'SET_QUANTITY'; quantity: number; newKey: string }
  | { type: 'SET_CUSTOMER_CODE'; customerCode: string; newKey: string }
  | { type: 'NEXT_STEP' }
  | { type: 'PREV_STEP' }
  | { type: 'CONFLICT_409'; message: string; newKey: string }
  | { type: 'SUBMIT_SUCCESS'; requestId: string };

export function createInitialWizardState(resourceId: string, idempotencyKey: string): BookingWizardState {
  return {
    step: 'input',
    resourceId,
    quantity: 1,
    customerCode: 'DEMO-019',
    idempotencyKey,
    conflictMessage: null,
    createdRequestId: null,
  };
}

export function bookingWizardReducer(
  state: BookingWizardState,
  action: BookingWizardAction
): BookingWizardState {
  switch (action.type) {
    case 'SELECT_RESOURCE':
      return {
        ...state,
        step: 'input',
        resourceId: action.resourceId,
        quantity: 1,
        idempotencyKey: action.newKey,
        conflictMessage: null,
      };
    case 'SET_QUANTITY':
      return {
        ...state,
        quantity: action.quantity,
        idempotencyKey: action.newKey,
        conflictMessage: null,
      };
    case 'SET_CUSTOMER_CODE':
      return {
        ...state,
        customerCode: action.customerCode,
        idempotencyKey: action.newKey,
      };
    case 'NEXT_STEP':
      if (state.step === 'input') return { ...state, step: 'review' };
      if (state.step === 'review') return { ...state, step: 'confirm' };
      return state;
    case 'PREV_STEP':
      if (state.step === 'confirm') return { ...state, step: 'review' };
      if (state.step === 'review') return { ...state, step: 'input' };
      return state;
    case 'CONFLICT_409':
      return {
        ...state,
        step: 'input',
        conflictMessage: action.message,
        idempotencyKey: action.newKey,
      };
    case 'SUBMIT_SUCCESS':
      return {
        ...state,
        step: 'result',
        conflictMessage: null,
        createdRequestId: action.requestId,
      };
    default:
      return state;
  }
}
