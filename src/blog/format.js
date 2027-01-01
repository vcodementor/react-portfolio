const parse = (html) => new DOMParser().parseFromString(html || '', 'text/html');
const text = (html) => parse(html).body.textContent.trim();

// Medium sends tags like front-end-development
const label = (tag) => (tag.length < 4 ? tag.toUpperCase() : tag[0].toUpperCase() + tag.slice(1).replace(/-/g, ' ')).replace(/^Ai /, 'AI ');

export function formatPost(item) {
  const [y, m, d] = (item.pubDate || '').slice(0, 10).split('-').map(Number);
  return {
    title: text(item.title),
    excerpt: text(item.description).slice(0, 110).replace(/\W*\s+\S*$/, '') + '…', // ends on a whole word
    date: y ? new Date(y, m - 1, d).toLocaleDateString('en-CA', { day: 'numeric', month: 'short', year: 'numeric' }) : '',
    readTime: `${Math.ceil((item.content || '').length / 1000)} min read`,
    category: label((item.categories || [])[0] || 'General'),
    link: /^https:\/\//.test(item.link) ? item.link : '#',
  };
}
