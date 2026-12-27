import {Redis} from '@upstash/redis'
import {randomUUID} from 'node:crypto'
import {newGame,act,view,State} from '../game.js'
type P={id:string;token:string;name:string;seen:number}
type Room={code:string;host:string;players:P[];game?:State;used:string[];scores?:Record<string,number>}
const on=(p:P)=>Date.now()-p.seen<12000
const json=(x:unknown)=>Response.json(x)
export async function POST(req:Request){
  const url=process.env.KV_REST_API_URL||process.env.UPSTASH_REDIS_REST_URL
  const key=process.env.KV_REST_API_TOKEN||process.env.UPSTASH_REDIS_REST_TOKEN
  if(!url||!key)return json({fail:'noDb'})
  const db=new Redis({url,token:key})
  const b:any=await req.json().catch(()=>({}))
  const token=String(b.token??''),name=String(b.d?.name??'').trim().slice(0,20),e=String(b.e)
  let code=String(b.code??'').toUpperCase().slice(0,5)
  if(token.length<10)return json({fail:'noRoom'})
  const fresh=e==='join'&&!code
  if(fresh){if(!name)return json({fail:'name'});code=randomUUID().slice(0,5).toUpperCase()}
  const k='room:'+code,lock='lock:'+code,id=randomUUID()
  const out=(r:Room,p:P)=>json({room:{code,me:p.id,host:r.host,players:r.players.map(x=>({id:x.id,name:x.name,online:on(x)})),game:r.game?view(r.game,p.id):null}})
  // gyors út: sima frissítés, zárolás nélkül
  if(e==='poll'){
    const r=await db.get<Room>(k),p=r?.players.find(x=>x.token===token)
    if(!r||!p)return json({fail:'noRoom'})
    if(Date.now()-p.seen<4000&&r.players.some(x=>x.id===r.host&&on(x)))return out(r,p)
  }
  let locked=false
  for(let i=0;i<40&&!locked;i++){locked=!!await db.set(lock,id,{nx:true,px:5000});if(!locked)await new Promise(f=>setTimeout(f,100))}
  if(!locked)return json({fail:'busy'})
  try{
    let r=await db.get<Room>(k)
    if(fresh)r={code,host:'',players:[],used:[]}
    if(!r)return json({fail:'noRoom'})
    let p=r.players.find(x=>x.token===token)
    if(!p){
      if(e!=='join')return json({fail:'noRoom'})
      if(!name)return json({fail:'name'})
      if(r.game)return json({fail:'started'})
      if(r.players.length>=12)return json({fail:'full'})
      if(r.players.some(x=>x.name.toLowerCase()===name.toLowerCase()))return json({fail:'taken'})
      p={id:randomUUID(),token,name,seen:0};r.players.push(p)
    }
    p.seen=e==='leave'?0:Date.now()
    if(!r.players.some(x=>x.id===r!.host&&on(x)))r.host=r.players.find(on)?.id??p.id
    const host=r.host===p.id
    if(e==='leave'&&!r.game)r.players=r.players.filter(x=>x!==p)
    if(e==='act'&&r.game&&b.d)act(r.game,p.id,b.d,host)
    if(e==='lobby'&&host){r.scores=r.game?.scores??r.scores;r.game=undefined}
    if(e==='start'&&host&&(!r.game||r.game.phase==='end')){
      const list=r.players.filter(on)
      if(list.length<3)return json({fail:'need3'})
      r.players=list
      const used=new Set(r.used),x=b.d??{}
      r.scores=r.game?.scores??r.scores
      r.game=newGame(list.map(({id,name})=>({id,name})),{traitors:Number(x.traitors)||1,cat:Number(x.cat),level:x.level?1:0,time:[0,30,60,90].includes(x.time)?x.time:60,mode:[1,2,3].includes(x.mode)?x.mode:0},used,r.scores)
      r.used=[...used]
    }
    await db.set(k,r,{ex:21600})
    return out(r,p)
  }finally{if(await db.get(lock)===id)await db.del(lock)}
}
