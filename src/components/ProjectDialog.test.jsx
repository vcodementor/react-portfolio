import { fireEvent, render, screen } from '@testing-library/react';
import ProjectDialog from './ProjectDialog';

const project = { title: 'Demo', description: 'd', tech: ['React'], link: 'https://example.com', idea: 'An idea' };

test('shows only the story fields that have text', () => {
  render(<ProjectDialog project={project} onClose={() => {}} />);
  expect(screen.getByRole('heading', { name: 'Idea' })).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'Result' })).toBeNull();
  expect(screen.getByRole('link', { name: /live site/i })).toHaveAttribute('href', project.link);
});

test('close button and Escape both close', () => {
  const onClose = jest.fn();
  const { container } = render(<ProjectDialog project={project} onClose={onClose} />);
  fireEvent.click(screen.getByRole('button', { name: 'Close' }));
  fireEvent(container.querySelector('dialog'), new Event('close'));
  expect(onClose).toHaveBeenCalledTimes(2);
});
