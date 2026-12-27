import { tone } from './ui';
import Reveal from '../hooks/Reveal';

// Same wording as the testimonials in assets/file/Data.jsx.
const reviews = [
  { name: 'Harshad Patel', company: 'Appinitial Technologies', role: 'Project Manager',
    content: 'Vivek is a hardworking and detail-oriented software developer who consistently delivers high-quality work. His ability to collaborate effectively with team members and communicate technical concepts clearly is a valuable asset.' },
  { name: 'Chris', company: 'Full Stack Resources', role: 'Project Manager',
    content: 'I had the pleasure of working with Vivek on a complex web development project, and I was impressed with their ability to handle multiple tasks while maintaining the highest level of quality.' },
  { name: 'Seema', company: 'Auroramarine', role: 'Project Manager',
    content: 'Vivek is an exceptional developer and a joy to work with. His passion for programming and problem-solving is unmatched.' },
];
const colors = ['bg-gblue-strong', 'bg-gred', 'bg-ggreen'];

const ReviewsSection = ({ darkMode }) => {
  const t = tone(darkMode, 'yellow');
  return (
    <section id="reviews" className="py-24">
      <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">What clients say</h2>
      <div className="mt-12 grid gap-6">
        {reviews.map((review, i) => (
          <Reveal key={review.name} delay={i * 90}>
            <figure className={`${t.panel} flex h-full flex-col justify-between gap-6 p-7`}>
              <blockquote className="text-lg leading-relaxed">“{review.content}”</blockquote>
              <figcaption className="flex items-center gap-3">
                <span aria-hidden="true" className={`grid h-11 w-11 shrink-0 place-items-center rounded-full font-bold text-white ${colors[i % 3]}`}>
                  {review.name[0]}
                </span>
                <span>
                  <span className="block font-bold">{review.name}</span>
                  <span className={`block text-sm ${t.muted}`}>{review.role} at {review.company}</span>
                </span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
};

export default ReviewsSection;
