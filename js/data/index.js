// The data layer. Pages and components ask here for anything that changes (the canvas's data-live
// values) and never call Supabase directly. Two adapters share one interface:
//   studentsCount()      -> Promise<number>   students-count (public)
//   cachedStudentsCount()-> number            last known count, for a first paint without waiting
//   topSharers(n)        -> Promise<[{ no, name, referrals, avatar }]>  top-sharers (public)
//   sampleFoxes()        -> [avatar]          foxes beside the student count
//   unlockProgress()     -> { streak, questions, lessons, friends }     unlock-progress, share-card
//   accountFox()         -> avatar            account-fox
import { DATA_MODE } from './mode.js';
import { mock } from './mock.js';
import { live } from './live.js';

export { DATA_MODE };
export const data = DATA_MODE === 'mock' ? mock : live;
