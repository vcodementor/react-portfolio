// The AI agents, in the order a project passes through them. Each has one job.
// The desks, the wall, the "How we work" board and the Team page all follow this list.
// Keep id and color on one line: assets-src/office.py reads them. Rebuild the model after changing an id or the order.
export const team = [
  { id: 'perplexity', name: 'Perplexity', role: 'Research and facts', step: 'Research', color: '#4285F4',
    text: 'Finds the facts first, with sources, so the plan is not a guess.',
    does: ['Studies the problem and the people who have it', 'Compares existing solutions and tools', 'Keeps the source next to every fact'],
    gives: 'Research notes with sources' },
  { id: 'grok', name: 'Grok', role: 'Trends and market check', step: 'Market', color: '#EA4335',
    text: 'Checks what people want now, before we design anything.',
    does: ['Follows current trends and public discussion', 'Looks at what competitors offer', 'Points out ideas that are already out of date'],
    gives: 'A short list of what to build and what to skip' },
  { id: 'muse', name: 'Meta Muse', role: 'Creative design', step: 'Design', color: '#FBBC04',
    text: 'Turns the idea into a look: directions, images and assets.',
    does: ['Explores several visual directions', 'Makes images and creative assets', 'Refines the direction I choose'],
    gives: 'The chosen design direction and its assets' },
  { id: 'claude', name: 'Claude', role: 'Architect and main developer', step: 'Build', color: '#34A853',
    text: 'Plans the system and writes the main code with me.',
    does: ['Designs the architecture and the data', 'Splits the work into small, testable steps', 'Writes the backend, AI and core logic'],
    gives: 'A working core and a clear plan' },
  { id: 'gemini', name: 'Gemini', role: 'Interface and browser checks', step: 'Interface', color: '#4285F4',
    text: 'Builds the screens on top and checks them in a browser.',
    does: ['Turns the design into working screens', 'Checks phone, tablet and computer sizes', 'Compares screenshots with the design'],
    gives: 'Screens connected to the core' },
  { id: 'copilot', name: 'GitHub Copilot', role: 'Coding help in the editor', step: 'Polish', color: '#EA4335',
    text: 'Speeds up the small edits while I finish the code by hand.',
    does: ['Completes repetitive code as I type', 'Helps with small fixes and renames', 'Drafts comments and commit messages'],
    gives: 'Finished code, ready for review' },
  { id: 'codex', name: 'Codex', role: 'Code review and tests', step: 'Review', color: '#34A853',
    text: 'Reads the finished code with fresh eyes and tests it.',
    does: ['Looks for bugs and security problems', 'Adds the tests that are missing', 'Checks that each fix really works'],
    gives: 'Reviewed and tested code' },
];

// What happens before the first agent and after the last one: that part is mine.
export const start = { title: 'Your goal', text: 'You tell me what you need. I turn it into a clear brief for the team.', gives: 'My brief' };
export const finish = { title: 'I ship it', text: 'I check everything, decide and put it live. What we learn starts the next round.' };

export const resumeUrl = ''; // put the PDF in public/ and its path here to show the button
