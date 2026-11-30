import React, { useRef, useState } from 'react';
import { validateTagCandidate } from '../shared/utils/format';
import { FieldError } from '../shared/components/FieldError';

interface TagsEditorProps {
  tags: string[];
  onChange: (nextTags: string[]) => void;
}

export const TagsEditor: React.FC<TagsEditorProps> = ({ tags, onChange }) => {
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | undefined>(undefined);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleAdd = () => {
    const validationError = validateTagCandidate(draft, tags);
    if (validationError) {
      setError(validationError);
      inputRef.current?.focus();
      return;
    }
    onChange([...tags, draft.trim()]);
    setDraft('');
    setError(undefined);
    inputRef.current?.focus();
  };

  const handleRemove = (tagToRemove: string) => {
    onChange(tags.filter((tag) => tag !== tagToRemove));
    setError(undefined);
  };

  return (
    <fieldset className="tags-editor">
      <legend>Теги заняття (0–5 шт.)</legend>
      <div className="tag-input-row">
        <label htmlFor="tag-draft-input">Новий тег</label>
        <input
          id="tag-draft-input"
          ref={inputRef}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'tag-draft-error' : undefined}
        />
        <button type="button" onClick={handleAdd}>
          Додати тег
        </button>
      </div>
      <FieldError id="tag-draft-error" message={error} />
      <ul className="tag-list">
        {tags.map((tag) => (
          <li key={tag}>
            <span>{tag}</span>
            <button
              type="button"
              aria-label={`Видалити тег ${tag}`}
              onClick={() => handleRemove(tag)}
            >
              Видалити
            </button>
          </li>
        ))}
      </ul>
    </fieldset>
  );
};
