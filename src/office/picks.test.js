import { pickOf } from './picks';
import { projects } from '../data/projects';

test('every clickable part opens the thing its label names', () => {
  expect(pickOf('screen_p0')).toEqual({ pick: { project: 0 }, label: projects[0].title });
  expect(pickOf('screen_a1').pick).toEqual({ flow: 1 });
  expect(pickOf('model_3_2')).toEqual(pickOf('screen_p3'));
  expect(pickOf('thing_memory_2')).toEqual({ pick: { concept: 4 }, label: 'Memory' });
  expect(pickOf('screen_t4')).toEqual(pickOf('thing_memory'));
  expect(pickOf('ring').label).toBe('Agent loop');
  expect(pickOf('screen_n_claude')).toEqual({ pick: { member: 'claude' }, label: 'Claude' });
  expect(pickOf('screen_tech').pick).toEqual({ tab: 'skills' });
  expect(pickOf('thing_system_4').pick).toEqual({ tab: 'flows' });
  expect(pickOf('screen_blog').pick).toEqual({ tab: 'blogs' });
});

test('decoration and missing entries open nothing', () => {
  for (const name of ['screen_hire', 'screen_p99', 'screen_n_nobody', 'model_99', 'floor', '', undefined]) expect(pickOf(name)).toBeNull();
});
