import { formatPost } from './format';

test('cleans titles, dates, tags and excerpts', () => {
  const post = formatPost({
    title: 'A &amp; B', link: 'https://x', categories: ['front-end-development'],
    pubDate: '2025-07-20 10:00:00', description: `<p>${'whole words only '.repeat(12)}</p>`, content: '',
  });
  expect(post.title).toBe('A & B');
  expect(post.date).toMatch(/Jul.*20.*2025/);
  expect(post.category).toBe('Front end development');
  expect(post.excerpt).toMatch(/ (whole|words|only)…$/);
  expect(formatPost({ title: 't', categories: ['aws'] }).category).toBe('AWS');
  expect(formatPost({ title: 't', content: '', description: '', categories: [] }))
    .toMatchObject({ date: '' });
});

test('rejects unsafe links and survives missing fields', () => {
  const post = formatPost({ title: 't', link: 'javascript:alert(1)' });
  expect(post.link).toBe('#');
  expect(post.category).toBe('General');
});
