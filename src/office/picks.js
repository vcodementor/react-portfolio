import { projects } from '../data/projects';
import { team } from '../data/team';
import { architectures } from '../data/architectures';
import { trending } from '../data/ai';

// What a click on a named part of the office opens, and the words that say so. Null: nothing to open.
export function pickOf(name = '') {
  const [, kind, key] = name.match(/^(screen_p|screen_a|screen_c|screen_n_|sign_)(\w+)$/) || [];
  const i = Number(key);
  if (kind === 'screen_p' && projects[i]) return { pick: { project: i }, label: projects[i].title };
  if (kind === 'screen_a' && architectures[i]) return { pick: { flow: i }, label: architectures[i].title };
  if (kind === 'screen_c' && trending[i]) return { pick: { concept: i }, label: trending[i][0] };
  if (kind === 'screen_n_' || kind === 'sign_') {
    const member = team.find(({ id }) => id === key);
    return member ? { pick: { member: key }, label: member.name } : null;
  }
  if (name === 'screen_tech') return { pick: { tab: 'skills' }, label: 'All skills' };
  if (name === 'screen_map') return { pick: { tab: 'flows' }, label: 'AI systems' };
  if (name === 'screen_concepts') return { pick: { tab: 'concepts' }, label: 'All concepts' };
  if (name === 'screen_blog') return { pick: { tab: 'blogs' }, label: 'My blog' };
  return null;
}
