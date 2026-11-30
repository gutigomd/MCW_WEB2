import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { useGetCategoriesQuery, useGetResourcesQuery } from '../app/workshopApi';
import { selectFavoriteIds, toggleFavoriteId } from '../app/favoritesSlice';
import { DIFFICULTY_LABELS, DifficultyLevel } from '../shared/types/domain';
import { useDebouncedValue } from '../shared/hooks/useDebouncedValue';
import { ResourceCard } from './ResourceCard';
import { StatusPanel } from '../shared/components/StatusPanel';

const VALID_DIFFICULTIES: DifficultyLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export const CatalogPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const dispatch = useDispatch();
  const favoriteIds = useSelector(selectFavoriteIds);

  const rawQ = searchParams.get('q') ?? '';
  const [searchInput, setSearchInput] = useState(rawQ);
  const debouncedQ = useDebouncedValue(searchInput, 300);

  const categoryId = searchParams.get('categoryId') ?? '';
  const rawDiff = searchParams.get('value') as DifficultyLevel | null;
  const difficulty = rawDiff && VALID_DIFFICULTIES.includes(rawDiff) ? rawDiff : undefined;
  const dateFrom = searchParams.get('dateFrom') ?? '';
  const dateTo = searchParams.get('dateTo') ?? '';
  const rawMinAvail = Number(searchParams.get('minAvailable'));
  const minAvailable = Number.isInteger(rawMinAvail) && rawMinAvail > 0 ? rawMinAvail : undefined;
  const sort = (searchParams.get('sort') as 'title' | 'priceAsc' | 'priceDesc' | 'dateAsc') || 'dateAsc';
  const rawPage = Number(searchParams.get('page'));
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const { data: catData } = useGetCategoriesQuery();
  const { data, isLoading, isFetching, isError, refetch } = useGetResourcesQuery({
    q: debouncedQ || undefined,
    categoryId: categoryId || undefined,
    field: difficulty ? 'difficulty' : undefined,
    value: difficulty,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
    minAvailable,
    sort,
    page,
    pageSize: 6,
  });

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    catData?.items.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [catData]);

  const updateFilter = (patch: Record<string, string | undefined>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([k, v]) => {
      if (!v) next.delete(k);
      else next.set(k, v);
    });
    next.set('page', '1');
    setSearchParams(next);
  };

  return (
    <section>
      <h1>Каталог творчих занять</h1>
      <form className="filters-grid" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor="filter-q">Пошук за назвою або описом</label>
          <input
            id="filter-q"
            type="search"
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              updateFilter({ q: e.target.value || undefined });
            }}
          />
        </div>
        <div>
          <label htmlFor="filter-cat">Вид творчості</label>
          <select
            id="filter-cat"
            value={categoryId}
            onChange={(e) => updateFilter({ categoryId: e.target.value || undefined })}
          >
            <option value="">Усі види творчості</option>
            {catData?.items.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="filter-diff">Рівень складності</label>
          <select
            id="filter-diff"
            value={difficulty ?? ''}
            onChange={(e) =>
              updateFilter({
                field: e.target.value ? 'difficulty' : undefined,
                value: e.target.value || undefined,
              })
            }
          >
            <option value="">Будь-яка складність</option>
            {VALID_DIFFICULTIES.map((lvl) => (
              <option key={lvl} value={lvl}>
                {DIFFICULTY_LABELS[lvl]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="filter-from">Дата від (UTC)</label>
          <input
            id="filter-from"
            type="date"
            value={dateFrom}
            onChange={(e) => updateFilter({ dateFrom: e.target.value || undefined })}
          />
        </div>
        <div>
          <label htmlFor="filter-to">Дата до (UTC)</label>
          <input
            id="filter-to"
            type="date"
            value={dateTo}
            onChange={(e) => updateFilter({ dateTo: e.target.value || undefined })}
          />
        </div>
        <div>
          <label htmlFor="filter-avail">Місць учасника від (N)</label>
          <input
            id="filter-avail"
            type="number"
            min={1}
            value={minAvailable ?? ''}
            onChange={(e) => updateFilter({ minAvailable: e.target.value || undefined })}
          />
        </div>
        <div>
          <label htmlFor="filter-sort">Сортування</label>
          <select
            id="filter-sort"
            value={sort}
            onChange={(e) => updateFilter({ sort: e.target.value })}
          >
            <option value="dateAsc">За часом початку (спочатку найближчі)</option>
            <option value="priceAsc">За ціною (зростання)</option>
            <option value="priceDesc">За ціною (спадання)</option>
            <option value="title">За назвою (А–Я)</option>
          </select>
        </div>
      </form>

      {isFetching && !isLoading && <p role="status">Оновлення списку занять...</p>}

      {isLoading ? (
        <StatusPanel kind="loading" title="Завантаження каталогу творчих занять..." />
      ) : isError ? (
        <StatusPanel
          kind="error"
          title="Не вдалося завантажити заняття"
          description="Перевірте з'єднання з API або повторіть запит."
          onRetry={() => refetch()}
        />
      ) : !data || data.items.length === 0 ? (
        <StatusPanel
          kind="empty"
          title="За обраними параметрами занять не знайдено"
          description="Спробуйте змінити рівень складності, діапазон UTC-дат або кількість місць."
        />
      ) : (
        <>
          <div className="cards-grid">
            {data.items.map((item) => (
              <ResourceCard
                key={item.id}
                resource={item}
                categoryName={categoryMap.get(item.categoryId) ?? item.categoryId}
                isFavorite={favoriteIds.includes(item.id)}
                onToggleFavorite={(id) => dispatch(toggleFavoriteId(id))}
              />
            ))}
          </div>
          <nav aria-label="Пагінація каталогу" className="pagination">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => {
                const next = new URLSearchParams(searchParams);
                next.set('page', String(page - 1));
                setSearchParams(next);
              }}
            >
              Попередня
            </button>
            <span>
              Сторінка {data.page} (всього знайдено: {data.total})
            </span>
            <button
              type="button"
              disabled={data.page * data.pageSize >= data.total}
              onClick={() => {
                const next = new URLSearchParams(searchParams);
                next.set('page', String(page + 1));
                setSearchParams(next);
              }}
            >
              Наступна
            </button>
          </nav>
        </>
      )}
    </section>
  );
};
