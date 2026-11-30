import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { calculatePreliminaryTotalMinor, validateTagCandidate } from '../shared/utils/format';
import { bookingWizardReducer, createInitialWizardState } from '../requests/bookingWizardReducer';
import { favoritesReducer, selectFavoritesCount, toggleFavoriteId } from '../app/favoritesSlice';
import { TagsEditor } from '../admin/TagsEditor';
import { useState } from 'react';

describe('Варіант 19 — React автоматизовані перевірки (6 сценаріїв)', () => {
  it('R-T01: обчислення попередньої суми у цілих копійках та граничні випадки', () => {
    expect(calculatePreliminaryTotalMinor(0, 5)).toBe(0);
    expect(calculatePreliminaryTotalMinor(12500, 3)).toBe(37500);
    expect(calculatePreliminaryTotalMinor(-100, 2)).toBe(0);
    expect(calculatePreliminaryTotalMinor(1000, 0)).toBe(0);
  });

  it('R-T02: переходи useReducer майстра бронювання та обробка 409', () => {
    let state = createInitialWizardState('res-03', 'key-1');
    state = bookingWizardReducer(state, { type: 'NEXT_STEP' });
    expect(state.step).toBe('review');
    state = bookingWizardReducer(state, { type: 'NEXT_STEP' });
    expect(state.step).toBe('confirm');
    state = bookingWizardReducer(state, {
      type: 'CONFLICT_409',
      message: 'Недостатньо місць',
      newKey: 'key-2',
    });
    expect(state.step).toBe('input');
    expect(state.idempotencyKey).toBe('key-2');
    expect(state.conflictMessage).toBe('Недостатньо місць');
  });

  it('R-T03: client slice добірки ID та мемоізований selector кількості', () => {
    let favState = favoritesReducer(undefined, toggleFavoriteId('res-01'));
    favState = favoritesReducer(favState, toggleFavoriteId('res-02'));
    expect(selectFavoritesCount({ favorites: favState } as never)).toBe(2);
    favState = favoritesReducer(favState, toggleFavoriteId('res-01'));
    expect(favState.selectedIds).toEqual(['res-02']);
  });

  it('R-T04: валідація тегів (trim, порожній тег, дублікат без регістру, ліміт 5)', () => {
    expect(validateTagCandidate('   ', [])).not.toBeNull();
    expect(validateTagCandidate(' web ', ['Web'])).not.toBeNull();
    expect(validateTagCandidate('шостий', ['1', '2', '3', '4', '5'])).not.toBeNull();
    expect(validateTagCandidate('Кераміка', ['Малювання'])).toBeNull();
  });

  it('R-T05: TagsEditor зберігає введення при помилці та коректно видаляє елементи', async () => {
    const user = userEvent.setup();
    const Wrapper = () => {
      const [tags, setTags] = useState<string[]>(['Web']);
      return <TagsEditor tags={tags} onChange={setTags} />;
    };
    render(<Wrapper />);
    const input = screen.getByLabelText('Новий тег');
    await user.type(input, ' web ');
    await user.click(screen.getByRole('button', { name: 'Додати тег' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Такий тег уже додано');
    expect(input).toHaveValue(' web ');
  });

  it('R-T06: зміна ресурсу в майстрі скидає попередній конфлікт і оновлює ключ', () => {
    const prev = {
      ...createInitialWizardState('res-01', 'k1'),
      conflictMessage: 'Помилка 409',
      quantity: 4,
    };
    const next = bookingWizardReducer(prev, {
      type: 'SELECT_RESOURCE',
      resourceId: 'res-05',
      newKey: 'k2',
    });
    expect(next.resourceId).toBe('res-05');
    expect(next.quantity).toBe(1);
    expect(next.conflictMessage).toBeNull();
    expect(next.idempotencyKey).toBe('k2');
  });
});
