import {useState,useEffect,useRef} from 'react'
import {CATS} from './words.js'
import {newGame,act,view,State} from './game.js'
import {tr as i18n} from './i18n.ts'
type L='hu'|'de'|'it'
const ix=(l:L)=>['hu','de','it'].indexOf(l)
// kategóriánként 12 szó (a words.ts sorrendjében), szavanként "hu|de|it", nyelvenként 2 utalás
const H=[
'ugatás,hűség|bellen,treu|abbaia,fedele;dorombolás,bajusz|schnurren,Schnurrhaare|fusa,baffi;ormány,hatalmas|Rüssel,riesig|proboscide,enorme;sörény,üvöltés|Mähne,brüllen|criniera,ruggito;patkó,nyereg|Hufeisen,Sattel|zoccolo,sella;tenger,okos|Meer,klug|mare,intelligente;tüske,gombóc|Stacheln,Kugel|aculei,pallina;éjszaka,bölcs|Nacht,weise|notte,saggio;nyolc,tinta|acht,Tinte|otto,inchiostro;színváltás,nyelv|Farbwechsel,Zunge|mimetismo,lingua;folyó,játékos|Fluss,verspielt|fiume,giocherellone;rózsaszín,egy láb|rosa,ein Bein|rosa,una zampa',
'sajt,Nápoly|Käse,Neapel|mozzarella,Napoli;liszt,pék|Mehl,Bäcker|farina,fornaio;fa,piros|Baum,rot|albero,rossa;reggel,koffein|Morgen,Koffein|mattina,caffeina;kakaó,édes|Kakao,süß|cacao,dolce;nyár,tölcsér|Sommer,Waffel|estate,cono;paprika,bogrács|Paprika,Kessel|paprica,paiolo;méh,ragacsos|Biene,klebrig|api,appiccicoso;citrom,hűsítő|Zitrone,erfrischend|limone,fresco;kevergetni,krémes|rühren,cremig|mescolare,cremoso;tészta,alma|Teig,Apfel|sfoglia,mele;olaj,mediterrán|Öl,mediterran|olio,mediterraneo',
'Duna,paprika|Donau,Paprika|Danubio,paprica;csizma,tészta|Stiefel,Pasta|stivale,pasta;autógyártás,sör|Autos,Bier|automobili,birra;szusi,sziget|Sushi,Inseln|sushi,isole;piramis,Nílus|Pyramiden,Nil|piramidi,Nilo;karnevál,esőerdő|Karneval,Regenwald|carnevale,foresta;gejzír,hideg|Geysire,kalt|geyser,freddo;láma,Andok|Lama,Anden|lama,Ande;fjord,észak|Fjord,Norden|fiordi,nord;sivatag,bazár|Wüste,Basar|deserto,suk;hegyek,Everest|Berge,Everest|montagne,Everest;óceán,Lisszabon|Ozean,Lissabon|oceano,Lisbona',
'hajó,jéghegy|Schiff,Eisberg|nave,iceberg;Szimba,szavanna|Simba,Savanne|Simba,savana;varázspálca,iskola|Zauberstab,Schule|bacchetta,scuola;dinoszaurusz,sziget|Dinosaurier,Insel|dinosauri,isola;hó,testvérek|Schnee,Schwestern|neve,sorelle;űr,fénykard|Weltall,Lichtschwert|spazio,spada laser;pirula,szimuláció|Pille,Simulation|pillola,simulazione;maffia,család|Mafia,Familie|mafia,famiglia;karácsony,csapdák|Weihnachten,Fallen|Natale,trappole;aréna,Róma|Arena,Rom|arena,Roma;álom,pörgettyű|Traum,Kreisel|sogno,trottola;búvár,delfin|Taucher,Delfin|sub,delfino',
'kapu,gól|Tor,Stadion|porta,gol;medence,karcsapás|Becken,Bahnen|piscina,bracciata;ütő,háló|Schläger,Netz|racchetta,rete;palánk,magas|Korb,groß|canestro,altezza;hegy,léc|Berg,Bretter|montagna,neve;pedál,sisak|Pedale,Helm|pedali,casco;kard,maszk|Degen,Maske|spada,maschera;csónak,ritmus|Boot,Rhythmus|barca,remi;nyíl,célpont|Pfeil,Zielscheibe|freccia,bersaglio;jég,seprű|Eis,Besen|ghiaccio,scopa;labda,medence|Ball,Becken|palla,piscina;hullám,deszka|Welle,Brett|onda,tavola',
'relativitás,haj|Relativität,Haare|relatività,capelli;festő,feltaláló|Maler,Erfinder|pittore,inventore;tánc,popkirály|Tanz,King of Pop|danza,re del pop;Argentína,labda|Argentinien,Ball|Argentina,pallone;Egyiptom,királynő|Ägypten,Königin|Egitto,regina;zene,csodagyerek|Musik,Wunderkind|musica,prodigio;sugárzás,Nobel-díj|Strahlung,Nobelpreis|radiazioni,Nobel;császár,alacsony|Kaiser,klein|imperatore,Waterloo;Mexikó,önarckép|Mexiko,Selbstporträt|Messico,autoritratto;Aranycsapat,gól|Ungarn,Tor|Ungheria,gol;távcső,csillagok|Fernrohr,Sterne|telescopio,stelle;némafilm,bajusz|Stummfilm,Schnurrbart|cinema muto,baffetti',
'hívás,zseb|Anruf,Tasche|chiamata,tasca;ülni,négy láb|sitzen,vier Beine|sedersi,gambe;zár,ajtó|Schloss,Tür|serratura,porta;eső,nyél|Regen,Griff|pioggia,manico;reggel,sörte|morgens,Borsten|mattina,setole;tükörkép,üveg|Spiegelbild,Glas|riflesso,vetro;vágás,két szár|schneiden,Klingen|tagliare,lame;láng,viasz|Flamme,Wachs|fiamma,cera;észak,túra|Norden,Wandern|nord,escursione;bor,csavar|Wein,drehen|vino,girare;varrás,ujj|nähen,Finger|cucire,dito;idő,szemek|Zeit,Körner|tempo,granelli',
'kórház,sztetoszkóp|Klinik,Stethoskop|ospedale,stetoscopio;tábla,óra|Tafel,Unterricht|lavagna,lezione;konyha,fakanál|Küche,Kochlöffel|cucina,mestolo;tömlő,létra|Schlauch,Leiter|idrante,scala;repülő,magasban|Flugzeug,oben|aereo,cielo;hajnal,kemence|früh,Ofen|alba,forno;ítélet,talár|Urteil,Robe|sentenza,toga;virágok,olló|Blumen,Schere|fiori,cesoie;ásatás,csontok|Ausgrabung,Knochen|scavi,reperti;fogaskerék,nagyító|Zahnrad,Lupe|ingranaggi,lente;kaptár,füst|Bienenstock,Rauch|arnia,fumo;szótár,nyelvek|Wörterbuch,Sprachen|dizionario,lingue'
].map(c=>c.split(';').map(w=>w.split('|').map(x=>x.split(','))))
const X={
start:['Botok ellen','Gegen Bots','Contro i bot'],n:['Botok száma','Anzahl Bots','Numero di bot'],go:['Indítás','Start','Avvia'],
T:['Te vagy az áruló! Blöffölj.','Du bist der Verräter! Bluffe.','Sei il traditore! Bluffa.'],I:['A titkos szó:','Das geheime Wort:','La parola segreta:'],
ph:['Írj üzenetet…','Nachricht…','Scrivi…'],send:['Küldés','Senden','Invia'],vote:['Szavazz valakire:','Stimme ab:','Vota:'],
open:['Szavazás','Abstimmen','Vota'],guess:['Lebuktál! Tippelj:','Entlarvt! Rate:','Scoperto! Indovina:'],
w:['Nyertél!','Du hast gewonnen!','Hai vinto!'],l:['Vesztettél!','Du hast verloren!','Hai perso!'],who:['Az áruló','Verräter','Traditore'],you:['Te','Du','Tu']}
const vague=[['Hát… elég ismert dolog.','Naja… ziemlich bekannt.','Beh… è molto conosciuto.'],['Sokan szeretik.','Viele mögen das.','Piace a molti.'],['Láttam már ilyet.','Das habe ich schon gesehen.','L’ho già visto.']]
const reply=[['Én ártatlan vagyok!','Ich bin unschuldig!','Sono innocente!'],['Miért gyanakszol rám?','Warum verdächtigst du mich?','Perché sospetti di me?'],['Szerintem {n} gyanús.','Ich finde {n} verdächtig.','Per me {n} è sospetto.'],['Érdekes utalás…','Interessanter Hinweis…','Indizio interessante…'],['Jó kérdés, figyeljünk!','Gute Frage, passt auf!','Bella domanda, attenti!']]
const taboo=['Hé, a szót nem szabad kimondani!','He, das Wort ist tabu!','Ehi, la parola è vietata!']
const NAMES=['Bence','Lili','Max','Sofia','Marco','Anna','Leo']
const pick=<T,>(a:T[])=>a[Math.floor(Math.random()*a.length)]
type M={who:string;f:(l:L)=>string}

export default function Bots({lang}:{lang:L}){
  const t=(k:keyof typeof X)=>X[k][ix(lang)]
  const[n,setN]=useState(3),[mode,setMode]=useState(0),[g,setG]=useState<State|null>(null),[msgs,setMsgs]=useState<M[]>([]),[text,setText]=useState(''),[,tick]=useState(0)
  const sus=useRef<Record<string,number>>({}),timers=useRef<number[]>([]),used=useRef(new Set<string>()),box=useRef<HTMLDivElement>(null)
  const stop=()=>{timers.current.forEach(clearTimeout);timers.current=[]}
  useEffect(()=>stop,[])
  useEffect(()=>{box.current?.scrollTo(0,1e6)},[msgs])
  const later=(ms:number,fn:()=>void)=>{timers.current.push(window.setTimeout(fn,ms))}
  const say=(who:string,f:(l:L)=>string)=>setMsgs(m=>[...m,{who,f}])
  const hints=(s:State,first:boolean)=>s.players.slice(1).filter(p=>!s.out.includes(p.id)).forEach((p,i)=>later((i+1)*1300,()=>{
    const bad=s.traitors.includes(p.id),ch=bad&&s.s.mode===1,tr=(bad&&!ch)||p.id===s.jester,v=pick(vague)
    sus.current[p.id]=(sus.current[p.id]||0)+(tr?1.5:0)
    const k=(i+(first?0:1))%2
    say(p.name,l=>tr||i>1&&first?v[ix(l)]:H[s.cat][ch?s.word^1:s.word][ix(l)][k]+'.')
  }))
  const start=()=>{stop();const s=newGame([{id:'0',name:t('you')},...NAMES.slice(0,n).map((name,i)=>({id:String(i+1),name}))],{traitors:1,cat:-1,level:0,time:0,mode},used.current,g?.scores)
    s.players.forEach(p=>act(s,p.id,{type:'seen'},true));sus.current={};setMsgs([]);setG(s);hints(s,true)}
  if(!g)return<div className="space-y-3"><label className="block">{i18n(lang,'mode')}<select className="field mt-1" value={mode} onChange={e=>setMode(+e.target.value)}>{i18n(lang,'modes').split(',').map((m,i)=><option key={i} value={i}>{m}</option>)}</select></label><p className="text-sm opacity-70">{i18n(lang,'help').split(';')[mode]}</p><label className="block">{t('n')}<select className="field mt-1" value={n} onChange={e=>setN(+e.target.value)}>{[2,3,4,5,6,7].map(i=><option key={i}>{i}</option>)}</select></label><button className="btn" onClick={start}>{t('go')}</button></div>
  const word=(w:number,l:L)=>CATS[g.cat][w].split('|')[ix(l)]
  const me=view(g,'0'),tr=me.traitor,bots=g.players.slice(1)
  const send=()=>{
    const m=text.trim();if(!m)return;setText('');say(g.players[0].name,()=>m)
    const low=m.toLowerCase()
    if(low.includes(word(g.word,lang).toLowerCase())){sus.current['0']=(sus.current['0']||0)-1;later(900,()=>say(pick(bots).name,l=>taboo[ix(l)]));return}
    const named=bots.find(b=>low.includes(b.name.toLowerCase()))
    if(named)sus.current[named.id]=(sus.current[named.id]||0)+.5
    else if(!H[g.cat][g.word][ix(lang)].some(h=>low.includes(h.toLowerCase())))sus.current['0']=(sus.current['0']||0)+.5
    const b=named??pick(bots),r=named?pick(reply.slice(0,3)):pick(reply.slice(2)),o=pick(bots.filter(x=>x!==b))
    later(1200,()=>say(b.name,l=>r[ix(l)].replace('{n}',o.name)))
  }
  const vote=(target:string)=>{
    stop();act(g,'0',{type:'vote',target},true)
    for(const b of bots){
      const c=g.players.filter(p=>p.id!==b.id&&(!g.cands.length||g.cands.includes(p.id)))
      const score=(id:string)=>g.traitors.includes(b.id)?Math.random():(sus.current[id]||0)+Math.random()*1.5
      const top=c.map(p=>[score(p.id),p.id] as const).sort((a,z)=>z[0]-a[0])[0]
      if(top)act(g,b.id,{type:'vote',target:top[1]},true)
    }
    if((g.phase as string)==='guess'&&g.accused!=='0')act(g,g.accused,{type:'guess',word:Math.random()<.33?g.word:g.options.find(w=>w!==g.word)!},true)
    tick(x=>x+1)
  }
  const won=g.winner==='jester'?g.jester==='0':(g.winner==='traitor')===g.traitors.includes('0')
  return<div className="space-y-3">
    <p className="card !py-3">{tr?t('T'):<>{t('I')} <b className="neon text-xl">{word(me.word,lang)}</b></>}{me.jester&&<span className="block text-amber-300">{i18n(lang,'youJ')}</span>}</p>
    <div ref={box} className="field h-56 overflow-y-auto space-y-1">{msgs.map((m,i)=><p key={i} className="break-words"><b className="text-rose-400">{m.who}:</b> {m.f(lang)}</p>)}</div>
    {g.phase==='talk'&&<><form className="flex gap-2" onSubmit={e=>{e.preventDefault();send()}}><input className="field" maxLength={120} placeholder={t('ph')} value={text} onChange={e=>setText(e.target.value)}/><button className="btn !w-auto">{t('send')}</button></form>
      <button className="btn alt" onClick={()=>{stop();act(g,'0',{type:'startVote'},true);tick(x=>x+1)}}>{t('open')}</button></>}
    {g.phase==='vote'&&<><p>{t('vote')}</p>{bots.filter(p=>!g.cands.length||g.cands.includes(p.id)).map(p=><button key={p.id} className="btn alt" onClick={()=>vote(p.id)}>{p.name}</button>)}</>}
    {g.phase==='guess'&&<><p>{t('guess')}</p>{g.options.map(w=><button key={w} className="btn alt" onClick={()=>{act(g,'0',{type:'guess',word:w},true);tick(x=>x+1)}}>{word(w,lang)}</button>)}</>}
    {g.phase==='end'&&<div className="card win space-y-3"><h2 className="neon text-3xl font-black">{t(won?'w':'l')}</h2>{g.winner==='jester'&&<p>{i18n(lang,'wJ')}</p>}{g.s.mode===3&&<p>{i18n(lang,'score')}: {g.players.map(p=>`${p.name} ${g.scores[p.id]||0}`).join(', ')}</p>}<p>{t('who')}: <b>{g.players.find(p=>g.traitors.includes(p.id))!.name}</b></p><p>{t('I')} <b>{word(g.word,lang)}</b></p><button className="btn" onClick={start}>{t('go')}</button><button className="btn alt" onClick={()=>{stop();setG(null)}}>{i18n(lang,'mode')}</button></div>}
  </div>
}
