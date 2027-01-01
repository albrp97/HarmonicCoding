// One direct Luna sweep, one shared admission window. Keep dependent calls
// inside replay serial. Never use an administrator credential to tune throughput.
import {setTimeout as sleep} from 'node:timers/promises';
import {price,rates} from './prices.mjs';

const minute=60000;
const reserve=price('luna',{input:272000,output:128000}).usd;
function resetMs(s) {
  return [...(s??'').matchAll(/(\d+(?:\.\d+)?)(ms|s|m|h)/g)]
    .reduce((n,[,v,u])=>n+Number(v)*({ms:1,s:1000,m:60000,h:3600000}[u]),0);
}

export function lunaPacer({maxCalls,maxUsd},{now=Date.now,wait=sleep,transport=fetch}={}) {
  const stats={requests:0,retries:0,waitingMs:0,tpm:2000000,rpm:5000};
  const recent=[];
  let tokens=0,spent=0,pending=0,cooldown=0,scale=1,failure;
  const stop=error=>{failure??=error;};
  // Serialize admission only. A large answer must not lose every window to
  // smaller observer calls while its SDK timeout is already running.
  let queue=Promise.resolve();
  function enqueue(estimate,signal) {
    const start=now();
    const ticket=queue.then(()=>admit(estimate,signal,start));
    queue=ticket.then(()=>{},stop);
    return ticket;
  }
  async function admit(estimate,signal,start) {
    for(;;) {
      signal?.throwIfAborted();
      if(failure) throw failure;
      if(stats.requests>=maxCalls) throw Error('Authorized request count reached');
      const t=now();
      while(recent.length&&recent[0].at<=t-minute) tokens-=recent.shift().tokens;
      const budget=Math.floor(stats.tpm*0.95);
      if(estimate>budget) throw Error('Single request exceeds token pacing budget');
      if(spent+reserve>maxUsd) throw Error('Insufficient authorized spend for another request');
      const full=recent.length>=Math.max(1,Math.floor(stats.rpm*0.95))||tokens+estimate>budget;
      const delay=Math.max(cooldown-t,full?recent[0].at+minute-t:0);
      // A completion can free reserved tokens or dollars before the window expires.
      if(delay>0||spent+(pending+1)*reserve>maxUsd) {
        await wait(pending?Math.min(delay||250,250):delay,undefined,{signal});continue;
      }
      const slot={at:t,tokens:estimate};recent.push(slot);tokens+=estimate;pending++;
      stats.requests++;stats.waitingMs+=t-start;
      return slot;
    }
  }
  function feedback(headers) {
    for(const [unit,name] of [['tokens','tpm'],['requests','rpm']]) {
      const limit=Number(headers.get('x-ratelimit-limit-'+unit));
      if(limit>0) stats[name]=Math.min(stats[name],limit);
      const left=headers.get('x-ratelimit-remaining-'+unit);
      if(left!=null&&Number(left)<stats[name]*0.05) {
        cooldown=Math.max(cooldown,now()+resetMs(headers.get('x-ratelimit-reset-'+unit)));
      }
    }
  }
  function stream(launch) {
    let slot;
    const guarded=async(url,options)=>{
      if(String(url)!=='https://api.openai.com/v1/responses'||options.method!=='POST'||JSON.parse(options.body).model!==rates.luna.id)
        throw Error('Expected direct Luna Responses request');
      const forecast=Math.ceil(options.body.length/4)+1024;
      for(let attempt=0;;attempt++) {
        slot=await enqueue(Math.ceil(forecast*scale),options.signal);
        slot.forecast=forecast;
        const res=await transport(url,options);
        feedback(res.headers);
        if(res.status!==429||attempt>=2||res.headers.get('x-should-retry')==='false') return res;
        const e=(await res.clone().json().catch(()=>null))?.error;
        if(e?.code!=='rate_limit_exceeded'||/quota|billing|per day|\b[RT]PD\b/i.test(`${e.type} ${e.message}`)) return res;
        const after=res.headers.get('retry-after');
        const delay=Math.max(2000*2**attempt,Number(res.headers.get('retry-after-ms'))||0,
          Number(after)*1000||Date.parse(after)-now()||0,resetMs(res.headers.get('x-ratelimit-reset-tokens')),
          resetMs(res.headers.get('x-ratelimit-reset-requests')));
        if(delay>60000) return res;
        // Failed attempts still count against both rate and dispatch limits.
        cooldown=Math.max(cooldown,now()+delay+100);pending--;slot=undefined;stats.retries++;
        await res.body?.cancel();
      }
    };
    const response=launch(async(...args)=>{
      try {return await guarded(...args);} catch(error) {stop(error);throw error;}
    });
    // Pi's result() promise is shared by the stream consumer and this ledger.
    response.result().then(message=>{
      if(!slot||!['stop','toolUse'].includes(message.stopReason)) {stop(Error('Luna request failed'));return;}
      const u=message.usage;
      const cost=price('luna',u).usd;
      if(!cost||cost>reserve) throw Error('Unexpected Luna usage');
      pending--;spent+=cost;
      const actual=u.input+(u.cacheRead??0)+(u.cacheWrite??0)+u.output;
      // Learn from real tokenization and output, without letting one unusual
      // reply dictate the reservation for the rest of the sweep.
      scale=0.75*scale+0.25*Math.min(2,Math.max(0.8,actual/slot.forecast));
      if(recent.includes(slot)) {tokens+=actual-slot.tokens;slot.tokens=actual;}
    }).catch(stop);
    return response;
  }
  return {stream,stop,stats,get error(){return failure;}};
}
