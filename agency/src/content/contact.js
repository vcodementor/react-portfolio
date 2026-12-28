export const EMAIL = 'vcodementor@gmail.com';
export const bookingUrl = ''; // paste the calendar link here to show "Book a call"
export const resumeUrl = ''; // put the PDF in public/ and its path here to show "Resume"

const questions = ['What do you want to build?', 'Who will use it?', 'When do you need it?'];
const enquiry = `mailto:${EMAIL}?subject=${encodeURIComponent('Project enquiry')}&body=${encodeURIComponent(questions.join('\r\n\r\n'))}`;

const shown = {
  project: ['enquiry', 'call'],
  hiring: ['resume', 'email'],
  looking: ['enquiry', 'call', 'resume', 'email'],
};

export function actionsFor(visitor, links = { bookingUrl, resumeUrl }) {
  const all = {
    enquiry: ['Send enquiry', enquiry],
    call: ['Book a call', links.bookingUrl],
    resume: ['Resume', links.resumeUrl],
    email: ['Email me', `mailto:${EMAIL}`],
  };
  return shown[visitor ?? 'looking']
    .map((id) => ({ id, label: all[id][0], href: all[id][1] }))
    .filter(({ href }) => href);
}
