const parse = (html) => new DOMParser().parseFromString(html || '', 'text/html');
const text = (html) => parse(html).body.textContent.trim();

export function formatPost(item) {
  const [y, m, d] = (item.pubDate || '').slice(0, 10).split('-').map(Number);
  const image = [...parse(item.content).images]
    .map((img) => img.getAttribute('src'))
    .find((src) => src?.startsWith('https://') && !src.includes('/_/stat'));
  return {
    title: text(item.title),
    excerpt: text(item.description).slice(0, 150) + '...',
    date: y ? new Date(y, m - 1, d).toLocaleDateString() : '',
    readTime: `${Math.ceil((item.content || '').length / 1000)} min read`,
    category: (item.categories || [])[0] || 'General',
    link: /^https:\/\//.test(item.link) ? item.link : '#',
    image: image || null,
  };
}
