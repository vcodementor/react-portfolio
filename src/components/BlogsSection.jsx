import { useEffect, useState } from 'react';

import axios from 'axios';
import { formatPost } from '../blog/format';
import { tone } from './ui';

const BlogsSection = ({ darkMode }) => {
  const [blogs, setBlogs] = useState([]);
  const [failed, setFailed] = useState(false);
  const t = tone(darkMode);

  useEffect(() => {
    const fetchMediumFeed = async () => {
      try {
        const response = await axios.get(
          'https://api.rss2json.com/v1/api.json?rss_url=https://medium.com/feed/@vcodementor'
        );
        const items = response.data.items;

        const formattedBlogs = items.map(formatPost);

        setBlogs(formattedBlogs);
      } catch (error) {
        console.error('Error fetching Medium RSS feed:', error);
        setFailed(true);
      }
    };

    fetchMediumFeed();
  }, []);

  return (
    <section id="blogs" className="py-24">
      <h3 className="font-medium">Latest writing</h3>
      <p className={`mt-1 text-sm ${t.muted}`}>From my Medium blog</p>
      {failed && (
        <p className="mt-6 text-sm">
          Posts are unavailable.{' '}
          <a className={`underline ${t.accent}`} href="https://medium.com/@vcodementor" target="_blank" rel="noopener noreferrer">Read them on Medium.</a>
        </p>
      )}
      <ul className="mt-2">
        {blogs.map((blog, i) => (
          <li key={blog.link + i} className={`border-b py-5 last:border-b-0 ${darkMode ? 'border-ink-muted/25' : 'border-paper-muted/20'}`}>
            <a href={blog.link} target="_blank" rel="noopener noreferrer" className="group block">
              <p className={`flex justify-between gap-4 text-sm ${t.muted}`}><span>{blog.category}</span><span>{blog.date}</span></p>
              <h4 className="mt-1 font-medium underline-offset-4 group-hover:underline">{blog.title}</h4>
              <p className={`mt-1 text-sm ${t.muted}`}>{blog.excerpt}</p>
              <p className={`mt-2 text-sm ${t.muted}`}>{blog.readTime}</p>
            </a>
          </li>
        ))}
      </ul>
      {blogs.length > 0 && ( // the feed only carries the newest posts
        <p className="mt-4"><a className={`font-medium underline underline-offset-4 ${t.accent}`} href="https://medium.com/@vcodementor" target="_blank" rel="noopener noreferrer">All posts on Medium</a></p>
      )}
    </section>
  );
};

export default BlogsSection;
