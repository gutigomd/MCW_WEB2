import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import {
  useCreateResourceMutation,
  useGetCategoriesQuery,
  useGetResourceByIdQuery,
  useUpdateResourceMutation,
} from '../app/workshopApi';
import { DIFFICULTY_LABELS, DifficultyLevel } from '../shared/types/domain';
import { TagsEditor } from './TagsEditor';
import { StatusPanel } from '../shared/components/StatusPanel';

export const AdminEditorPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const { data: categories } = useGetCategoriesQuery();
  const { data: existing, refetch } = useGetResourceByIdQuery(id!, { skip: !isEdit });
  const [createResource, { isLoading: isCreating }] = useCreateResourceMutation();
  const [updateResource, { isLoading: isUpdating }] = useUpdateResourceMutation();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('cat-01');
  const [priceUah, setPriceUah] = useState('150.00');
  const [available, setAvailable] = useState(10);
  const [startsAt, setStartsAt] = useState('2026-12-05T10:00:00Z');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Beginner');
  const [tags, setTags] = useState<string[]>([]);
  const [conflict409, setConflict409] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (existing) {
      setTitle(existing.title);
      setDescription(existing.description);
      setCategoryId(existing.categoryId);
      setPriceUah((existing.priceMinor / 100).toFixed(2));
      setAvailable(existing.available);
      setStartsAt(existing.details.startsAt);
      setDifficulty(existing.details.difficulty);
      setTags(existing.tags);
    }
  }, [existing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setConflict409(null);
    setFieldErrors({});
    const priceMinor = Math.round(Number(priceUah) * 100);

    try {
      if (isEdit && existing) {
        const updated = await updateResource({
          id: existing.id,
          expectedVersion: existing.version,
          patch: {
            categoryId,
            title,
            description,
            priceMinor,
            available,
            isActive: existing.isActive,
            tags,
            details: { startsAt, difficulty },
          },
        }).unwrap();
        navigate(`/workshops/${updated.id}`);
      } else {
        const created = await createResource({
          categoryId,
          title,
          description,
          priceMinor,
          available,
          isActive: true,
          tags,
          details: { startsAt, difficulty },
        }).unwrap();
        navigate(`/workshops/${created.id}`);
      }
    } catch (err: unknown) {
      const apiErr = err as {
        status?: number;
        data?: { error?: { message?: string; fields?: Record<string, string> } };
      };
      if (apiErr?.status === 409) {
        setConflict409(
          apiErr.data?.error?.message ?? 'Конфлікт версій (409). Перечитайте актуальні дані.'
        );
      } else if (apiErr?.data?.error?.fields) {
        setFieldErrors(apiErr.data.error.fields);
      }
    }
  };

  return (
    <section>
      <h1>{isEdit ? `Редагування заняття ${id}` : 'Створення нового творчого заняття'}</h1>

      {conflict409 && (
        <StatusPanel
          kind="error"
          title="Конфлікт версій при збереженні (409)"
          description={conflict409}
          onRetry={() => refetch()}
        />
      )}

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="ed-title">Назва заняття</label>
          <input id="ed-title" value={title} onChange={(e) => setTitle(e.target.value)} />
          {fieldErrors.title && <span role="alert">{fieldErrors.title}</span>}
        </div>
        <div>
          <label htmlFor="ed-cat">Вид творчості</label>
          <select id="ed-cat" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            {categories?.items.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="ed-price">Вартість (грн)</label>
          <input id="ed-price" type="number" step="0.01" min="0" value={priceUah} onChange={(e) => setPriceUah(e.target.value)} />
        </div>
        <div>
          <label htmlFor="ed-avail">Доступно місць учасника</label>
          <input id="ed-avail" type="number" min="0" max="10000" value={available} onChange={(e) => setAvailable(Number(e.target.value))} />
        </div>
        <div>
          <label htmlFor="ed-starts">Дата і час початку (ISO UTC)</label>
          <input id="ed-starts" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} />
        </div>
        <div>
          <label htmlFor="ed-diff">Рівень складності</label>
          <select id="ed-diff" value={difficulty} onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}>
            {(['Beginner', 'Intermediate', 'Advanced'] as DifficultyLevel[]).map((lvl) => (
              <option key={lvl} value={lvl}>{DIFFICULTY_LABELS[lvl]}</option>
            ))}
          </select>
        </div>
        <TagsEditor tags={tags} onChange={setTags} />
        <button type="submit" disabled={isCreating || isUpdating}>
          Зберегти заняття
        </button>
      </form>
    </section>
  );
};
