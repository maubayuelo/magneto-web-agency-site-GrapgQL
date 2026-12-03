/// <reference types="vitest" />
import React from 'react';
import { render, screen } from '@testing-library/react';
import { usePathname } from 'next/navigation';
import { SiteChrome } from './index';

vi.mock('next/navigation', () => ({ usePathname: vi.fn() }));

const renderAt = (pathname: string | null) => {
  vi.mocked(usePathname).mockReturnValue(pathname as unknown as string);
  return render(
    <SiteChrome>
      <header data-testid="chrome">site header</header>
    </SiteChrome>,
  );
};

describe('SiteChrome', () => {
  it.each([['/carte'], ['/en/carte'], ['/fr/carte'], ['/es/carte']])('hides the chrome on %s', (p) => {
    const { container } = renderAt(p);
    expect(container).toBeEmptyDOMElement();
  });

  it.each([['/'], ['/fr'], ['/services'], ['/es/contact'], ['/projects/trepied-trepied-ca'], ['/cartes'], ['/carte/x'], ['/does-not-exist']])(
    'renders the chrome on %s',
    (p) => {
      renderAt(p);
      expect(screen.getByTestId('chrome')).toHaveTextContent('site header');
    },
  );

  it('renders the chrome when the pathname is not available', () => {
    renderAt(null);
    expect(screen.getByTestId('chrome')).toBeInTheDocument();
  });
});
