/** Server-side checks for the JavaScript learning lab. */
export const exerciseChecks: Record<string, string[]> = {
  label: ['getUserLabel({name:"Ada",id:7}) === "Ada#7"', 'getUserLabel({name:"Lin",id:0}) === "Lin#0"'],
  city: ['getCity({address:{city:"Paris"}}) === "Paris"', 'getCity({address:{city:"Rome"}}) === "Rome"'],
  role: ['getRole({}) === "reader"', 'getRole({role:null}) === null', 'getRole({role:"admin"}) === "admin"'],
  merge: ['JSON.stringify(mergeOptions({a:1},{a:2})) === \'{"a":2}\'', '(() => { const a = {a:1}; const b = mergeOptions(a,{b:2}); return b !== a && b.a === 1 && b.b === 2; })()'],
  sum: ['sum(1,2,3) === 6', 'sum() === 0'],
  name: ['(() => { const a={name:"Ada",id:1}; const b=withName(a,"Lin"); return b!==a && a.name==="Ada" && b.name==="Lin" && b.id===1; })()', 'withName({id:2},"Jo").name === "Jo"'],
  clone: [
    'deepClone(3) === 3 && deepClone(null) === null',
    '(() => { const d=new Date(123); const c=deepClone(d); return c !== d && c instanceof Date && +c === +d; })()',
    '(() => { const a={x:[{n:1}]}; const b=deepClone(a); b.x[0].n=2; return b!==a && b.x!==a.x && a.x[0].n===1; })()',
    '(() => { const child={n:1}; const a={left:child,right:child}; a.self=a; const b=deepClone(a); return b!==a && b.self===b && b.left===b.right && b.left!==child; })()',
  ],
  counts: ['(() => { const m=countWords(["a","b","a"]); return m instanceof Map && m.get("a")===2 && m.get("b")===1 && m.size===2; })()', 'countWords([]).size === 0'],
  unique: ['JSON.stringify(uniqueValues([2,1,2])) === "[2,1]"', 'JSON.stringify(uniqueValues([])) === "[]"'],
  store: ['(() => { const s=createPrivateStore(), k={}; s.set(k,5); return s.get(k)===5 && s.get({})===undefined; })()'],
  modules: ['moduleExample().sum(2,3) === 5', 'moduleExample().format("Ada") === "Hello, Ada"'],
  curry: ['curry((a,b)=>a+b)(2)(3) === 5', 'curry((a,b,c)=>a+b+c)(1)(2,3) === 6', '(() => { const add=curry((a,b)=>a+b)(2); return add(3)===5 && add(4)===6; })()'],
  compose: ['compose(x=>x*2,x=>x+1)(3) === 8', 'compose()(5) === 5', 'compose(x=>x*2,x=>x+1,x=>x-3)(5) === 6'],
  flatten: ['JSON.stringify(flatten([1,[2,[3]]],1)) === "[1,2,[3]]"', 'JSON.stringify(flatten([])) === "[]"', 'JSON.stringify(flatten([1,[2,[3]]])) === "[1,2,3]"'],
};
