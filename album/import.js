// Synthetic reader. Callbacks report a cumulative offset within one file.
const el=id=>document.getElementById(id)
const MB=1000000, capacities=frames.map(f=>f.mb*MB)
const total=capacities.reduce((a,b)=>a+b,0)
const tiles=[...el('photos').children]
const lessMotion=matchMedia('(prefers-reduced-motion: reduce)')
const offsets=[0,0,0]
let mode='normal', phase='idle', interrupted=false, tickId=0, last=0
function receive(i,offset){
  offsets[i]=Math.max(offsets[i],Math.min(capacities[i],offset))
}
function stop(){
  cancelAnimationFrame(tickId)
  tickId=0
}
function reset(nextMode){
  stop()
  offsets.fill(0)
  mode=nextMode
  interrupted=false
  phase='idle'
  document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',String(b.id===mode)))
  draw()
}
function read(now){
  if(phase!=='running')return
  let delta=Math.floor((now-last)*1000)
  if(delta<32000){tickId=requestAnimationFrame(read);return}
  last=now
  for(let i=0;i<3 && delta>0;i++){
    const old=offsets[i]
    let next=Math.min(capacities[i],old+delta)
    if(i===2 && mode==='fault' && !interrupted && next>=4*MB){
      next=4*MB
      phase='fault'
      interrupted=true
    }
    receive(i,next)
    delta-=next-old
    // Hold the two-file checkpoint so the 2/3 versus 30% contrast is readable.
    if(i===1 && next===capacities[i] && old<next){
      last=now+650
      break
    }
    if(phase==='fault')break
  }
  if(offsets.every((n,i)=>n===capacities[i]))phase='done'
  draw()
  if(phase==='running')tickId=requestAnimationFrame(read)
}
function setText(node,text){
  if(node.textContent!==text)node.textContent=text
}
function draw(){
  const sum=offsets.reduce((a,b)=>a+b,0)
  const n=offsets.filter((v,i)=>v===capacities[i]).length
  const unknown=mode==='unknown' && phase!=='done'
  const pct=Math.floor(100*sum/total)
  const readable=(num,limit)=>(num===limit?num/MB:Math.floor(num/10000)/100).toFixed(2)
  const paused=phase==='paused'
  const status={idle:'准备导入',running:'正在导入',paused:'已暂停',fault:'读取中断',done:'导入完成'}
  const action={idle:'开始导入',running:'暂停',paused:'继续导入',fault:'断点重试',done:'重新播放'}
  setText(el('status'),status[phase])
  setText(el('start'),action[phase])
  el('cancel').disabled=phase==='idle'
  setText(el('count'),n+' / 3')
  setText(el('current'),n===3?'全部已显影':(phase==='idle'?'下一张 · ':'当前 · ')+frames[n].title)
  setText(el('percent'),unknown?'—':pct+'%')
  setText(el('size'),readable(sum,total)+' MB / '+(unknown?'总量未知':total/MB+' MB'))
  const meter=el('meter')
  meter.classList.toggle('pulse',unknown)
  meter.classList.toggle('still',phase!=='running')
  el('bar').style.width=unknown?'42%':pct+'%'
  if(unknown)meter.removeAttribute('aria-valuenow')
  else meter.setAttribute('aria-valuenow',String(pct))
  tiles.forEach((card,i)=>{
    const missing=unknown && i===2 && n<3
    const done=offsets[i]===capacities[i]
    const active=!done && n===i && phase!=='idle'
    card.dataset.loaded=offsets[i]
    card.dataset.stage=done?'done':active?'loading':'idle'
    setText(card.querySelector('.quality'),done?'已显影':active?(paused?'暂停':phase==='fault'?'中断':'显影中'):'待导入')
    setText(card.querySelector('small'),readable(offsets[i],capacities[i])+' / '+(missing?'?':frames[i].mb)+' MB')
    const ratio=missing || (lessMotion.matches&&!done)?0:offsets[i]/capacities[i]
    const y=310*(1-ratio)
    card.querySelector('.cover').setAttribute('y',y)
    const line=card.querySelector('.scan')
    line.setAttribute('transform','translate(0 '+y+')')
    line.style.visibility=ratio>0&&ratio<1?'visible':'hidden'
  })
  const hints={
    normal:'每张相纸由下向上显影。文件大小不同，完成张数与总进度不同步。',
    fault:'第三张读到 4 MB 时会模拟中断。重试会从断点继续。',
    unknown:'第三张大小未知。只显示已读数据，收到结束信号才标记完成。'
  }
  setText(el('hint'),phase==='fault'?'已保留 7 MB。请点“断点重试”，无需重新读取前两张。':
    phase==='done'?'3 张相纸已全部显影。共读取 10 MB。':hints[mode])
}
el('start').onclick=()=>{
  if(phase==='running'){
    stop()
    phase='paused'
    draw()
    return
  }
  if(phase==='done')reset(mode)
  if(phase==='fault')receive(2,4*MB) // duplicate offset on reconnect
  phase='running'
  last=performance.now()
  draw()
  tickId=requestAnimationFrame(read)
}
el('cancel').onclick=()=>reset(mode)
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>reset(b.id))
lessMotion.addEventListener('change',draw)
reset('normal')
