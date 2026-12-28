import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { scenes } from './content/scenes';

const driver = { go: vi.fn(), destroy: vi.fn() };
vi.mock('./world/World.jsx', () => ({
  default: ({ onReady, onFail, onPick }) => (
    <>
      <button type="button" onClick={() => onReady(driver)}>mock ready</button>
      <button type="button" onClick={onFail}>mock fail</button>
      <button type="button" onClick={() => onPick('manager')}>mock pick</button>
    </>
  ),
}));
beforeEach(() => {
  driver.go.mockClear();
  window.history.replaceState(null, ''); // each test is a first visit
});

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
test('losing 3D returns the readable page', async () => {
  const { container } = render(<App />);
  await user.click(await screen.findByText('mock ready'));
  expect(container.querySelector('[data-mode="world"]')).not.toBeNull();
  await user.click(screen.getByText('mock fail'));
  expect(container.querySelector('[data-mode="page"]')).not.toBeNull();
  expect(screen.getByRole('heading', { name: "Hi, I'm Vivek." })).toBeVisible();
  expect(screen.queryByText('mock ready')).toBeNull(); // the 3D is gone for good
});
test('a visitor already at the manager stays there when 3D starts', async () => {
  window.scrollY = 1200; // jsdom puts every section at 0, so the last one counts as in view
  render(<App />);
  await user.click(await screen.findByText('mock ready'));
  expect(driver.go).toHaveBeenCalledWith('manager', { walk: false });
  window.scrollY = 0;
});
test('a visitor at the gate is not moved when 3D starts', async () => {
  render(<App />);
  await user.click(await screen.findByText('mock ready'));
  expect(driver.go).not.toHaveBeenCalled();
});
test('with 3D, a reception choice walks and the menu jumps', async () => {
  render(<App />);
  await user.click(await screen.findByText('mock ready'));
  await user.click(screen.getByRole('button', { name: "I'm hiring" }));
  expect(driver.go).toHaveBeenLastCalledWith('manager', { walk: true });
  await user.click(within(screen.getByRole('navigation')).getByRole('button', { name: 'Reception' }));
  expect(driver.go).toHaveBeenLastCalledWith('reception', { walk: false });
});
test('clicking a person in 3D walks to them', async () => {
  render(<App />);
  await user.click(await screen.findByText('mock ready'));
  await user.click(screen.getByText('mock pick'));
  expect(driver.go).toHaveBeenLastCalledWith('manager', { walk: true });
});
test('a reload returns to the last scene', async () => {
  window.history.replaceState({ scene: 'manager' }, '');
  const scrolled = vi.spyOn(Element.prototype, 'scrollIntoView');
  render(<App />);
  expect(scrolled.mock.contexts[0]).toBe(office());
  scrolled.mockRestore();
  window.history.replaceState(null, '');
});
