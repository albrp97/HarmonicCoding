// Benchmark-only adapter for amosblomqvist/pi-observational-memory. No plugin
// installation, child CLI, inherited provider config or global session files.
import {execFileSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {setTimeout as wait} from 'node:timers/promises';

export const revision='78a1efcfdd46332253fb289724f05b26dfc7769e';
export async function originalOM(repo,dir,jiti,runAgentLoop) {
  // Read only pinned Git blobs, not uncommitted code, dependencies or install scripts.
  const git=(...args)=>execFileSync('git',['--no-replace-objects','-C',repo,...args],{encoding:'utf8'});
  const tree=git('ls-tree','-r',revision,'agent','src');
  const root=join(dir,'original');
  for(const line of tree.trim().split('\n')) {
    const [,blob,name]=line.match(/^100644 blob ([0-9a-f]{40})\t((?:agent|src)\/[\w/-]+\.ts)$/)??[];
    if(!name||name==='src/spawn/launch.ts') continue;
    const path=join(root,name);mkdirSync(dirname(path),{recursive:true});
    writeFileSync(path,git('cat-file','blob',blob));
  }
  // Replace only process launch/IPC routing. The actual upstream triggers build
  // the prompts and commit the results from the upstream role tools.
  writeFileSync(join(root,'src/spawn/launch.ts'),`
    export const buildWorkerArgv=opts=>opts;
    export const buildWorkerEnv=(role,opts)=>({role,...opts});
    export const spawnWorker=opts=>opts.argv.model.launch(opts);
  `);
  const load=name=>jiti.import(join(root,name+'.ts'));
  const {Runtime}=await load('src/runtime');
  const {evaluateObserverTriggers}=await load('src/hooks/observer-trigger');
  const {evaluateConsolidatorTrigger}=await load('src/hooks/consolidator-trigger');
  const {registerCompactionHook}=await load('src/hooks/compaction-hook');
  const {runResultPath}=await load('src/spawn/runs');
  const {registerObserverTool}=await load('agent/observer/tool');
  const {registerConsolidatorTools}=await load('agent/consolidator/tools');
  const {OBSERVER_SYSTEM}=await load('agent/observer/prompt');
  const {CONSOLIDATOR_SYSTEM}=await load('agent/consolidator/prompt');
  const {OM_OBSERVATIONS_RECORDED,foldLedger,poolTokens}=await load('src/ledger/index');
  function open(sm,model,request,stats) {
    const runtime=new Runtime();
    runtime.enabled=true;runtime.configLoaded=true;
    const spec={provider:model.provider,id:model.id,thinking:'medium'};
    runtime.config.models={observer:spec,consolidator:spec};
    const cwd=runtime.memoryRoot=mkdtempSync(join(dir,'om-case-'));
    const ctx={cwd,sessionManager:sm,hasUI:false};
    let hook,failed;
    const api={on:(name,fn)=>{if(name==='session_before_compact')hook=fn;},appendEntry:(type,data)=>{
      if(type===OM_OBSERVATIONS_RECORDED) stats.committed++;
      sm.appendCustomEntry(type,data);
    }};
    spec.launch=async({argv,env,signal})=>{
      const observer=env.role==='observer';
      if(observer) stats.chunks++;else stats.consolidations++;
      const tools=[];const registry={registerTool:tool=>tools.push(tool)};
      if(observer) registerObserverTool(registry,runResultPath(cwd,env.runId));
      else registerConsolidatorTools(registry,cwd);
      let turns=0;
      try {
        const transcript=await runAgentLoop([
          {role:'system',content:observer?OBSERVER_SYSTEM:CONSOLIDATOR_SYSTEM,timestamp:Date.now()},
          {role:'user',content:argv.kickoffPrompt,timestamp:Date.now()},
        ],{messages:[],tools},{model,reasoning:'medium',convertToLlm:m=>m},()=>{},signal,(_m,input,opts)=>{
          if(++turns>20) throw Error('OM worker exceeded 20 calls');
          return request(env.role,input,{signal:opts.signal,reasoning:'medium'});
        });
        if(transcript.at(-1)?.stopReason!=='stop') throw Error('Incomplete OM worker response');
        return {code:0};
      } catch(error) {stats.workerErrors++;failed??=error;return {code:1};}
    };
    registerCompactionHook(api,runtime);
    async function observe() {
      // Drain the backlog in waves. Autonomous runs keep the dispatch
      // watermark and consolidation directory across successive turns.
      for(;;) {
        const before=runtime.dispatchedCoversUpToId;
        evaluateObserverTriggers(api,runtime,ctx);
        await runtime.whenObserversIdle();
        if(failed||runtime.lastWorkerError) throw failed??Error('OM observer failed');
        if(before===runtime.dispatchedCoversUpToId) break;
        evaluateConsolidatorTrigger(api,runtime,ctx);
        while(runtime.consolidatorInFlight) await wait(10);
        if(failed||runtime.lastWorkerError) throw failed??Error('OM consolidation failed');
      }
      stats.poolTokens=poolTokens(foldLedger(sm.getBranch()).activeObservations);
    }
    async function cut(preparation) {
      const result=await hook({preparation,branchEntries:sm.getBranch()},ctx);
      if(!result?.compaction?.summary) throw Error('No original OM summary');
      return result.compaction;
    }
    return {observe,cut,threshold:runtime.config.compactAtContextTokens,
      close(){runtime.abortAllWorkers();rmSync(cwd,{recursive:true,force:true});}};
  }
  async function compact(sm,preparation,model,request,stats) {
    const session=open(sm,model,request,stats);
    try {await session.observe();return await session.cut(preparation);}
    finally {session.close();}
  }
  return Object.assign(compact,{open});
}
