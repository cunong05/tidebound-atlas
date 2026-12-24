// The seven-step charting quest, from first conversation to the grand relighting.
import { LIGHTHOUSES } from './world.js';

export const QUEST_STEPS = [
  { id:'talk',    title:'Speak with Mara the Cartographer', hint:'Find Mara by the harbor houses. Press E to talk.', target:{ x:860, y:2280, label:'Mara' } },
  { id:'compass', title:'Take the brass compass', hint:'Mara keeps it on the chart table beside her.', target:{ x:845, y:2405, label:'Compass' } },
  { id:'pine',    title:'Relight the Pine Lantern', hint:'Sail north-east to Pinewhisper Isle. Beware wolves.', target:{ x:LIGHTHOUSES[1].x, y:LIGHTHOUSES[1].y, label:'Pine Lantern' } },
  { id:'coral',   title:'Relight the Coral Lantern', hint:'Sail south-east to Coral Dune Cay. Crabs guard it.', target:{ x:LIGHTHOUSES[2].x, y:LIGHTHOUSES[2].y, label:'Coral Lantern' } },
  { id:'frost',   title:'Relight the Frost Lantern', hint:'Sail north-east to Frostveil Isle. Ice sprites circle.', target:{ x:LIGHTHOUSES[3].x, y:LIGHTHOUSES[3].y, label:'Frost Lantern' } },
  { id:'ember',   title:'Defeat the Reef Warden', hint:'Sail to Ember Ruin and wake what sleeps there.', target:{ x:5120, y:2290, label:'Reef Warden' } },
  { id:'grand',   title:'Relight the Grand Lantern', hint:'Sail home to Lantern Harbor and finish the chart.', target:{ x:LIGHTHOUSES[0].x, y:LIGHTHOUSES[0].y, label:'Grand Lantern' } },
];

export function questState() {
  return { step: 0, lit: [false, false, false, false, false], compass: false, bossDown: false, done: false };
}
export function currentStep(q) { return QUEST_STEPS[Math.min(q.step, QUEST_STEPS.length - 1)]; }
export function advance(q) { q.step = Math.min(q.step + 1, QUEST_STEPS.length - 1); return currentStep(q); }
export function litCount(q) { return q.lit.filter(Boolean).length; }
export function distanceLabel(px, py, target) {
  const d = Math.hypot(target.x - px, target.y - py);
  return d < 90 ? 'here' : Math.round(d / 10) + ' m';
}
export function compassBearing(px, py, target) {
  return Math.atan2(target.y - py, target.x - px);
}
// Which quest step each lighthouse belongs to (index into LIGHTHOUSES).
export const LANTERN_STEP = { 0: 6, 1: 2, 2: 3, 3: 4, 4: 5 };
