import React, { useReducer } from 'react';
import { Link, useSearchParams } from 'react-router';
import {
  useCreateBookingRequestMutation,
  useGetResourceByIdQuery,
  useGetResourcesQuery,
} from '../app/workshopApi';
import {
  bookingWizardReducer,
  createInitialWizardState,
} from './bookingWizardReducer';
import { calculatePreliminaryTotalMinor, formatPriceUah } from '../shared/utils/format';
import { StatusPanel } from '../shared/components/StatusPanel';

const newUuid = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : 'key-' + Math.random().toString(36).slice(2, 12);

export const NewBookingWizardPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialId = searchParams.get('resourceId') ?? 'res-03';

  const [state, dispatch] = useReducer(
    bookingWizardReducer,
    createInitialWizardState(initialId, newUuid())
  );

  const { data: listData } = useGetResourcesQuery({ pageSize: 50 });
  const { data: resource, refetch: refetchResource } = useGetResourceByIdQuery(state.resourceId, {
    skip: !state.resourceId,
  });
  const [createBooking, { isLoading: isSubmitting }] = useCreateBookingRequestMutation();

  const preliminaryMinor = resource
    ? calculatePreliminaryTotalMinor(resource.priceMinor, state.quantity)
    : 0;

  const handleConfirmSubmit = async () => {
    if (!resource) return;
    try {
      const created = await createBooking({
        resourceId: resource.id,
        quantity: state.quantity,
        customerCode: state.customerCode.trim(),
        idempotencyKey: state.idempotencyKey,
      }).unwrap();
      dispatch({ type: 'SUBMIT_SUCCESS', requestId: created.id });
    } catch (err: unknown) {
      const apiErr = err as { status?: number; data?: { error?: { message?: string } } };
      if (apiErr?.status === 409) {
        await refetchResource();
        dispatch({
          type: 'CONFLICT_409',
          message:
            apiErr.data?.error?.message ??
            'Залишок вільних місць змінився (409). Перевірте оновлену доступність та підтвердіть кількість.',
          newKey: newUuid(),
        });
      }
    }
  };

  return (
    <section>
      <h1>Майстер бронювання творчого заняття</h1>

      {state.conflictMessage && (
        <StatusPanel kind="error" title="Конфлікт доступності (409)" description={state.conflictMessage} />
      )}

      {state.step === 'input' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            dispatch({ type: 'NEXT_STEP' });
          }}
        >
          <div>
            <label htmlFor="wiz-res">Творче заняття</label>
            <select
              id="wiz-res"
              value={state.resourceId}
              onChange={(e) =>
                dispatch({ type: 'SELECT_RESOURCE', resourceId: e.target.value, newKey: newUuid() })
              }
            >
              {listData?.items.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title} (вільно місць: {r.available})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="wiz-qty">Кількість місць учасника</label>
            <input
              id="wiz-qty"
              type="number"
              min={1}
              max={10000}
              value={state.quantity}
              onChange={(e) =>
                dispatch({
                  type: 'SET_QUANTITY',
                  quantity: Number(e.target.value),
                  newKey: newUuid(),
                })
              }
            />
          </div>
          <div>
            <label htmlFor="wiz-code">Код учасника (вигаданий)</label>
            <input
              id="wiz-code"
              type="text"
              value={state.customerCode}
              onChange={(e) =>
                dispatch({
                  type: 'SET_CUSTOMER_CODE',
                  customerCode: e.target.value,
                  newKey: newUuid(),
                })
              }
            />
          </div>
          {resource && (
            <p>
              Доступно зараз: <strong>{resource.available}</strong> місць. Попередня сума:{' '}
              <strong>{formatPriceUah(preliminaryMinor)}</strong>
            </p>
          )}
          <button type="submit" disabled={!resource || state.quantity < 1}>
            Далі до перевірки
          </button>
        </form>
      )}

      {state.step === 'review' && resource && (
        <div>
          <h2>Крок 2: Перевірка даних бронювання</h2>
          <p>Заняття: {resource.title}</p>
          <p>Кількість місць учасника: {state.quantity} (доступно: {resource.available})</p>
          <p>Попередня вартість: {formatPriceUah(preliminaryMinor)}</p>
          <button type="button" onClick={() => dispatch({ type: 'PREV_STEP' })}>
            Назад
          </button>
          <button type="button" onClick={() => dispatch({ type: 'NEXT_STEP' })}>
            Перейти до підтвердження
          </button>
        </div>
      )}

      {state.step === 'confirm' && resource && (
        <div>
          <h2>Крок 3: Остаточне підтвердження</h2>
          <p>Ключ ідемпотентності: <code>{state.idempotencyKey}</code></p>
          <button type="button" onClick={() => dispatch({ type: 'PREV_STEP' })} disabled={isSubmitting}>
            Назад
          </button>
          <button type="button" onClick={handleConfirmSubmit} disabled={isSubmitting}>
            {isSubmitting ? 'Виконується резервування...' : 'Підтвердити бронювання'}
          </button>
        </div>
      )}

      {state.step === 'result' && state.createdRequestId && (
        <div>
          <StatusPanel
            kind="info"
            title="Бронювання успішно створено!"
            description={`Номер заявки: ${state.createdRequestId}`}
          />
          <Link to={`/bookings/${state.createdRequestId}`}>Перейти до деталей бронювання</Link>
        </div>
      )}
    </section>
  );
};
