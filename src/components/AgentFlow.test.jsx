import { render, screen } from '@testing-library/react';
import AgentFlow from './AgentFlow';

const media = (matches) => () => ({ matches });

test('shows the agent pipeline in order with a moving signal', () => {
  window.matchMedia = media(false);
  const { container } = render(<AgentFlow />);
  expect(screen.getByRole('img').getAttribute('aria-label')).toBe(
    'How an AI agent answers: Question, Retrieve, Reason, Use tools, Check, Answer'
  );
  expect(container.querySelector('animateMotion')).not.toBeNull();
});

test('holds still with reduced motion', () => {
  window.matchMedia = media(true);
  const { container } = render(<AgentFlow />);
  expect(container.querySelector('animateMotion')).toBeNull();
});
