// R07 content definitions; model owns purchasing, production and persistence.
export const FIBER_PASTURE_COST=600;
export const FIBER_ANIMALS={
 goat:{name:'Angora goats',feed:'chard',goods:'mohair',seconds:120,yield:2,cost:160,upgrade:100,expansion:250},
 alpaca:{name:'Alpacas',feed:'wheat',goods:'alpaca-fleece',seconds:150,yield:2,cost:240,upgrade:150,expansion:250}
};
export const FIBER_RECIPES={
 'knitted-hat':{name:'Knitted hat',facility:'textile',needs:{yarn:1},seconds:60,price:40,usage:'Handmade clothing'},
 'mohair-yarn':{name:'Mohair yarn',facility:'textile',needs:{mohair:2},seconds:60,price:38,usage:'Soft specialty textiles'},
 'mohair-sweater':{name:'Mohair sweater',facility:'textile',needs:{'mohair-yarn':2},seconds:120,price:95,usage:'Specialty clothing'},
 'alpaca-yarn':{name:'Alpaca yarn',facility:'textile',needs:{'alpaca-fleece':2},seconds:75,price:46,usage:'Warm specialty textiles'},
 'alpaca-blanket':{name:'Alpaca blanket',facility:'textile',needs:{'alpaca-yarn':2},seconds:150,price:115,usage:'Handwoven home goods'}
};
export const FIBER_GOODS={
 mohair:{name:'Mohair',price:12,usage:'Textile workshop'},
 'alpaca-fleece':{name:'Alpaca fleece',price:15,usage:'Textile workshop'}
};
export const FIBER_ITEMS=[...Object.keys(FIBER_GOODS),...Object.keys(FIBER_RECIPES)];
export const FIBER_REQUIREMENTS={mohair:'goat','mohair-yarn':'goat','mohair-sweater':'goat','alpaca-fleece':'alpaca','alpaca-yarn':'alpaca','alpaca-blanket':'alpaca'};
export const FIBER_ADVENTURE={title:'Threads of the Pasture',intro:'A fiber grower is looking for local farms to raise Angora goats and alpacas. Your wool work has caught my eye. Shall we show them what our village can make?',steps:[
 {title:'Prepare fiber samples',needs:{wool:4,yarn:2},line:'Bring some wool and yarn so I can introduce your work.'},
 {title:'Show finished textiles',needs:{scarf:2,wheat:4},line:'Two scarves will demonstrate your craft, and wheat will help welcome the new animals.'}],
 reward:'Access to Fiber Pasture, new animals and textile recipes.',ending:'The grower is delighted! You can now purchase the adjoining pasture and welcome the animals.'};
