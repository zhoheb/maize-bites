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
      .find((b) => b.getAttribute('data-deal-id') === 'brown-jug-happy-hour');
    if (!card) throw new Error('no Brown Jug card');
    await user.click(card);

    const drawer = await screen.findByRole('dialog');
    const skins = within(drawer).getByRole('row', { name: /Potato skins/ });
    expect(skins.textContent).toContain('$10');
    expect(skins.textContent).toContain('$5');
    expect(skins.textContent).toContain('Save $5 (50%)');
    expect(within(drawer).getByRole('row', { name: /Basket of fries/ }).textContent).toContain(
      'Not listed',
    );
  });
});
