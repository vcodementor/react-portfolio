import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { scenes } from './content/scenes';

const user = userEvent.setup();
const office = () => screen.getByRole('region', { name: "Manager's office" });

test('changing the reception answer changes the manager', async () => {
  render(<App />);
  await user.click(screen.getByRole('button', { name: 'I have a project' }));
  expect(within(office()).getByRole('link', { name: 'Send enquiry' })).toBeVisible();
  await user.click(screen.getByRole('button', { name: "I'm hiring" }));
  expect(within(office()).queryByRole('link', { name: 'Send enquiry' })).toBeNull();
  expect(within(office()).getByRole('link', { name: 'Email me' })).toBeVisible();
  expect(screen.getByRole('button', { name: "I'm hiring" })).toHaveAttribute('aria-pressed', 'true');
});
test('the answer can be changed from the menu', async () => {
  render(<App />);
  await user.selectOptions(screen.getByRole('combobox', { name: 'I am here because' }), 'hiring');
  expect(within(office()).queryByRole('link', { name: 'Send enquiry' })).toBeNull();
});
test('the menu lists every scene and marks the current one', () => {
  render(<App />);
  const nav = screen.getByRole('navigation', { name: 'Rooms' });
  scenes.forEach((s) => expect(within(nav).getByRole('button', { name: s.label })).toBeInTheDocument());
  expect(within(nav).getByRole('button', { name: 'Gate' })).toHaveAttribute('aria-current', 'true');
});
test('a menu button scrolls to its scene', async () => {
  const scrolled = vi.spyOn(Element.prototype, 'scrollIntoView');
  render(<App />);
  await user.click(within(screen.getByRole('navigation')).getByRole('button', { name: "Manager's office" }));
  expect(scrolled.mock.contexts[0]).toBe(office());
  scrolled.mockRestore();
});
