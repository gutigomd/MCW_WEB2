import React from 'react';
import { Link } from 'react-router';
import { DIFFICULTY_LABELS, Resource } from '../shared/types/domain';
import { formatPriceUah, formatUtcDateTime } from '../shared/utils/format';

interface ResourceCardProps {
  resource: Resource;
  categoryName: string;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
}

export const ResourceCard: React.FC<ResourceCardProps> = ({
  resource,
  categoryName,
  isFavorite,
  onToggleFavorite,
}) => {
  return (
    <article className="resource-card">
      <header>
        <span className="badge">{categoryName}</span>
        <span className="badge">{DIFFICULTY_LABELS[resource.details.difficulty]}</span>
      </header>
      <h3>
        <Link to={`/workshops/${resource.id}`}>{resource.title}</Link>
      </h3>
      <p>Початок: {formatUtcDateTime(resource.details.startsAt)}</p>
      <p>Вартість: {formatPriceUah(resource.priceMinor)}</p>
      <p>
        Доступно місць учасника:{' '}
        <strong>{resource.available === 0 ? '0 (Місць немає)' : resource.available}</strong>
      </p>
      <div className="tags">
        {resource.tags.map((tag) => (
          <span key={tag} className="tag">
            #{tag}
          </span>
        ))}
      </div>
      <div className="actions">
        <button type="button" onClick={() => onToggleFavorite(resource.id)}>
          {isFavorite ? 'Прибрати з добірки' : 'До добірки'}
        </button>
        <Link to={`/bookings/new?resourceId=${resource.id}`}>Забронювати</Link>
      </div>
    </article>
  );
};
