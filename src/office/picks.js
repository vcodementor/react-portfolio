import { projects } from '../data/projects';
import { team } from '../data/team';
import { architectures } from '../data/architectures';
import { trending } from '../data/ai';
import { things, tours } from './path';

// What a click on a named part of the office opens, and the words that say so. Null: nothing to open.
export function pickOf(name = '') {
  const [, kind, key] = name.match(/^(model_|screen_p|screen_a|screen_t|screen_n_)(\d+|[a-z]+)(_\d+)?$/) || [];
  const i = Number(key);
  if ((kind === 'screen_p' || kind === 'model_') && projects[i]) return { pick: { project: i }, label: projects[i].title };
  if (kind === 'screen_a' && architectures[i]) return { pick: { flow: i }, label: architectures[i].title };
  if (kind === 'screen_t' && trending[i]) return { pick: { concept: i }, label: trending[i][0] };
  if (kind === 'screen_n_') {
    const member = team.find(({ id }) => id === key);
    return member ? { pick: { member: key }, label: member.name } : null;
  }
  // parts of one object get a number behind its name in the file
  const thing = name === 'ring' ? 1 : things.findIndex(([id]) => name.match(/^thing_([a-z]+)/)?.[1] === id);
  if (thing >= 0) return { pick: { concept: thing }, label: trending[thing][0] };
  if (name === 'screen_tech') return { pick: { tab: 'skills' }, label: 'All skills' };
  if (/^(thing_system|screen_core)/.test(name)) return { pick: { tab: 'flows' }, label: 'AI systems' };
  if (name === 'screen_blog') return { pick: { tab: 'blogs' }, label: 'My blog' };
  return null;
}

// everything a visitor can discover, as text so each counts once
export const discoveries = new Set(Object.values(tours).flat().map((name) => pickOf(name)?.pick).filter(Boolean).map((pick) => JSON.stringify(pick)));
