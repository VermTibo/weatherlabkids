"use client"

import React, { useState, useEffect, useRef } from "react"

// ─── Antwerp live weather ───
const WEATHER = {
  temp: 13, label: 'Half bewolkt', emoji: '⛅',
  forecast: [
    { day: 'Don', high: 16, emoji: '⛅', rain: 10 },
    { day: 'Vri', high: 14, emoji: '🌤️', rain: 10 },
    { day: 'Zat', high: 14, emoji: '🌤️', rain: 5  },
    { day: 'Zon', high: 15, emoji: '☀️',  rain: 0  },
    { day: 'Maa', high: 15, emoji: '🌤️', rain: 10 },
  ]
}
const kidMsg = (t: number) =>
  t < 5  ? '🧤 Dikke jas aan!' :
  t < 12 ? '🧥 Jasje meenemen!' :
  t < 18 ? '😊 Lekker fris buiten!' :
           '😎 Zonnebril op!'

const WeatherWidget = () => {
  const [open, setOpen] = React.useState(false)
  return (
    <div className="relative shrink-0" style={{ zIndex: 200 }}>
      <button onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 bg-white border-4 border-black shadow-[4px_4px_0_#000] px-4 py-2 font-black text-sm uppercase hover:-translate-y-0.5 transition-transform select-none">
        <span style={{ display:'inline-block', animation:'wiggle 1.8s ease-in-out infinite' }}>{WEATHER.emoji}</span>
        <span>{WEATHER.temp}°C Antwerpen</span>
        <span className="text-xs">{open ? '▲' : '▼'}</span>
      </button>
      {open && (
        <div className="absolute right-0 top-[calc(100%+8px)] bg-white border-4 border-black shadow-[6px_6px_0_#000] p-4 w-72 select-none"
          style={{ animation:'popIn 0.2s ease both' }}>
          <div className="flex items-center gap-3 mb-3 pb-3 border-b-4 border-black">
            <span className="text-5xl" style={{ display:'inline-block', animation:'wiggle 1.8s ease-in-out infinite' }}>{WEATHER.emoji}</span>
            <div>
              <div className="font-black text-[10px] uppercase text-gray-400 tracking-widest">Antwerpen · Nu</div>
              <div className="font-black text-3xl leading-none">{WEATHER.temp}°C</div>
              <div className="font-bold text-xs text-gray-600">{WEATHER.label}</div>
            </div>
          </div>
          <div className="bg-yellow-300 border-2 border-black px-3 py-2 mb-3 font-black text-sm text-center">{kidMsg(WEATHER.temp)}</div>
          <div className="flex gap-1">
            {WEATHER.forecast.map((f, i) => (
              <div key={i} className="flex flex-col items-center bg-sky-50 border-2 border-black p-1 flex-1"
                style={{ animation:`popIn 0.3s ${i*0.07}s both` }}>
                <span className="text-[10px] font-black">{f.day}</span>
                <span className="text-xl leading-none my-0.5">{f.emoji}</span>
                <span className="text-[11px] font-bold">{f.high}°</span>
                {f.rain > 0 && <span className="text-[9px] text-blue-600 font-bold">{f.rain}%💧</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Weather info cards per effect ───
const WEATHER_INFO: Record<string, { icon: string; title: string; facts: string[]; tip: string; color: string }> = {
  sun: {
    icon: '☀️', title: 'Hittegolf!', color: '#FF6F00',
    facts: [
      '🌡️ Het is veel warmer dan normaal',
      '🏜️ De grond droogt heel snel uit',
      '🌋 Zelfs vulkanen worden actiever!',
      '💧 Drink veel water vandaag',
    ],
    tip: 'Blijf in de schaduw tussen 12u en 16u!'
  },
  rain: {
    icon: '🌧️', title: 'Stortbui!', color: '#1565C0',
    facts: [
      '💦 Er valt heel veel regen tegelijk',
      '🌊 Rivieren kunnen buiten hun oevers treden',
      '⛵ Boten bewegen flink heen en weer',
      '🐸 Kikkers zijn dol op dit weer!',
    ],
    tip: 'Neem een paraplu mee als je naar buiten gaat!'
  },
  snow: {
    icon: '❄️', title: 'Sneeuwstorm!', color: '#0288D1',
    facts: [
      '🌨️ Elke sneeuwvlok is uniek van vorm',
      '🏔️ Bergen worden bedekt met wit sneeuw',
      '🥶 Het is ijskoud buiten vandaag',
      '⛄ Perfecte dag om een sneeuwpop te maken!',
    ],
    tip: 'Doe warme kleren aan: jas, muts en wanten!'
  },
  lightning: {
    icon: '⚡', title: 'Zwaar Onweer!', color: '#4A148C',
    facts: [
      '⚡ Bliksem is superveel elektriciteit',
      '🔊 Donder is het geluid van warme lucht',
      '💡 Bliksem is 5× heter dan de zon!',
      '🏠 Blijf binnen, het is gevaarlijk buiten',
    ],
    tip: 'Blijf uit de buurt van bomen en water!'
  },
}

// ─── Isometric canvas map — drag to rotate ───
const WeatherMap = ({ effect }: { effect: string }) => {
  const canvasRef  = React.useRef<HTMLCanvasElement>(null)
  const tickRef    = React.useRef(0)
  const rafRef     = React.useRef<number | undefined>(undefined)
  const angleRef   = React.useRef(0)
  const dragRef    = React.useRef<{x:number,startAngle:number}|null>(null)

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!

    const onDown = (e: PointerEvent) => {
      dragRef.current = { x: e.clientX, startAngle: angleRef.current }
      canvas.setPointerCapture(e.pointerId)
    }
    const onMove = (e: PointerEvent) => {
      if (!dragRef.current) return
      const dx = e.clientX - dragRef.current.x
      angleRef.current = Math.max(-0.55, Math.min(0.55, dragRef.current.startAngle + dx * 0.003))
    }
    const onUp = () => { dragRef.current = null }
    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerup',   onUp)
    canvas.addEventListener('pointercancel', onUp)

    const project = (gx: number, gy: number, gz: number, W: number, H: number) => {
      const cx = 11, cy = 3
      const a   = angleRef.current
      const rx  = (gx - cx) * Math.cos(a) - (gy - cy) * Math.sin(a) + cx
      const ry  = (gx - cx) * Math.sin(a) + (gy - cy) * Math.cos(a) + cy
      const TW = 76, TH = 38
      const OX = W * 0.5 - 304, OY = H * 0.62 - 266
      return {
        x: OX + (rx - ry) * (TW / 2),
        y: OY + (rx + ry) * (TH / 2) - gz * TH
      }
    }

    const drawBox = (
      gx:number, gy:number, gz:number,
      gw:number, gd:number, gh:number,
      topCol:string, leftCol:string, rightCol:string,
      W:number, H:number
    ) => {
      const tl = project(gx,      gy,      gz+gh, W, H)
      const tr = project(gx+gw,   gy,      gz+gh, W, H)
      const br = project(gx+gw,   gy+gd,   gz+gh, W, H)
      const bl = project(gx,      gy+gd,   gz+gh, W, H)
      const bbl= project(gx,      gy+gd,   gz,    W, H)
      const bbr= project(gx+gw,   gy+gd,   gz,    W, H)
      const btr= project(gx+gw,   gy,      gz,    W, H)

      ctx.beginPath()
      ctx.moveTo(tr.x,tr.y); ctx.lineTo(br.x,br.y); ctx.lineTo(bbr.x,bbr.y); ctx.lineTo(btr.x,btr.y)
      ctx.closePath(); ctx.fillStyle=rightCol; ctx.fill()
      ctx.strokeStyle='rgba(0,0,0,0.18)'; ctx.lineWidth=0.5; ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(bl.x,bl.y); ctx.lineTo(br.x,br.y); ctx.lineTo(bbr.x,bbr.y); ctx.lineTo(bbl.x,bbl.y)
      ctx.closePath(); ctx.fillStyle=leftCol; ctx.fill()
      ctx.strokeStyle='rgba(0,0,0,0.18)'; ctx.lineWidth=0.5; ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(tl.x,tl.y); ctx.lineTo(tr.x,tr.y); ctx.lineTo(br.x,br.y); ctx.lineTo(bl.x,bl.y)
      ctx.closePath(); ctx.fillStyle=topCol; ctx.fill()
      ctx.strokeStyle='rgba(0,0,0,0.12)'; ctx.lineWidth=0.5; ctx.stroke()
    }

    const drawTile = (gx:number, gy:number, col:string, W:number, H:number, alpha=1) => {
      const t = project(gx,   gy,   0, W, H)
      const r = project(gx+1, gy,   0, W, H)
      const b = project(gx+1, gy+1, 0, W, H)
      const l = project(gx,   gy+1, 0, W, H)
      ctx.beginPath()
      ctx.moveTo(t.x,t.y); ctx.lineTo(r.x,r.y); ctx.lineTo(b.x,b.y); ctx.lineTo(l.x,l.y)
      ctx.closePath()
      ctx.globalAlpha=alpha; ctx.fillStyle=col; ctx.fill()
      ctx.strokeStyle='rgba(0,0,0,0.08)'; ctx.lineWidth=0.3; ctx.stroke()
      ctx.globalAlpha=1
    }

    const draw = () => {
      const t = tickRef.current * 0.04
      tickRef.current++
      const W = canvas.width, H = canvas.height
      ctx.clearRect(0,0,W,H)

      const skyColors: Record<string,[string,string]> = {
        sun:['#e8700a','#ffc033'], rain:['#455a70','#7a8fa0'],
        snow:['#7aaec8','#c0d8ec'], lightning:['#0d0d2e','#1a1a50'],
        '':['#1a88dd','#7ac8ff'],
      }
      const [s1,s2] = skyColors[effect] ?? skyColors['']
      const skyGrad = ctx.createLinearGradient(0,0,0,H)
      skyGrad.addColorStop(0,s1); skyGrad.addColorStop(1,s2)
      ctx.fillStyle=skyGrad; ctx.fillRect(0,0,W,H)

      if (effect!=='lightning') {
        const sx=W-110, sy=80
        ctx.save(); ctx.translate(sx,sy); ctx.rotate(t*0.4)
        for (let i=0;i<12;i++) {
          const a=i*Math.PI/6
          ctx.beginPath(); ctx.moveTo(Math.cos(a)*50,Math.sin(a)*50); ctx.lineTo(Math.cos(a)*66,Math.sin(a)*66)
          ctx.strokeStyle=effect==='sun'?'#ff8c00':'#ffe066'; ctx.lineWidth=4; ctx.lineCap='round'; ctx.stroke()
        }
        ctx.restore()
        ctx.beginPath(); ctx.arc(sx,sy,42,0,Math.PI*2); ctx.fillStyle=effect==='sun'?'#ff6600':'#ffd700'; ctx.fill()
        ctx.beginPath(); ctx.arc(sx,sy,34,0,Math.PI*2); ctx.fillStyle=effect==='sun'?'#ff8800':'#fff176'; ctx.fill()
        ctx.fillStyle=effect==='sun'?'#a33000':'#e6a800'
        ctx.fillRect(sx-14,sy-10,8,8); ctx.fillRect(sx+6,sy-10,8,8); ctx.fillRect(sx-12,sy+4,24,5)
      }

      if (effect==='lightning') {
        const mx=W-110, my=80
        ctx.beginPath(); ctx.arc(mx,my,32,0,Math.PI*2); ctx.fillStyle='#d8d8a0'; ctx.fill()
        ctx.beginPath(); ctx.arc(mx+14,my-10,25,0,Math.PI*2); ctx.fillStyle=s1; ctx.fill()
      }

      const drawCloud = (cx:number,cy:number,op:number,dark:boolean) => {
        const col=dark?'#7888a0':'white'
        ctx.globalAlpha=op
        ;[[0,0,52,30],[-28,8,38,24],[28,8,38,24],[0,-10,40,26]].forEach(([dx,dy,rw,rh])=>{
          ctx.beginPath(); ctx.ellipse(cx+dx,cy+dy,rw,rh,0,0,Math.PI*2); ctx.fillStyle=col; ctx.fill()
        })
        ctx.globalAlpha=1
      }
      const dk=effect==='rain'||effect==='lightning'
      drawCloud(90+Math.sin(t*0.18)*16,65,effect==='sun'?0.4:0.9,dk)
      drawCloud(340+Math.sin(t*0.14+1)*14,48,effect==='sun'?0.3:0.82,dk)
      drawCloud(570+Math.sin(t*0.21+2)*18,72,effect==='sun'?0.25:0.7,false)

      if (effect==='lightning') {
        const fl=Math.max(0,Math.sin(t*2.8)*0.22)
        ctx.fillStyle=`rgba(255,255,255,${fl})`; ctx.fillRect(0,0,W,H)
        const bolt=(bx:number,by:number,op:number)=>{
          ctx.globalAlpha=op; ctx.fillStyle='#ffe000'
          ctx.beginPath(); ctx.moveTo(bx,by); ctx.lineTo(bx-8,by+30); ctx.lineTo(bx+2,by+30)
          ctx.lineTo(bx-10,by+62); ctx.lineTo(bx+12,by+28); ctx.lineTo(bx+2,by+28)
          ctx.closePath(); ctx.fill(); ctx.globalAlpha=1
        }
        bolt(200,75,0.6+Math.sin(t*3)*0.35); bolt(580,60,0.5+Math.sin(t*2.5+1)*0.4)
      }

      if (effect!=='lightning'&&effect!=='rain') {
        const b1x=((t*22)%930)-20, b2x=((t*16+360)%930)-20
        ;[[b1x,88,1.8],[b2x,108,1.4]].forEach(([bx,by,lw])=>{
          ctx.strokeStyle='#111'; ctx.lineWidth=lw as number; ctx.lineCap='round'
          ctx.beginPath(); ctx.moveTo(bx as number,by as number)
          ctx.quadraticCurveTo(bx as number+7,by as number-7,bx as number+14,by as number); ctx.stroke()
          ctx.beginPath(); ctx.moveTo(bx as number+14,by as number)
          ctx.quadraticCurveTo(bx as number+21,by as number-7,bx as number+28,by as number); ctx.stroke()
        })
      }

      ctx.fillStyle=effect==='lightning'?'#0a1828':effect==='rain'?'#233040':'#1a6fbb'
      ctx.fillRect(0,H*0.46,W,H)
      for (let i=0;i<5;i++) {
        const wy=H*0.46+24+i*22, off=(tickRef.current*1.8+i*110)%W
        ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=2; ctx.lineCap='round'
        for (let wx=-80;wx<W+80;wx+=80) {
          ctx.beginPath(); ctx.moveTo(wx+off-W,wy); ctx.quadraticCurveTo(wx+off-W+20,wy-6,wx+off-W+40,wy); ctx.stroke()
        }
      }

      const snow=effect==='snow'
      const grass=snow?'#a8c8d8':'#56a83a'

      const B=(gx:number,gy:number,gz:number,gw:number,gd:number,gh:number,t:string,l:string,r:string)=>drawBox(gx,gy,gz,gw,gd,gh,t,l,r,W,H)
      const T=(gx:number,gy:number,col:string,a=1)=>drawTile(gx,gy,col,W,H,a)

      for (let gx=0;gx<=5;gx++) for (let gy=0;gy<=5;gy++) T(gx,gy,gx===0||gx===5||gy===0||gy===5?'#7a5a10':grass)
      B(0,0,0,6,6,0.45,grass,'#6a4e0e','#7a5a10')
      B(1,1,0.45,2,2,1.5,'#fff9e6','#e0c870','#d0b860')
      B(0.8,0.8,1.95,2.4,2.4,0.45,snow?'#ddeef8':'#e53935',snow?'#b0c8d8':'#b71c1c',snow?'#c0d8e8':'#c62828')
      B(2.2,1.0,1.95,0.3,0.3,0.9,'#c09060','#906838','#a07848')
      B(3.2,0.8,0.45,1.5,1.5,1.2,'#ffe0b2','#ffb74d','#ffcc80')
      B(3.0,0.6,1.65,1.9,1.9,0.38,snow?'#cce4f4':'#1565c0',snow?'#9ab8d0':'#0a3578',snow?'#aacce4':'#0d47a1')
      B(1.2,3.8,0.45,0.35,0.35,0.7,'#795548','#4e342e','#5d4037')
      B(0.6,3.2,1.15,1.4,1.4,1.1,snow?'#b8d8e8':'#2e7d32',snow?'#88a8bc':'#155016',snow?'#9abccc':'#1b5e20')
      B(4.1,3.5,0.45,0.35,0.35,0.6,'#795548','#4e342e','#5d4037')
      B(3.6,2.9,1.05,1.3,1.3,1.0,snow?'#c0dce8':'#388e3c',snow?'#90b0bc':'#1b5e20',snow?'#a0c0cc':'#2e7d32')
      B(2.5,3.5,0.45,0.7,0.7,0.45,'#9e9e9e','#616161','#757575')
      B(2.4,3.4,0.9,0.9,0.9,0.12,'#616161','#333','#424242')

      B(6,2.2,0,1,1.2,0.42,'#8d6e63','#5d4037','#6d4c41')
      B(6.1,2.25,0.42,0.8,0.9,0.12,'#a1887f','#795548','#8d6e63')
      B(7,2.2,0,1,1.2,0.42,'#8d6e63','#5d4037','#6d4c41')
      B(7.1,2.25,0.42,0.8,0.9,0.12,'#a1887f','#795548','#8d6e63')

      for (let gx=8;gx<=13;gx++) for (let gy=0;gy<=5;gy++) T(gx,gy,gx===8||gx===13||gy===0||gy===5?'#7a5a10':snow?'#b0ccd8':'#66bb6a')
      B(8,0,0,6,6,0.45,snow?'#b0ccd8':'#66bb6a','#6a4e0e','#7a5a10')
      B(8.5,0.5,0.45,5,5,2.2,'#4e342e','#2d1b17','#3e2723')
      B(9,1,2.65,4,4,2.0,'#5d4037','#3e2723','#4e342e')
      B(9.5,1.5,4.65,3,3,1.8,'#6d4c41','#4e342e','#5d4037')
      B(10,2,6.45,2,2,1.5,'#5d4037','#3e2723','#4e342e')
      B(10.3,2.3,7.95,1.4,1.4,1.0,'#4e342e','#2d1b17','#3e2723')
      B(10.5,2.5,8.95,1,1,0.28,'#3e2723','#1a0e0c','#2d1b17')
      if (effect==='sun') {
        const lp=0.6+Math.sin(t*2.8)*0.35
        ctx.globalAlpha=lp
        B(10.55,2.55,8.95,0.9,0.9,0.32,'#ff6f00','#bf360c','#e65100')
        ctx.globalAlpha=1
        ;[[10.6,3.1],[10.9,3.3],[11.1,2.8]].forEach(([dx,dy])=>{
          B(dx,dy,7.5+Math.sin(t*1.5)*0.2,0.18,0.18,0.9,'#ff5722','#bf360c','#e64a19')
          B(dx+0.05,dy+0.05,7.0+Math.sin(t*1.2)*0.3,0.14,0.14,0.7,'#ff7043','#e64a19','#f4511e')
        })
      }
      if (snow) {
        ctx.globalAlpha=0.9; B(10.2,2.2,8.2,1.6,1.6,0.4,'white','#d0e4ec','#e0eef5')
        ctx.globalAlpha=0.7; B(10.0,2.0,7.8,2.0,2.0,0.2,'white','#c8e0ec','#d8ecf5')
        ctx.globalAlpha=1
      }
      B(8.3,3.5,0.45,0.3,0.3,0.55,'#795548','#4e342e','#5d4037')
      B(7.9,3.1,0.95,1.2,1.2,1.0,snow?'#b0d0e0':'#1b5e20',snow?'#80a4b8':'#0f3d12',snow?'#90b4c8':'#145016')
      B(12.4,3.8,0.45,0.3,0.3,0.5,'#795548','#4e342e','#5d4037')
      B(12.0,3.4,0.9,1.1,1.1,0.95,snow?'#b8d8e8':'#2e7d32',snow?'#88acb8':'#145016',snow?'#98bcc8':'#1b5e20')

      B(14,2.8,0,1,1.2,0.42,'#8d6e63','#5d4037','#6d4c41')
      B(14.1,2.85,0.42,0.8,0.9,0.12,'#a1887f','#795548','#8d6e63')
      B(15,2.8,0,1,1.2,0.42,'#8d6e63','#5d4037','#6d4c41')
      B(15.1,2.85,0.42,0.8,0.9,0.12,'#a1887f','#795548','#8d6e63')

      for (let gx=16;gx<=21;gx++) for (let gy=1;gy<=6;gy++) T(gx,gy,gx===16||gx===21||gy===1||gy===6?'#7a5a10':snow?'#90b8cc':'#1e88e5')
      B(16,1,0,6,6,0.45,snow?'#90b8cc':'#1e88e5','#6a4e0e','#7a5a10')
      B(16,3.2,0.45,1.8,0.6,0.38,'#8d6e63','#5d4037','#6d4c41')
      ;[0,0.4,0.8,1.2,1.6].forEach(dx=>B(16+dx,3.1,0.45,0.15,0.8,0.55,'#6d4c41','#4e342e','#5d4037'))
      B(17.2,1.5,0.45,2.2,1.8,1.5,'#cfd8dc','#90a4ae','#b0bec5')
      B(17.0,1.3,1.95,2.6,2.2,0.42,snow?'#cce4f0':'#546e7a',snow?'#37474f':'#37474f',snow?'#aacce0':'#455a64')
      B(17.3,1.6,1.05,0.5,0.4,0.55,'#b8e8ff','#70b8d0','#90cce0')
      B(18.6,1.6,1.05,0.5,0.4,0.55,'#b8e8ff','#70b8d0','#90cce0')
      B(20.2,1.8,0.45,0.7,0.7,2.8,'#f5f5f5','#cccccc','#e0e0e0')
      ;[0.85,1.55,2.25].forEach(z=>{ctx.globalAlpha=0.75;B(20.2,1.8,0.45+z,0.7,0.7,0.25,'#ef5350','#b71c1c','#c62828');ctx.globalAlpha=1})
      B(20.0,1.6,3.25,1.1,1.1,0.38,'#ff5722','#d84315','#e64a19')
      const bc=effect==='lightning'?'#ffff00':'#fffde7', bs=effect==='lightning'?'#ffd600':'#fff9c4'
      B(20.0,1.6,3.63,1.1,1.1,0.28,bc,bs,bs)
      if (effect==='rain') {
        ctx.globalAlpha=0.22+Math.sin(t*1.5)*0.1
        B(16,1,0.18,6,6,0.5,'rgba(30,120,200,0.5)','#0d47a1','#1565c0')
        ctx.globalAlpha=1
      }

      const boatT=Math.sin(t*1.1), boatGX=11+boatT*0.15, boatGY=7.5+Math.cos(t*0.7)*0.1, boatZ=0.18+boatT*0.08
      B(boatGX-0.9,boatGY-0.35,boatZ,1.8,0.7,0.3,'white','#bdbdbd','#eeeeee')
      B(boatGX-0.8,boatGY-0.25,boatZ+0.3,1.6,0.5,0.22,'#d32f2f','#9a1212','#b71c1c')
      B(boatGX-0.05,boatGY-0.05,boatZ+0.52,0.1,0.1,1.8,'#4e342e','#2d1b17','#3e2723')
      B(boatGX+0.05,boatGY-0.05,boatZ+0.7,0.7,0.05,1.2,'white','#ddd','#eeeeee')
      B(boatGX-0.75,boatGY-0.05,boatZ+0.7,0.7,0.05,1.0,'#f5f5f5','#ccc','#e0e0e0')
      B(boatGX+0.05,boatGY-0.05,boatZ+2.25,0.5,0.05,0.25,'#fdd835','#f57f17','#f9a825')

      if (effect==='rain') {
        for (let i=0;i<70;i++) {
          const dx=(i*139.3+31)%W, dy=((i*83+tickRef.current*6)%H)
          ctx.strokeStyle='#82b8e8'; ctx.lineWidth=1.5; ctx.globalAlpha=0.5
          ctx.beginPath(); ctx.moveTo(dx,dy); ctx.lineTo(dx-3,dy+10); ctx.stroke()
          ctx.globalAlpha=1
        }
      }
      if (effect==='snow') {
        for (let i=0;i<60;i++) {
          const fx=(i*167.1+21)%W, fy=((i*103+tickRef.current*2.2)%H), fr=2+(i%3)*1.8
          ctx.globalAlpha=0.45+(i%2)*0.4; ctx.fillStyle='white'
          ctx.fillRect(fx-fr/2,fy-1,fr,2); ctx.fillRect(fx-1,fy-fr/2,2,fr)
          ctx.globalAlpha=1
        }
      }

      const cpx=W-42, cpy=H-42
      ctx.fillStyle='rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.arc(cpx,cpy,22,0,Math.PI*2); ctx.fill()
      ctx.fillStyle='white'
      ctx.beginPath(); ctx.moveTo(cpx,cpy-14); ctx.lineTo(cpx+5,cpy-2); ctx.lineTo(cpx,cpy-6); ctx.lineTo(cpx-5,cpy-2); ctx.closePath(); ctx.fill()
      ctx.fillStyle='rgba(255,255,255,0.4)'
      ctx.beginPath(); ctx.moveTo(cpx,cpy+14); ctx.lineTo(cpx+5,cpy+2); ctx.lineTo(cpx,cpy+6); ctx.lineTo(cpx-5,cpy+2); ctx.closePath(); ctx.fill()
      ctx.fillStyle='white'; ctx.font='bold 9px monospace'; ctx.textAlign='center'
      ctx.fillText('N',cpx,cpy-17)

      rafRef.current = requestAnimationFrame(draw)
    }

    const resize = () => { canvas.width=canvas.offsetWidth; canvas.height=canvas.offsetHeight }
    resize()
    window.addEventListener('resize', resize)
    draw()
    return () => {
      cancelAnimationFrame(rafRef.current!)
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup',   onUp)
      canvas.removeEventListener('pointercancel', onUp)
    }
  }, [effect])

  return (
    <canvas
      ref={canvasRef}
      style={{ width:'100%', height:'100%', display:'block', cursor:'grab' }}
    />
  )
}


export default function WeatherLabDiorama() {
  const [hasStarted,   setHasStarted]   = useState(false)
  const [view,         setView]         = useState<'lab'|'map'>('lab')
  const [selected,     setSelected]     = useState<string[]>([])
  const [currentMatch, setCurrentMatch] = useState<any>(null)
  const [completed,    setCompleted]    = useState<Set<string>>(new Set())
  const [showCongrats, setShowCongrats] = useState(false)
  const [countdown,    setCountdown]    = useState(10)
  const [speaking,     setSpeaking]     = useState(false)

  // ── TTS helpers ──────────────────────────────────────────────────────────
  // We keep a ref to the active utterance so we can cancel it from anywhere.
  const uttRef = useRef<SpeechSynthesisUtterance | null>(null)

  /** Immediately stop any ongoing speech and reset state. */
  const stopSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()   // cancels ALL queued + active utterances
    uttRef.current = null
    setSpeaking(false)
  }

  /** Toggle: if already speaking → stop; otherwise → start. */
  const speak = (info: typeof WEATHER_INFO[string] | null) => {
    if (!info) return

    // If already speaking, stop immediately and return
    if (speaking) {
      stopSpeech()
      return
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return

    // Strip emoji / non-latin chars for clean TTS input
    const clean = (s: string) =>
      s.replace(/[^a-zA-ZÀ-ɏ0-9\s.,!?\-]/g, '').replace(/\s+/g, ' ').trim()

    const text = [
      clean(info.title),
      ...info.facts.map(clean),
      'Tip: ' + clean(info.tip),
    ].join('. ')

    const synth = window.speechSynthesis
    const utt   = new SpeechSynthesisUtterance(text)
    utt.lang    = 'nl-NL'
    utt.rate    = 0.85
    utt.pitch   = 1.0
    utt.volume  = 1.0

    utt.onstart = () => setSpeaking(true)

    utt.onend = () => {
      uttRef.current = null
      setSpeaking(false)
    }

    utt.onerror = (e: SpeechSynthesisErrorEvent) => {
      // 'interrupted' and 'canceled' both fire when we call cancel() ourselves —
      // treat them as normal stops, not real errors.
      if (e.error === 'interrupted' || e.error === 'canceled') return
      uttRef.current = null
      setSpeaking(false)
    }

    uttRef.current = utt
    // Set speaking true optimistically; onstart may fire async or not at all on
    // some browsers, so we set it here as well to guarantee the button flips.
    setSpeaking(true)
    synth.speak(utt)
  }
  // ─────────────────────────────────────────────────────────────────────────

  const RECIPES: Record<string,any> = {
    'sun-warm':       { video:'/animation/Chill.mp4',   effect:'sun',       explanation:'Hittegolf!'    },
    'cold-rain':      { video:'/animation/Droevig.mp4', effect:'rain',      explanation:'Stortbui!'     },
    'cold-wind':      { video:'/animation/Koud.mp4',    effect:'snow',      explanation:'Sneeuwstorm!'  },
    'lightning-wind': { video:'/animation/Boos.mp4',    effect:'lightning', explanation:'Zwaar Onweer!' },
  }

  const INGREDIENTS = [
    { id:'sun',       emoji:'☀️', color:'bg-yellow-400' },
    { id:'rain',      emoji:'🌧️', color:'bg-blue-400'   },
    { id:'wind',      emoji:'💨', color:'bg-slate-300'   },
    { id:'lightning', emoji:'⚡', color:'bg-purple-400'  },
    { id:'warm',      emoji:'🔥', color:'bg-orange-500'  },
    { id:'cold',      emoji:'❄️', color:'bg-cyan-300'    },
  ]

  // Stop speech whenever the matched effect changes (new experiment)
  useEffect(() => {
    stopSpeech()
  }, [currentMatch])

  useEffect(() => {
    if (selected.length === 2) {
      const key = [...selected].sort().join('-')
      const m = RECIPES[key]
      if (m) {
        setCurrentMatch(m)
        setCompleted(prev => {
          const next = new Set(prev)
          next.add(m.effect)
          if (next.size === 4) {
            setTimeout(() => setShowCongrats(true), 600)
          }
          return next
        })
      } else {
        setTimeout(() => setSelected([]), 900)
      }
    }
  }, [selected])

  // Stop speech when congrats screen appears or when the user navigates away
  useEffect(() => {
    if (showCongrats) stopSpeech()
  }, [showCongrats])

  // Stop speech when switching to map view
  useEffect(() => {
    if (view === 'map') stopSpeech()
  }, [view])

  // Cleanup on unmount
  useEffect(() => {
    return () => { stopSpeech() }
  }, [])

  // Countdown timer when congrats screen is showing
  useEffect(() => {
    if (!showCongrats) return
    setCountdown(10)
    const interval = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) {
          clearInterval(interval)
          setShowCongrats(false)
          setHasStarted(false)
          setCompleted(new Set())
          setCurrentMatch(null)
          setSelected([])
          setView('lab')
          return 10
        }
        return c - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [showCongrats])

  const effect = currentMatch?.effect ?? ''
  const info = effect ? WEATHER_INFO[effect] : null

  return (
    <main className="fixed inset-0 w-full h-full bg-[#fdfaf5] font-mono overflow-hidden">

      {/* ══ MAP VIEW ══ */}
      <div className={`absolute inset-0 z-50 transition-transform duration-700 bg-[#fdfaf5] ${view==='map'?'translate-y-0':'-translate-y-full'}`}>
        <WeatherMap effect={effect}/>
        <div className="absolute bottom-6 left-6 z-100">
          <button onClick={() => setView('lab')}
            className="bg-yellow-400 border-4 border-black shadow-[4px_4px_0_#000] px-8 py-3 font-black text-lg uppercase hover:-translate-y-0.5 transition-transform">
            ← TERUG
          </button>
        </div>
        {currentMatch && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-100 bg-white border-4 border-black shadow-[4px_4px_0_#000] px-6 py-3 font-black text-lg uppercase">
            {currentMatch.explanation}
          </div>
        )}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-100 bg-black/40 text-white font-black text-xs px-4 py-2 rounded-full uppercase tracking-widest pointer-events-none">
          🖱️ Sleep om te draaien
        </div>
      </div>

      {/* ══ LAB VIEW ══ */}
      <div className={`relative w-full h-full flex flex-col p-8 transition-opacity duration-300 ${hasStarted && view==='lab' ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>

        <header className="flex justify-between items-start mb-6">
          <div className="bg-white border-4 border-black shadow-[6px_6px_0_#000] px-8 py-4 text-3xl font-black italic uppercase">
            WEATHER<span className="text-blue-600">LAB</span>
          </div>
          <WeatherWidget/>
        </header>

        {/* ── PROGRESS ── */}
        <div className="flex gap-3 mb-3 justify-center">
          {[{e:'sun',emoji:'☀️'},{e:'rain',emoji:'🌧️'},{e:'snow',emoji:'❄️'},{e:'lightning',emoji:'⚡'}].map(({e,emoji})=>(
            <div key={e} className={`w-10 h-10 rounded-full border-3 flex items-center justify-center text-xl transition-all duration-300 ${completed.has(e)?'bg-white border-black scale-110 shadow-[3px_3px_0_#000]':'bg-gray-100 border-gray-300 opacity-30 grayscale'}`} style={{border: completed.has(e)?'3px solid black':'3px solid #d1d5db'}}>
              {emoji}
            </div>
          ))}
        </div>

        {/* Main content row */}
        <div className="flex-1 flex items-center justify-center gap-8">

          {/* LEFT: info text block */}
          <div className="w-56 shrink-0">
            {info ? (
              <div className="bg-white border-4 border-black shadow-[6px_6px_0_#000] p-5"
                style={{ animation:'popIn 0.3s ease both' }}>
                <div className="text-5xl mb-3 text-center" style={{ animation:'wiggle 1.5s ease-in-out infinite', display:'block' }}>
                  {info.icon}
                </div>
                <h3 className="font-black text-xl uppercase italic text-center mb-4 leading-tight"
                  style={{ color: info.color }}>
                  {info.title}
                </h3>
                <ul className="space-y-2 mb-4">
                  {info.facts.map((f,i) => (
                    <li key={i} className="text-xs font-bold leading-snug">{f}</li>
                  ))}
                </ul>
                <div className="bg-yellow-300 border-2 border-black p-2 text-xs font-black text-center leading-snug">
                  {info.tip}
                </div>
                <button
                  onClick={() => speak(info)}
                  className={`mt-3 w-full font-black text-sm uppercase py-3 flex items-center justify-center gap-2 transition-all hover:scale-105 active:scale-95 ${speaking ? 'bg-red-500 text-white' : 'bg-green-400 text-black'}`}
                  style={{border:'4px solid black', boxShadow: speaking ? '3px 3px 0 #000' : '4px 4px 0 #000'}}>
                  <span style={{fontSize:'20px'}}>{speaking ? '⏹' : '▶'}</span>
                  <span>{speaking ? 'Stop' : 'Voorlezen'}</span>
                </button>
              </div>
            ) : (
              <div className="bg-white border-4 border-black shadow-[6px_6px_0_#000] p-5 text-center opacity-40">
                <div className="text-4xl mb-3">🔬</div>
                <p className="font-black text-xs uppercase leading-snug">Maak een combinatie om te beginnen!</p>
              </div>
            )}
          </div>

          {/* CENTER: video */}
          <div className="relative bg-white border-4 border-black shadow-[8px_8px_0_#000] p-2 w-full max-w-sm aspect-square flex items-center justify-center overflow-hidden shrink-0">
            <video key={currentMatch?.video ?? 'normal'} autoPlay muted playsInline loop className="w-full h-full object-contain">
              <source src={currentMatch?.video ?? '/animation/normal.mp4'} type="video/mp4"/>
            </video>
          </div>

          {/* RIGHT: result + map button */}
          <div className="w-56 shrink-0">
            {currentMatch ? (
              <div className="bg-white border-4 border-black shadow-[8px_8px_0_#000] p-6 text-center"
                style={{ animation:'popIn 0.25s ease both' }}>
                <h3 className="text-2xl font-black uppercase italic mb-5 leading-tight">{currentMatch.explanation}</h3>
                <button onClick={() => setView('map')}
                  className="w-full bg-blue-500 text-white font-black py-3 border-4 border-black shadow-[4px_4px_0_#000] text-xs uppercase hover:-translate-y-0.5 transition-transform">
                  BEKIJK OP DE KAART
                </button>
              </div>
            ) : (
              <div className="bg-white border-4 border-black shadow-[6px_6px_0_#000] p-5 text-center opacity-40">
                <div className="text-4xl mb-3">🗺️</div>
                <p className="font-black text-xs uppercase leading-snug">Resultaat verschijnt hier</p>
              </div>
            )}
          </div>
        </div>

        {/* ingredients */}
        <footer className="flex flex-col items-center gap-5 mt-6">
          <div className="flex gap-6">
            {[0,1].map(i => (
              <div key={i} className={`w-20 h-20 border-4 border-black shadow-[4px_4px_0_#000] flex items-center justify-center text-4xl bg-white ${selected[i]?'':'opacity-20'}`}>
                {selected[i] ? INGREDIENTS.find(g => g.id===selected[i])?.emoji : ''}
              </div>
            ))}
          </div>
          <div className="bg-white border-4 border-black p-4 shadow-[6px_6px_0_#000] flex gap-4">
            {INGREDIENTS.map(ing => (
              <button key={ing.id} disabled={selected.includes(ing.id)}
                onClick={() => setSelected(p => p.length===2 ? [ing.id] : [...p, ing.id])}
                className={`${ing.color} w-16 h-16 border-4 border-black flex items-center justify-center text-3xl hover:-translate-y-1 transition-transform disabled:opacity-40`}>
                {ing.emoji}
              </button>
            ))}
          </div>
          <button onClick={() => { setSelected([]); setCurrentMatch(null) }}
            className="text-red-600 font-black uppercase underline text-xs">
            RESET EXPERIMENT
          </button>
        </footer>
      </div>

      {/* ══ CONGRATS SCREEN ══ */}
      {showCongrats && (
        <div className="absolute inset-0 z-200 flex items-center justify-center bg-yellow-300/90"
          style={{ animation:'popIn 0.4s ease both' }}>
          <div className="bg-white border-8 border-black shadow-[20px_20px_0_#000] p-14 text-center max-w-lg rotate-1">
            <div className="text-7xl mb-4" style={{ animation:'wiggle 1s ease-in-out infinite' }}>🏆</div>
            <h2 className="text-5xl font-black uppercase italic leading-none mb-3">
              Gefeliciteerd!
            </h2>
            <p className="font-black text-lg mb-2">Je hebt alle 4 weerfenomenen ontdekt!</p>
            <div className="flex justify-center gap-3 my-5">
              {['☀️','🌧️','❄️','⚡'].map((e,i) => (
                <span key={i} className="text-4xl" style={{ animation:`popIn 0.3s ${i*0.1}s both` }}>{e}</span>
              ))}
            </div>
            <p className="text-sm font-bold text-gray-500 mb-6 uppercase">Jij bent een echte weerwetenschapper!</p>
            <div className="flex items-center justify-center gap-4">
              <div className="w-16 h-16 border-4 border-black bg-yellow-400 flex items-center justify-center">
                <span className="font-black text-3xl leading-none">{countdown}</span>
              </div>
              <span className="font-black text-sm uppercase">seconden tot opnieuw beginnen</span>
            </div>
            <div className="mt-4 bg-gray-200 border-2 border-black h-4 overflow-hidden">
              <div className="h-full bg-yellow-400 transition-all duration-1000"
                style={{ width:`${(countdown/10)*100}%` }}/>
            </div>
          </div>
        </div>
      )}

      {/* ══ START SCREEN ══ */}
      {!hasStarted && (
        <div className="absolute inset-0 z-100 flex items-center justify-center bg-[#fdfaf5]">
          <div className="bg-white border-8 border-black p-20 -rotate-2 text-center shadow-[15px_15px_0_#000]">
            <h1 className="text-8xl font-black mb-10 italic uppercase leading-none">
              WEATHER<br/><span className="text-blue-600">LAB</span>
            </h1>
            <button onClick={() => setHasStarted(true)}
              className="bg-yellow-400 border-4 border-black shadow-[6px_6px_0_#000] px-14 py-8 text-4xl font-black uppercase hover:scale-105 transition-transform">
              START!
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes wiggle     { 0%,100%{transform:rotate(-10deg) scale(1)} 50%{transform:rotate(10deg) scale(1.2)} }
        @keyframes popIn      { from{opacity:0;transform:scale(0.85) translateY(8px)} to{opacity:1;transform:scale(1) translateY(0)} }
        @keyframes floodPulse { 0%,100%{opacity:0.15} 50%{opacity:0.45} }
        @keyframes bounce     { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-12px)} }
      `}</style>
    </main>
  )
}
