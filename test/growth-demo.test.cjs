const test=require("node:test"),assert=require("node:assert/strict");
const {plan,opportunities,explain}=require("../src/lib/growth-demo.cjs");
const base={targetCents:1200000,realizedCents:840000,ticketCents:6000,days:12,slotsPerDay:5};
test("goal gap, progress and capacity are deterministic",()=>{const p=plan(base);assert.equal(p.gap,360000);assert.equal(p.required,60);assert.equal(p.daily,5);assert.equal(p.capacity,60);assert.equal(p.possible,true);assert.equal(p.progress,70);});
test("capacity cannot be overpromised",()=>assert.equal(plan({...base,slotsPerDay:4}).possible,false));
test("completed goal has no remaining appointments",()=>{const p=plan({...base,realizedCents:1300000});assert.equal(p.required,0);assert.equal(p.progress,100)});
test("invalid values fail closed",()=>{for(const x of [{ticketCents:0},{days:0},{targetCents:NaN},{slotsPerDay:-1},{realizedCents:Infinity},{ticketCents:1.5}])assert.equal(plan({...base,...x}).valid,false)});
test("opportunities are ordered and gross estimate is not profit",()=>{const a=opportunities({freeSlots:6,ticketCents:6000,inactiveClients:12,renewals:5,pendingConfirmations:3});assert.deepEqual(a.map(x=>x.id),["confirm","slots","renew","return"]);assert.equal(a[1].grossCents,36000)});
test("missing or invalid inputs do not invent recommendations",()=>{assert.deepEqual(opportunities({}),[]);assert.deepEqual(opportunities({freeSlots:-5,ticketCents:6000}),[])});
test("local explanation does not promise results",()=>{assert.match(explain("capacity",plan(base),[]),/não garante demanda/);assert.match(explain("next",plan(base),[]),/Nenhuma oportunidade/);assert.match(explain("goal",plan(base),[]),/60 atendimentos/)});

const {weeklyPlan,readGoal}=require("../src/lib/growth-demo.cjs");
test("weekly plan respects capacity and remaining target",()=>{assert.deepEqual(weeklyPlan(plan(base),12,5),[{period:1,workdays:7,capacity:35,target:35},{period:2,workdays:5,capacity:25,target:25}]);assert.equal(weeklyPlan(plan({...base,slotsPerDay:4}),12,4).reduce((a,w)=>a+w.target,0),48);assert.equal(weeklyPlan(plan({...base,realizedCents:1300000}),12,5).reduce((a,w)=>a+w.target,0),0);assert.deepEqual(weeklyPlan({valid:false},12,5),[]);assert.deepEqual(weeklyPlan(plan(base),0,5),[]);assert.deepEqual(weeklyPlan(plan(base),12,-1),[]);});
test("local saved settings fail closed and accept valid values",()=>{const v={target:12000,ticket:60,days:12,slots:5};assert.deepEqual(readGoal(JSON.stringify(v)),v);for(const x of [null,"bad","{}","null",JSON.stringify({...v,target:3001}),JSON.stringify({...v,ticket:61}),JSON.stringify({...v,days:32}),JSON.stringify({...v,slots:-1})])assert.equal(readGoal(x),null);});
test("explanation handles missing, infeasible and present recommendation",()=>{assert.match(explain("next",{valid:false},[]),/Revise/);assert.match(explain("capacity",plan({...base,slotsPerDay:0}),[]),/não cobre/);assert.match(explain("next",plan(base),opportunities({pendingConfirmations:2})),/2 reservas/);});
