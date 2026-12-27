import { render, screen } from '@testing-library/react';
import AgentFlow from './AgentFlow';

test('names the AI system and every step in order', () => {
  render(<AgentFlow title="RAG" color="#EA4335" steps={[['Retrieve', 'x'], ['Answer', 'y']]} />);
  expect(screen.getByRole('img', { name: 'RAG: Retrieve, Answer' })).toBeInTheDocument();
  expect(screen.getByText('2. Answer')).toBeInTheDocument();
});

test('a signal moves along the steps, but holds still with reduced motion', () => {
  const steps = [['Retrieve', 'x'], ['Answer', 'y']];
  window.matchMedia = () => ({ matches: false });
  const { container, unmount } = render(<AgentFlow title="RAG" color="#EA4335" steps={steps} />);
  expect(container.querySelector('animateMotion')).not.toBeNull();
  unmount();
  window.matchMedia = () => ({ matches: true });
  expect(render(<AgentFlow title="RAG" color="#EA4335" steps={steps} />).container.querySelector('animateMotion')).toBeNull();
});
