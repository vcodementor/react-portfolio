import { pickOf } from './picks';
import { projects } from '../data/projects';

test('every clickable part opens the thing its label names', () => {
  expect(pickOf('screen_p0')).toEqual({ pick: { project: 0 }, label: projects[0].title });
  expect(pickOf('screen_a1').pick).toEqual({ flow: 1 });
  expect(pickOf('screen_c2').pick).toEqual({ concept: 2 });
  expect(pickOf('sign_claude')).toEqual({ pick: { member: 'claude' }, label: 'Claude' });
  expect(pickOf('screen_n_claude').pick).toEqual({ member: 'claude' });
  expect(pickOf('screen_tech').pick).toEqual({ tab: 'skills' });
  expect(pickOf('screen_map').pick).toEqual({ tab: 'flows' });
  expect(pickOf('screen_concepts').pick).toEqual({ tab: 'concepts' });
  expect(pickOf('screen_blog').pick).toEqual({ tab: 'blogs' });
});

test('decoration and missing entries open nothing', () => {
  for (const name of ['screen_hire', 'screen_p99', 'sign_nobody', 'floor', '', undefined]) expect(pickOf(name)).toBeNull();
});
