// Offline only. No credentials or external data needed. Run explicitly with node --test.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { price, profiles, aggregate, compare } from './prices.mjs';
import { cases, grade, selective } from './cases.mjs';
import { options } from './cli.mjs';
import { engine, replay } from './replay.mjs';

test('no accidental paid runs, credential fall-through or open-ended sweeps', () => {
  const data=['--file','qasper-dev-v0.3.json','--format','qasper','--limit','1'];
  assert.throws(()=>options([]),/--file/);
  assert.throws(()=>options(['plan','--file','test.jsonl','--limit','1']),/--format/);
  assert.throws(()=>options(['plan','--format','jsonl','--file','test.jsonl','--limit','1']),/--source/);
  assert.equal(options(data).command,'plan');
  for (const extra of [[], ['--confirm'], ['--billing','api'], ['--billing','auto','--confirm'],
    ['--billing','subscription','--confirm','--max-calls','0','--out','x']]) {
    assert.throws(() => options(['run',...data,'--models','mixed',...extra]));
  }
  assert.throws(()=>options(['plan',...data,'--models','not-a-model']));
  assert.throws(()=>options(['plan',...data,'--repeat','-1']));
  assert.throws(()=>options(['plan','--file','data.json','--format','qasper','--limit','0']));
  const live=options(['run',...data,'--confirm','--billing','api','--max-calls','10','--models','mixed','--out','x']);
  assert.equal(live.billing,'api');assert.equal(live.maxCalls,10);
});

test('fast replay opts in explicitly, caps paid work and leaves other routes unchanged',()=>{
  const args=['run','--file','dev.json','--format','qasper','--limit','500','--confirm','--billing','api','--max-calls','600','--models','luna','--out','new.jsonl'];
  const fast=['--parallel','16','--max-usd','12'];
  assert.equal(options([...args,...fast]).parallel,16);
  assert.equal(options(args).parallel,1);
  for(const extra of [['--parallel','8'],['--max-usd','12'],['--parallel','0','--max-usd','12'],['--parallel','4','--max-usd','NaN'],[...fast,'--worker','sol']]) assert.throws(()=>options([...args,...extra]));
  for(const other of ['subscription','mixed']) assert.throws(()=>options([...args.map(x=>x===(other==='mixed'?'luna':'api')?other:x),...fast]));
});

test('independent replays fill free slots, drain started jobs and stop queuing after failure',async()=>{
  const {runPool}=await import('./cli.mjs');
  const events=[];let finish;
  const first=new Promise(resolve=>{finish=resolve;});
  await runPool([1,2,3],2,async i=>{events.push(i);if(i===1)await first;if(i===3)finish();events.push(-i);});
  assert.deepEqual(events,[1,2,-2,3,-3,-1]);
  const drained=[];await assert.rejects(runPool([1,2,3],2,async i=>{
    if(i===2)throw Error('limit');await new Promise(r=>setImmediate(r));drained.push(i);
  }),/limit/);assert.deepEqual(drained,[1]);
});

test('direct Luna pacing shares real usage, dispatches bursts and retries only temporary throttles',async()=>{
  const {lunaPacer}=await import('./throughput.mjs');
  let now=0;const calls=[];const config={maxCalls:500,maxUsd:12};
  const make=(responses=[],cfg=config)=>lunaPacer(cfg,{now:()=>now,wait:async ms=>{now+=ms;},transport:async()=>{
    calls.push(now);return responses.shift()??new Response(null,{status:200});
  }});
  const send=(pool,input=5000)=>pool.stream(fetch=>{
    const p=fetch('https://api.openai.com/v1/responses',{method:'POST',body:JSON.stringify({model:'gpt-6-luna',input:'x'.repeat(20000)})})
      .then(res=>({stopReason:res.ok?'stop':'error',usage:{input,output:0}}));
    return {result:()=>p};
  }).result();
  const fast=make();for(let i=0;i<130;i++)await send(fast);assert.equal(now,0,'no artificial delay or 100 RPM cap');
  const large=make();for(let i=0;i<10;i++)await send(large,210000);assert.ok(now>=60000,'settle against actual token use');
  const low=make([new Response(null,{headers:{'x-ratelimit-limit-requests':'2'}})]);const start=now;await send(low);await send(low);assert.ok(now-start>=60000);
  const throttle=code=>new Response(JSON.stringify({error:{code}}),{status:429,headers:{'retry-after':'3'}});
  const retry=make([throttle('rate_limit_exceeded')]);await send(retry);assert.ok(calls.at(-1)-calls.at(-2)>=3000);assert.equal(retry.stats.retries,1);
  const tools=make();
  await tools.stream(fetch=>{const p=fetch('https://api.openai.com/v1/responses',{method:'POST',body:'{"model":"gpt-6-luna"}'})
    .then(()=>({stopReason:'toolUse',usage:{input:2000,output:100}}));return {result:()=>p};}).result();
  assert.equal(tools.error,undefined,'original OM calls memory tools before its confirmation');
  const quota=make([throttle('insufficient_quota')]);assert.equal((await send(quota)).stopReason,'error');assert.equal(quota.stats.retries,0);
  const limited=make([throttle('rate_limit_exceeded')],{...config,maxCalls:1});const n=calls.length;await assert.rejects(send(limited),/request/i);assert.equal(calls.length,n+1);
  const spend=make([],{...config,maxUsd:0.001});await assert.rejects(send(spend),/spend/i);assert.equal(calls.length,n+1);
});

test('simultaneous jobs reserve spending before dispatch and reconcile a shared token window',async()=>{
  const {lunaPacer}=await import('./throughput.mjs');
  for(const [maxUsd,chars] of [[0.10,500],[2,400000]]) {
    let release,now=0,network=0;const waiting=[];
    const pool=lunaPacer({maxCalls:40,maxUsd},{now:()=>now,wait:ms=>new Promise(r=>waiting.push(()=>{now+=ms;r();})),
      transport:async()=>{network++;return new Response(null,{status:200});}});
    const pending=new Promise(resolve=>{release=resolve;});
    const send=()=>pool.stream(fetch=>{
      const p=fetch('https://api.openai.com/v1/responses',{method:'POST',body:JSON.stringify({model:'gpt-6-luna',input:'x'.repeat(chars)})})
        .then(async()=>{await pending;return {stopReason:'stop',usage:{input:400,output:100}};});
      return {result:()=>p};
    }).result();
    const limit=chars===500?1:18;const work=Array.from({length:limit+1},send);
    await new Promise(r=>setImmediate(r));assert.equal(network,limit);assert.equal(waiting.length,1);
    release();await new Promise(r=>setImmediate(r));waiting.shift()();await Promise.all(work);
    assert.equal(network,limit+1);assert.equal(pool.stats.requests,limit+1);assert.ok(now<60000);
  }
});

test('a large pending answer cannot starve behind newer small OM calls',async()=>{
  const {lunaPacer}=await import('./throughput.mjs');
  const order=[],timers=[];let now=0;
  const pool=lunaPacer({maxCalls:40,maxUsd:12},{now:()=>now,wait:ms=>new Promise(r=>timers.push([ms,r])),
    transport:async(_,opts)=>{order.push(opts.label);return new Response(null,{status:200});}});
  const send=(label,size,actual)=>pool.stream(fetch=>{
    const p=fetch('https://api.openai.com/v1/responses',{method:'POST',label,body:JSON.stringify({model:'gpt-6-luna',input:'x'.repeat(size*4)})})
      .then(()=>({stopReason:'stop',usage:{input:actual,output:1}}));return {result:()=>p};
  }).result();
  for(let i=0;i<9;i++)await send('history',200000,200000);
  const big=send('answer',130000,130000),small=send('worker',8000,8000);
  await new Promise(r=>setImmediate(r));assert.equal(order.length,9,'no overtaking a queued large request');
  now=60001;for(const [,r] of timers)r();await Promise.all([big,small]);
  assert.deepEqual(order.slice(-2),['answer','worker']);
});

test('price each request, not the combined run; cached tokens count towards the threshold', () => {
  assert.equal(price('terra',{input:272000,output:1000}).usd,0.277);
  assert.ok(Math.abs(price('terra',{input:272000,cacheRead:1,output:1000}).usd-0.5515001)<1e-10);
  assert.equal(price('luna',{input:100000,output:10000}).credits,0.375);
  assert.equal(price('astra',{input:0,cacheWrite:10000}).usd,0.1);
  assert.equal(price('sol',{input:100000,cacheRead:50000,output:20000}).usd,0.405);
  assert.deepEqual(profiles.mixed,['astra','sol']);
});

const call=(model,role,input,output,cacheRead=0,cacheWrite=0)=>{
  const usage={input,output,cacheRead,cacheWrite};
  return {model,role,...usage,...price(model,usage),ms:10};
};
const sample=(arm,calls,correct=null,round=1)=>({id:'same',round,profile:'mixed',arm,calls,correct,status:'ok',elapsedMs:10,cuts:[]});

test('all model requests count exactly once, including split summaries and cache tokens',()=>{
  const total=aggregate([sample('eva',[
    call('sol','observer',10000,1000,2000,1000),
    call('sol','summary',5000,100),call('sol','summary',3000,200),
    call('astra','answer',5000,500),
  ],true)]);
  assert.equal(total.totalInput,26000);assert.equal(total.output,1800);assert.equal(total.totalTokens,27800);
  assert.equal(total.byModel.sol.totalTokens,22300);assert.equal(total.byModel.astra.totalTokens,5500);
  assert.equal(total.byRole.summary.calls,2);assert.equal(total.byRole.summary.totalTokens,8300);
  assert.ok(Math.abs(total.usd-0.1117)<1e-10);assert.equal(total.usdPerCorrect,total.usd);
  assert.equal(aggregate([]).usdPerCorrect,null);
});

test('reporting keeps UTC project spend separate from estimates and rejects unsafe comparisons',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'eva-report-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const file=join(dir,'run.jsonl');
  const config={type:'config',command:'run',billing:'api',created:'2026-12-31T23:59:00Z'};
  const totals={type:'totals',calls:2,totalInput:80,output:20,usd:0.03,finished:'2027-01-01T00:01:00Z'};
  const save=(c,end)=>writeFileSync(file,[c,{type:'case',prediction:'private'},end].map(x=>JSON.stringify(x)).join('\n'));
  save(config,totals);
  const {readRun,reconcile}=await import('./reconcile.mjs');
  const run=readRun(file);
  assert.equal(run.from,'2026-12-31');assert.equal(run.to,'2027-01-02');
  const report={from:run.from,to:run.to,timezone:'UTC',project_id:'proj_test',partial:false,
    completions:{status:'complete',requests:'2',input_tokens:'80',output_tokens:'20'},
    costs:{status:'complete',rows:[{currency:'usd',amount:'0.012'}]}};
  const result=reconcile(run,report);
  assert.equal(result.usageMatches,true);assert.equal(result.estimatedUsd,0.03);assert.equal(result.projectUsd,0.012);
  assert.equal(result.status,'cost-unresolved');assert.doesNotMatch(JSON.stringify(result),/proj_test|private/);
  report.costs.rows[0].amount='0.03';assert.equal(reconcile(run,report).status,'matches');
  report.completions.requests='3';assert.equal(reconcile(run,report).status,'usage-mismatch');
  report.completions.requests='2';report.costs.rows=[];assert.equal(reconcile(run,report).projectUsd,null);
  assert.throws(()=>reconcile(run,{...report,partial:true}),/incomplete/i);
  assert.throws(()=>reconcile(run,{...report,to:run.from}),/scope/i);
  assert.throws(()=>reconcile(run,{...report,project_id:''}),/scope/i);
  save({...config,billing:'subscription'},totals);assert.throws(()=>readRun(file),/API/);
  save({...config,command:'plan'},totals);assert.throws(()=>readRun(file),/API/);
  save(config,{...totals,finished:undefined});assert.throws(()=>readRun(file),/timestamp/);
});

test('efficiency compares completed pairs only, including extra answer costs and lost solves',()=>{
  const base=sample('eva',[call('sol','observer',10000,0),call('astra','answer',5000,0)],true);
  const candidate=sample('filtered',[call('sol','observer',1000,0),call('astra','answer',5000,1000)],false);
  const skipped={...base,round:2,status:'out-of-window'};
  const rows=[base,candidate,skipped,{...candidate,round:2},{...base,round:3},{...base,profile:'terra'}];
  const delta=compare(rows,'eva','filtered');
  assert.equal(delta.pairs,1);assert.equal(delta.losses,1);assert.equal(delta.wins,0);
  assert.equal(delta.saved.totalInput,9000);assert.equal(delta.saved.output,-1000);
  assert.equal(delta.saved.totalTokens,8000);assert.ok(delta.percent.totalTokens>0);
  assert.ok(delta.percent.usd<0);assert.ok(delta.percent.credits<0);
  assert.equal(aggregate(rows).totalTokens,74000); // unmatched spend still counts
  const forecast=compare([sample('raw',[]),sample('pi',[])],'raw','pi');
  assert.equal(forecast.percent.usd,null);assert.equal(forecast.wins,null);
  assert.equal(compare([base],'eva','filtered').pairs,0);
});

test('selective input leaves source IDs, users, answers, errors and changed evidence intact', () => {
  const value='same line\n'.repeat(2000);
  const rows=[['user',value],['assistant',value],['toolResult','bash failed: '+value],
    ['toolResult','read returned: '+value+'MIDDLE_DIAGNOSTIC: error: parser\n'+value],
    ['toolResult','read returned: '+value+'NEW\n'+value],['toolResult','read returned: '+value+'NEW\n'+value]]
    .map(([role,text],i)=>({id:String(i),role,text}));
  const copy=structuredClone(rows);const result=selective(rows,'coding');
  assert.deepEqual(copy,rows);assert.deepEqual(result.map(x=>x.id),rows.map(x=>x.id));
  assert.deepEqual(result.slice(0,3),rows.slice(0,3));
  assert.match(result[3].text,/MIDDLE_DIAGNOSTIC/);assert.ok(result[3].text.length<value.length);
  assert.doesNotMatch(result[4].text,/duplicate/i);assert.match(result[5].text,/duplicate.*4/i);
  const research=selective([{id:'s',role:'toolResult',text:`web returned: ${value}https://example.org 8.6 kg, 2025-01-02\n${value}`}],'research');
  assert.match(research[0].text,/https:\/\/example.org 8.6 kg/);
});

test('LongMemEval import excludes answer labels and future questions; exact scoring rejects distractors', async t => {
  const dir=mkdtempSync(join(tmpdir(),'eva-tests-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const file=join(dir,'history.json');
  const row={question_id:'q1',question_type:'update',question:'Which version?',answer:'v3',haystack_dates:['2024-01-02'],
    haystack_sessions:[[{role:'user',content:'Use v3, not ] } \\" v2',has_answer:true}]],answer_session_ids:['secret']};
  writeFileSync(file,JSON.stringify([row,{...row,question_id:'q2'}]));
  const items=[];for await(const item of cases({file,format:'longmemeval',limit:1})) items.push(item);
  assert.equal(items.length,1);assert.doesNotMatch(JSON.stringify(items[0].events),/has_answer|secret|Which version/);
  assert.match(JSON.stringify(items[0].events),/2024-01-02/);
  assert.ok(grade(items[0],'V3'));assert.ok(!grade(items[0],'v2 or v3'));
});

test('QASPER reference mapping excludes gold annotations from replay',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'eva-tests-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const file=join(dir,'schema.json');
  const answers=[{yes_no:false},{yes_no:true},{unanswerable:true},{extractive_spans:['a','b']},{free_form_answer:'x'}];
  writeFileSync(file,JSON.stringify({p:{title:'t',abstract:'a',full_text:[{section_name:'s',paragraphs:['p']}],
    qas:[{question_id:'id',question:'held-out',answers:answers.map(answer=>({answer:{...answer,evidence:['private-label']}}))}]}}));
  const records=[];for await(const item of cases({file,format:'qasper',limit:1})) records.push(item);
  assert.equal(records.length,1);
  assert.doesNotMatch(JSON.stringify(records[0].events),/held-out|private-label/);
  for(const reference of ['No','Yes','UNKNOWN','a, b','x']) assert.equal(grade(records[0],reference),true);
  assert.equal(grade(records[0],'null'),false);
});

test('original OM requires a pinned checkout and never silently falls back to default Pi',async t=>{
  const pi=await engine();t.after(()=>pi.close());
  const args=['plan','--file','unused','--format','longmemeval','--limit','1','--models','luna','--arms','om'];
  const item={id:'unit',mode:'research',question:'held-out',events:[{role:'user',text:'unit'}],answer:'label'};
  await assert.rejects(replay(pi,item,'om','luna',{...options(args.slice(0,-2)),arms:['om']}),/checkout/);
  assert.throws(()=>options(args),/--om-repo/);
  assert.equal(options([...args,'--om-repo','checkout']).omRepo,'checkout');
});

test('original OM integration: Pi tool loop, parallel chunk coverage and isolated cut',{skip:!process.env.EVA_TEST_OM},async t=>{
  const pi=await engine(process.env.EVA_TEST_OM);t.after(()=>pi.close());
  const cfg=options(['plan','--file','unused','--format','longmemeval','--limit','1','--models','luna','--arms','om','--om-repo',process.env.EVA_TEST_OM]);
  const item={id:'unit',mode:'research',question:'held-out',events:Array.from({length:16},(_,i)=>({role:'user',text:`[Session ${i+1}, 2023/05/20 (Sat) 02:21]\n`+'x'.repeat(31000)})),answer:'label'};
  const rows=await Promise.all([item,{...item,id:'second'}].map(i=>replay(pi,i,'om','luna',cfg)));
  for(const row of rows){assert.equal(row.cuts[0]?.kind,'original-om');assert.ok(row.cuts[0].forced);
    assert.ok(row.om.chunks>4);assert.equal(row.om.chunks,row.om.committed);assert.equal(row.om.workerErrors,0);
    assert.equal(row.calls.filter(c=>c.role==='observer').length,2*row.om.chunks);
    assert.equal(row.calls.at(-1).role,'answer');assert.ok(row.calls.every(c=>c.model==='luna'));}
  assert.equal(rows[0].om.chunks,rows[1].om.chunks);
  const assistantFirst={...item,events:item.events.map((e,i)=>i===0?{...e,role:'assistant'}:e)};
  const pressure=await replay(pi,assistantFirst,'om','luna',{...cfg,noteRatio:0.16});
  assert.ok(pressure.om.consolidations>0);assert.ok(pressure.calls.some(c=>c.role==='consolidator'));
  // Autonomous coding must observe before any cut, keeping one ledger across turns.
  const sm=pi.sdk.SessionManager.inMemory(pi.dir),stats={chunks:0,committed:0,consolidations:0,workerErrors:0};
  const send=(_role,input)=>{
    const confirm=input.messages.some(m=>m.role==='toolResult');
    const msg=pi.ai.fauxAssistantMessage(confirm?'Done':[{type:'toolCall',id:'unit',name:'record_observations',
      arguments:{observations:[{timestamp:'2023-05-20 02:21',content:'record'}]}}],{stopReason:confirm?'stop':'toolUse'});
    return {async *[Symbol.asyncIterator](){yield {type:'done',message:msg};},result:async()=>msg};
  };
  assert.equal(typeof pi.om.open,'function');
  const session=pi.om.open(sm,{provider:'openai',id:'gpt-6-luna'},send,stats);
  try {
    sm.appendMessage({role:'user',content:'x'.repeat(22000),timestamp:1});
    await session.observe();assert.equal(stats.chunks,0);
    sm.appendMessage({role:'user',content:'y'.repeat(22000),timestamp:2});
    await session.observe();assert.equal(stats.chunks,1);assert.equal(stats.committed,1);
    await session.observe();assert.equal(stats.chunks,1);
    assert.equal(session.threshold,150000);
  } finally {session.close();}
});

test('Pi projection and EVA hooks (unit-test padding only, not a benchmark dataset)',async t=>{
  const pi=await engine();t.after(()=>pi.close());
  const cfg=options(['plan','--file','unused','--format','qasper','--limit','1','--models','mixed']);
  const item={id:'unit',mode:'coding',question:'?',events:Array.from({length:4},(_,i)=>[
    {role:'user',text:String(i)},{role:'tool',name:'read',text:'padding '.repeat(11000)}]).flat()};
  const results={};
  for(const arm of cfg.arms) results[arm]=await replay(pi,item,arm,'mixed',cfg);
  assert.equal(results.raw.cuts.length,0);assert.equal(results.raw.calls.length,1);
  assert.ok(results.pi.calls.some(c=>c.role==='summary'&&c.model==='astra'));
  for(const arm of ['eva','filtered']) {
    const result=results[arm];assert.equal(result.cuts[0].kind,'checkpoint');
    assert.ok(result.calls.some(c=>c.role==='observer'&&c.model==='sol'));
    assert.equal(result.calls.at(-1).role,'answer');assert.equal(result.calls.at(-1).model,'astra');
    assert.equal(result.correct,null);
  }
  const inputs=r=>r.calls.filter(c=>c.role==='observer').reduce((n,c)=>n+c.input,0);
  assert.ok(inputs(results.filtered)<inputs(results.eva));
  assert.ok(results.filtered.filter?.changed>0&&results.filtered.filter.removedChars>0);
  const chat={...item,mode:'research',events:item.events.map(e=>e.role==='tool'?{role:'assistant',text:e.text}:e)};
  const repeat=await replay(pi,chat,'filtered','luna',cfg);
  assert.deepEqual(repeat.filter,{toolResults:0,changed:0,removedChars:0});
  assert.equal(inputs(repeat),inputs(await replay(pi,chat,'eva','luna',cfg)));
  assert.deepEqual(results.filtered.cuts.map(c=>c.before),results.eva.cuts.map(c=>c.before));
  const long={...item,events:Array.from({length:28},(_,i)=>({role:'user',text:'unit '+i+' '+ 'x'.repeat(81000)}))};
  const pressure={...cfg,noteRatio:0.14};
  const c=await replay(pi,long,'eva','mixed',pressure);
  assert.ok(c.calls.some(r=>r.role==='reflector'&&r.model==='sol'),'C must schedule and price reflection under pressure');
  assert.ok(c.reflections.length>=2);assert.ok(c.reflections.every(r=>r.before>=16000&&r.after<=10000));
  assert.equal(c.reflections.length,c.calls.filter(r=>r.role==='reflector').length);
  assert.equal(c.cuts.every(c=>c.kind==='checkpoint'),true);assert.ok(c.cuts.length>1);
  assert.ok(aggregate([c]).byRole.reflector.usd>0);assert.ok(!c.observerIncomplete);
  const d=await replay(pi,{...long,mode:'research'},'filtered','luna',pressure);
  assert.ok(d.reflections.length>=2&&d.reflections.every(r=>r.before>=20000&&r.after<=12500));
  assert.ok(d.calls.every(r=>r.model==='luna'));
  assert.equal(results.pi.calls.some(r=>r.role==='reflector'),false);
  const prose=await replay(pi,{...long,mode:'standard'},'eva','luna',pressure);
  assert.ok(prose.calls.every(r=>['answer','summary'].includes(r.role)));
  const tiny=await replay(pi,{...item,events:item.events.slice(0,1)},'filtered','mixed',cfg);
  assert.equal(tiny.calls.length,1);assert.equal(tiny.cuts.length,0);
  const overflow=await replay(pi,{...item,events:[...item.events,...item.events,...item.events,...item.events]},'raw','mixed',cfg);
  assert.equal(overflow.status,'out-of-window');assert.equal(overflow.calls.length,0);
});
