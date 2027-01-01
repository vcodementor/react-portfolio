import { fireEvent, render, screen } from '@testing-library/react';
import ProjectsSection from './ProjectsSection';
import { categories, projects } from '../data/projects';

test('each category shows only its projects, and a card still opens its own story', () => {
  const onPick = jest.fn();
  render(<ProjectsSection onPick={onPick} />);
  const shown = () => screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
  expect(shown()).toHaveLength(projects.length);
  for (const { category } of projects) expect(categories).toContain(category);
  for (const name of categories) {
    fireEvent.click(screen.getByRole('button', { name }));
    expect(shown()).toEqual(projects.filter(({ category }) => category === name).map(({ title }) => title));
  }
  fireEvent.click(screen.getByRole('button', { name: 'AI' }));
  fireEvent.click(screen.getByRole('button', { name: /Developer Social Media Toolkit/ }));
  expect(onPick).toHaveBeenCalledWith({ project: projects.findIndex(({ title }) => title === 'Developer Social Media Toolkit') });
});
