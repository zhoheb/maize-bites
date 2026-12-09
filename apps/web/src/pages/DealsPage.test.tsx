import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '../test/api-mock';
import { DealsPage } from './DealsPage';

describe('DealsPage', () => {
  it('opens a deal to show its deal and regular prices', async () => {
    const { user } = renderApp(<DealsPage />);
    const all = screen.getByRole('region', { name: /All deals/i });
    const card = within(all)
      .getAllByRole('button')
      .find((b) => b.getAttribute('data-deal-id') === 'bigalora-happy-hour');
    if (!card) throw new Error('no Bigalora card');
    await user.click(card);

    const drawer = await screen.findByRole('dialog');
    const fries = within(drawer).getByRole('row', { name: /Tuscan fries/ });
    expect(fries.textContent).toContain('$8.50');
    expect(fries.textContent).toContain('$6');
    expect(fries.textContent).toContain('Save $2.50 (29%)');
    expect(within(drawer).getByRole('row', { name: /Pizza fritta/ }).textContent).toContain(
      'Not listed',
    );
  });
});
