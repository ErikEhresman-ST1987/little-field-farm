// R06 Harvest Festival: one milestone-driven agricultural exhibition, not a holiday.
// State transitions and persistence belong to model.mjs; opportunities owns the shared pacing window.
export const FESTIVAL_PREP={apple:4,bread:3,lemonade:2};
export const EXHIBITS={
 wheat:{title:'Grain display',quantity:6,feedback:'Your golden wheat is beautifully arranged. I can show visitors how local grain reaches the bakery.'},
 strawberry:{title:'Berry display',quantity:6,feedback:'These colorful berries look wonderful! They would make delicious fresh desserts.'},
 squash:{title:'Vegetable display',quantity:6,feedback:'Look at those lovely shapes and colors! My students will enjoy learning about summer squash.'}
};
export const freshFestival=()=>({stage:0,active:false,offers:0,exhibit:null});
export function festivalEligible(s,canSupply){
 const f=s.festival;
 return !!f&&f.stage<4&&s.opportunities.progress.andy.done&&Object.keys(FESTIVAL_PREP).every(k=>canSupply(s,k));
}
export function validateFestival(s){
 const f=s.festival;
 if(!f||!Number.isInteger(f.stage)||f.stage<0||f.stage>4||typeof f.active!=='boolean'||
 !Number.isSafeInteger(f.offers)||f.offers<0||f.offers>1e9||
 (f.stage>=3?!Object.hasOwn(EXHIBITS,f.exhibit):f.exhibit!==null)||
 (f.offers===0&&(f.active||f.stage!==0))||
 (f.offers>0&&(!s.opportunities.progress.andy.done||!s.opportunities.last))||
 (f.active&&(f.stage===4||s.opportunities.active!==null)))throw Error('Invalid Harvest Festival progress.');
 return {stage:f.stage,active:f.active,offers:f.offers,exhibit:f.exhibit};
}
