import React from 'react';
import { Link, useParams } from 'react-router';
import { useGetResourceByIdQuery } from '../app/workshopApi';
import { DIFFICULTY_LABELS } from '../shared/types/domain';
import { formatPriceUah, formatUtcDateTime } from '../shared/utils/format';
import { StatusPanel } from '../shared/components/StatusPanel';

const RESOURCE_ID_RE = /^res-\d{2,6}$/;

export const ResourceDetailPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();
  const isValidFormat = RESOURCE_ID_RE.test(id);

  const { data, isLoading, error, refetch } = useGetResourceByIdQuery(id, {
    skip: !isValidFormat,
  });

  if (!isValidFormat) {
    return (
      <StatusPanel
        kind="error"
        title="Некоректний ідентифікатор заняття"
        description={`Ідентифікатор "${id}" не відповідає формату res-XX.`}
      />
    );
  }

  if (isLoading) return <StatusPanel kind="loading" title="Завантаження деталей заняття..." />;

  if (error) {
    const status = 'status' in error ? error.status : 500;
    if (status === 404) {
      return (
        <section>
          <StatusPanel
            kind="error"
            title="Творче заняття не знайдено (404)"
            description="Запис із таким ID відсутній у системі."
          />
          <Link to="/workshops">Повернутися до каталогу</Link>
        </section>
      );
    }
    return (
      <StatusPanel
        kind="error"
        title="Тимчасова помилка сервера при завантаженні заняття"
        onRetry={() => refetch()}
      />
    );
  }

  if (!data) return null;

  return (
    <article>
      <h1>{data.title}</h1>
      <p>{data.description}</p>
      <ul>
        <li>Складність: {DIFFICULTY_LABELS[data.details.difficulty]}</li>
        <li>Початок (UTC): {formatUtcDateTime(data.details.startsAt)}</li>
        <li>Вартість за місце учасника: {formatPriceUah(data.priceMinor)}</li>
        <li>Вільних місць: {data.available}</li>
        <li>Статус: {data.isActive ? 'Активне' : 'Архівоване'}</li>
        <li>Версія запису: {data.version}</li>
      </ul>
      {data.isActive && data.available > 0 ? (
        <Link to={`/bookings/new?resourceId=${data.id}`}>Оформити бронювання</Link>
      ) : (
        <p>Бронювання недоступне (нульовий залишок або запис в архіві).</p>
      )}
    </article>
  );
};
