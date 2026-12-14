// Mistakes with the height, the slope and the area of a graph (lesson 21). concepts.js merges them in; same shape as there. DOM-free.
const M = (name, idea, fix, kind, params) => ({ name, idea, fix, figure: { kind, params } });
const one = (id, only) => ({ id, only });
const g = (o) => ({ x: [0, 4, 1], y: [0, 4, 1], xl: 't', yl: 'F', blank: true, ...o });
const line = [[0, 1.2], [4, 3.6]], run = (a, b) => ({ pts: [a, [b[0], a[1]], b], cls: 'qf-pos' });
const cross = { x: [0, 8, 1], y: [-4, 6, 2], xl: 't', yl: 'F', curves: [{ pts: [[0, 0], [2, 6], [5, 0], [7, -4], [8, 0]] }] };
const fall = { x: [0, 6, 1], y: [0, 4, 1], xl: 't', yl: 'P', curves: [{ pts: [[0, 3], [2, 3], [6, 0]] }] };
const spring = { x: [0, 15, 5], y: [0, 12, 3], xl: 'length (cm)', yl: 'F (N)', curves: [{ pts: [[10, 0], [14, 12]] }, run([10, 0], [14, 12])] };

export const GRAPH_MISTAKES = {
  'm-gr-height': M('Reading the height when the slope or area is needed', 'The number on the upright axis is the answer.', 'The height is only what the upright axis says. How quickly it changes is the slope. How much in all is the area.', 'readgraph', { id: 'p-t' }),
  'm-gr-swap': M('Swapping slope and area', 'Slope and area are two names for the same thing.', 'A slope divides the two units. An area multiplies them. Work out the unit, and you see which one fits.', 'readgraph', { id: 'v-t' }),
  'm-gr-slope-for-area': M('Using the slope when the area is needed', 'How steep the graph is tells how much there is in all.', 'Steepness is how quickly the height changes. A total adds up height times width, and that is the area.', 'readgraph', { id: 'F-t' }),
  'm-gr-area-for-slope': M('Using the area when the slope is needed', 'Every graph question is about the area.', 'For "how quickly does it change", divide the rise by the run. That is the slope. The area is for totals.', 'readgraph', { id: 'p-t' }),
  'm-gr-slope-for-height': M('Using the slope when the height is enough', 'You always have to do something with the graph.', 'First read the upright axis. If it already shows what you want, just read the height.', 'readgraph', { id: 'F-t' }),
  'm-gr-twin': M('Not looking at the level axis', 'The area under a force graph always means the same thing.', 'Against time it is the change in momentum. Against position it is the change in kinetic energy. Read the level axis first.', 'readgraph', { id: 'F-x' }),
  'm-gr-start': M('Taking the area as the final value', 'The area tells how much there is at the end.', 'The area is only the change. Add what was there at the start.', 'sketches', { panels: [{ y: 'p', pts: [[0, 0.35], [1, 0.85]] }] }),
  'm-gr-mass': M('Going one step too far', 'The slope of a momentum graph is the acceleration.', 'The slope is the net force. You get the acceleration only after you divide by the mass.', 'readgraph', { id: 'p-t' }),
  'm-gr-total': M('Looking for a total in a slope', 'The slope tells how much has added up so far.', 'A slope belongs to one point. It tells how quickly things change right there. Totals come from areas or heights.', 'readgraph', { id: 'K-x' }),
  'm-gr-origin': M('Using one point instead of two', 'The slope is the height divided by the position.', 'That works only for a line through zero. Take two points on the line and divide the changes.', 'plot', g({ xl: 'x', yl: 'K', curves: [{ pts: line }, run([0.8, 1.68], [3.4, 3.24])] })),
  'm-gr-upside': M('Turning the slope upside down', 'It does not matter which change goes on top.', 'Rise over run: the upright axis goes on top. Write the units into the fraction to check it.', 'plot', g({ xl: 'x', yl: 'K', curves: [{ pts: line }, run([0.8, 1.68], [3.4, 3.24])] })),
  'm-gr-cm': M('Not changing centimeters to meters', 'The numbers on the axis can go straight into the formula.', 'Look at the unit on the axis. One centimeter is 0.01 meters, so change it before you divide.', 'plot', spring),
  'm-gr-box': M('Using the full height the whole time', 'The area is the first height times the whole width.', 'That works only for a level line. Where the line slants, use a triangle. It is half of the rectangle.', 'plot', { ...fall, shade: [[[0, 3], [2, 3], [6, 0]]] }),
  'm-gr-part': M('Counting only the level part', 'When the line starts to fall, nothing more is added.', 'As long as the line is above zero, it still adds area. Count the triangle too.', 'plot', { ...fall, shade: [[[2, 3], [6, 0]]] }),
  'm-gr-peak': M('Picking the highest point of the rate', 'The momentum is greatest when the force is greatest.', 'A weaker push forward still adds momentum. It stops growing only when the force reaches zero.', 'plot', { ...cross, dots: [[5, 0]] }),
  'm-gr-flat': M('Picking the turning point of the wrong graph', 'Where the force graph turns, the momentum graph turns too.', 'The momentum turns around where the force is zero, because its slope is the force.', 'plot', { ...cross, dots: [[5, 0]] }),
  'm-gr-below': M('Adding area that is below the axis', 'More area is always more.', 'Area below the axis counts as negative. It takes away from the total.', 'plot', { ...cross, shade: [[[5, 0], [7, -4], [8, 0]]] }),
};
