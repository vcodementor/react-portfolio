import { fireEvent, render, screen } from '@testing-library/react';
import ProjectStory from './ProjectStory';

const project = { title: 'Demo', description: 'd', tech: ['React'], link: 'https://example.com', idea: 'An idea' };

test('shows only the story fields that have text', () => {
  const onBack = jest.fn();
  render(<ProjectStory project={project} onBack={onBack} />);
  expect(screen.getByRole('heading', { name: 'Idea' })).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'Result' })).toBeNull();
  expect(screen.getByRole('link', { name: /live site/i })).toHaveAttribute('href', project.link);
  fireEvent.click(screen.getByRole('button', { name: 'All projects' }));
  expect(onBack).toHaveBeenCalled();
});

test('a project without a live site has no link', () => {
  render(<ProjectStory project={{ ...project, link: undefined }} onBack={() => {}} />);
  expect(screen.queryByRole('link')).toBeNull();
});

test('a repository link says it opens the code', () => {
  render(<ProjectStory project={{ ...project, link: 'https://github.com/a/b' }} onBack={() => {}} />);
  expect(screen.getByRole('link', { name: 'View code on GitHub' })).toBeInTheDocument();
});
