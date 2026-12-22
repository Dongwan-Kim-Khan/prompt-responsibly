// Pixel art as text: one letter per pixel, `.` is see-through. The build turns these into icons.
export const COLORS = {
  k: '#04121f', // outline
  t: '#2f7694', // frame
  n: '#0a2a49', // panel
  w: '#fffbe0', // highlight
  y: '#f7d51d', // yellow
  d: '#9a7a06', // yellow in shade
}

// A chat bubble with something to say.
export const BUBBLE = [
  '................',
  '.kkkkkkkkkkkkkk.',
  'kttttttttttttttk',
  'ktnnnnwyydnnnntk',
  'ktnnnnwyydnnnntk',
  'ktnnnnwyydnnnntk',
  'ktnnnnwyydnnnntk',
  'ktnnnnwyydnnnntk',
  'ktnnnnnnnnnnnntk',
  'ktnnnnwyydnnnntk',
  'ktnnnnydddnnnntk',
  'kttttnntttttttkk',
  '.kkktnntkkkkkkk.',
  '...ktntk........',
  '...kttk.........',
  '...kkk..........',
]

// The exclamation mark on the toast; overlay.js holds the same drawing.
export const BANG = ['wyyd', 'wyyd', 'wyyd', 'wyyd', 'wyyd', '....', 'wyyd', 'yddd']
