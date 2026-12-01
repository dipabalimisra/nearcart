import { render, screen } from '@testing-library/react';
import App from './App';

test('renders NearCart brand and 10 MINS badge', () => {
  render(<App />);
  const brandNears = screen.getAllByText(/Near/i);
  const brandCarts = screen.getAllByText(/Cart/i);
  const etaBadges = screen.getAllByText(/10 MINS/i);
  expect(brandNears.length).toBeGreaterThan(0);
  expect(brandCarts.length).toBeGreaterThan(0);
  expect(etaBadges.length).toBeGreaterThan(0);
});
