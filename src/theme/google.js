import { defineTheme } from '@astryxdesign/core/theme';

// The site uses built/, made from this file. After a change:
// npx @astryxdesign/cli@0.7.36 theme build src/theme/google.js --out src/theme/built/google.css
// [light, dark]
export const googleTheme = defineTheme({
  name: 'google',
  tokens: {
    '--color-accent': ['#1A73E8', '#8AB4F8'],
    '--color-on-accent': ['#FFFFFF', '#202124'],
    '--color-background-body': ['#FFFFFF', '#202124'],
    '--color-background-surface': ['#F8F9FA', '#303134'],
    '--color-background-card': ['#FFFFFF', '#303134'],
    '--color-text-primary': ['#202124', '#E8EAED'],
    '--color-text-secondary': ['#5F6368', '#9AA0A6'],
    '--color-border': ['#DADCE0', '#5F6368'],
  },
});
