import { actionsFor } from './contact';

const links = { bookingUrl: 'https://book.example', resumeUrl: '/cv.pdf' };
const ids = (v, l = links) => actionsFor(v, l).map((a) => a.id);

test('each visitor gets their own actions', () => {
  expect(ids('project')).toEqual(['enquiry', 'call']);
  expect(ids('hiring')).toEqual(['resume', 'email']);
  expect(ids('looking')).toEqual(['enquiry', 'call', 'resume', 'email']);
  expect(ids(null)).toEqual(ids('looking'));
});
test('actions without a link are hidden', () => {
  const none = { bookingUrl: '', resumeUrl: '' };
  expect(ids('project', none)).toEqual(['enquiry']);
  expect(ids('hiring', none)).toEqual(['email']);
});
test('the enquiry email is filled in', () => {
  const { href } = actionsFor('project', links)[0];
  expect(href).toMatch(/^mailto:vcodementor@gmail\.com\?subject=Project%20enquiry&body=/);
  expect(decodeURIComponent(href)).toContain('Who will use it?');
});
