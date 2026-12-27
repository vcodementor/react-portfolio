import { formatPost } from './format';

test('cleans titles, dates and images', () => {
  const post = formatPost({
    title: 'A &amp; B', link: 'https://x', categories: [],
    pubDate: '2025-07-20 10:00:00', description: '<p>Hi</p>',
    content: '<img src="https://medium.com/_/stat?x"><img src="https://cdn/a.png">',
  });
  expect(post.title).toBe('A & B');
  expect(post.date).toBe(new Date(2025, 6, 20).toLocaleDateString());
  expect(post.image).toBe('https://cdn/a.png');
  expect(post.category).toBe('General');
  expect(formatPost({ title: 't', content: '', description: '', categories: [] }))
    .toMatchObject({ image: null, date: '' });
});

test('rejects unsafe links and survives missing fields', () => {
  const post = formatPost({ title: 't', link: 'javascript:alert(1)' });
  expect(post.link).toBe('#');
  expect(post.category).toBe('General');
});
