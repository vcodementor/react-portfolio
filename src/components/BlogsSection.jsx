import { useEffect, useState } from 'react';

import axios from 'axios';
import { formatPost } from '../blog/format';
import Reveal from '../hooks/Reveal';
import { tone } from './ui';

const BlogsSection = ({ darkMode }) => {
  const [blogs, setBlogs] = useState([]);
  const [failed, setFailed] = useState(false);
  const t = tone(darkMode, 'green');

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
      <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">Latest writing</h2>
      <p className={`mt-3 text-lg ${t.muted}`}>Insights and tutorials from my Medium blog</p>
      {failed && (
        <p className="mt-8 text-lg">
          Posts are unavailable.{' '}
          <a className={`underline ${t.accent}`} href="https://medium.com/@vcodementor" target="_blank" rel="noopener noreferrer">Read them on Medium.</a>
        </p>
      )}
      <div className="mt-6 grid gap-5">
        {blogs.map((blog, i) => (
          <Reveal key={blog.link + i} delay={(i % 3) * 90}>
            <a href={blog.link} target="_blank" rel="noopener noreferrer" className={`${t.panel} group flex h-full flex-col overflow-hidden`}>
              {blog.image && <img src={blog.image} alt="" loading="lazy" className="h-40 w-full object-cover" />}
              <div className="flex flex-1 flex-col p-6">
                <p className={`text-sm font-bold ${t.accent}`}>{blog.category}</p>
                <h3 className="mt-1 text-lg font-bold group-hover:underline">{blog.title}</h3>
                <p className={`mt-2 flex-1 text-sm leading-relaxed ${t.muted}`}>{blog.excerpt}</p>
                <p className={`mt-4 flex justify-between text-sm ${t.muted}`}>
                  <span>{blog.date}</span>
                  <span>{blog.readTime}</span>
                </p>
              </div>
            </a>
          </Reveal>
        ))}
      </div>
      {blogs.length > 0 && ( // the feed only carries the newest posts
        <p className="mt-6"><a className={`font-bold underline ${t.accent}`} href="https://medium.com/@vcodementor" target="_blank" rel="noopener noreferrer">All posts on Medium</a></p>
      )}
    </section>
  );
};

export default BlogsSection;
