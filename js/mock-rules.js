// Mock exam limits, shared by the page and the server (netlify/functions/mock.mjs). No DOM here.
export const CLASSES = ['Algebra 1', 'Geometry', 'Algebra 2', 'Precalculus', 'Calculus', 'Physics'];
export const MAX_Q = 25;      // questions in one exam
export const MAX_PAGES = 5;   // photos, or pages of one PDF
export const BATCH = 3;       // questions written in one call
export const FRIENDS = 3;     // friends who must join after the free exam
