import type { Coral } from '@/lib/reef';
const coralAscii = String.raw`                #
             _#_#_#_       #
         #  #\#/#\#/#     _#_
        _#_ \#\#/#/#/  #  #/#
      # #\#  \#|#/#  _#_ /#/
     _#_ \#\  \|/   #/# /#/
   # #\#  \#\  |   /#/ /#/
  _#_ \#\  \#\ |  /#/ /#/
  #\#  \#\  \#\| /#/ /#/
   \#\__\#\__\#|/#/__/#/
    \#\__\#\__\|/__/#/#
     \#\__\#\__|__/#/#/
      \#\__\#\ | /#/#/
       \#\__\#\|/#/#/
        \#\__\#|/#/
         \#\__\|/#/
          \#\  |#/
           \#\ |/
            \#\|
             \#|
             /#|\
         ___/#_|_#\___
       /:::::::#:::::::\
      /:::::::::::::::::\
         ...:::::::...`;
export function CoralArt({large=false,bleached=false}:{large?:boolean;bleached?:boolean}) {
 if (large) return <pre className={`coral-ascii ${bleached ? 'bleached' : ''}`} role="img" aria-label="Branching coral specimen">{coralAscii}</pre>;
 return <svg viewBox="0 0 180 170" className={`${large?'coral-art':'colony-art'} ${bleached?'bleached':''}`} aria-label="Branching coral specimen"><g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square"><path d="M90 151V81M90 120L54 96 39 62M90 104L124 82 142 41M90 85L68 55 66 25M90 98L104 60 102 30M54 96L27 95 17 77M54 80L63 65 61 45M39 62L22 52 21 36M39 62L45 39 42 20M124 82L150 76 162 53M142 41L127 26 127 10M142 41L153 20 153 7M104 60L119 48 119 30M68 55L83 36 80 18M90 135L121 115 131 95M121 115L146 113 156 92M90 139L59 123 47 108M59 123L33 121 24 109"/><path d="M65 153H117M58 159H126M51 165H133" strokeDasharray="2 3"/></g><g fill="currentColor">{Array.from({length:55},(_,i)=><rect key={i} x={18+(i*37%145)} y={15+(i*19%110)} width="2" height="2" opacity=".55"/>)}</g></svg>;
}
export function Sonar({corals,diver,matches,restored,selected,onSelect,onMove}:{corals:Coral[];diver:{x:number;y:number};matches:number[];restored:number[];selected:number|null;onSelect:(id:number)=>void;onMove:(x:number,y:number)=>void}) {
 return <div className="sonar-map" tabIndex={0} aria-label="Sonar navigation map" onClick={e=>{const b=e.currentTarget.getBoundingClientRect();onMove(Math.max(4,Math.min(96,(e.clientX-b.left)/b.width*100)),Math.max(5,Math.min(95,(e.clientY-b.top)/b.height*100)));}}>
 <svg className="bathymetry" viewBox="0 0 500 600" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="currentColor" strokeWidth=".5"/></pattern></defs><rect width="500" height="600" fill="url(#grid)"/>{Array.from({length:17},(_,i)=><path key={i} d={`M${-130+i*12} -30 C${380+i*12} ${90+i*9}, ${-140+i*11} ${230+i*8}, ${150+i*12} ${350+i*11} S${630+i*11} ${470+i*8}, ${280+i*19} 650`} fill="none" stroke="currentColor" strokeWidth={i%4===0?1.4:.65}/>)}</svg>
  <div className="map-coord top-coord">14°21′S / 170°45′W</div><div className="map-coord bottom-coord">SIMULATED REEF SECTOR <span>SONAR ACTIVE</span></div>
 <div className="map-depth">28.0<span>M</span><small>CURRENT DEPTH</small></div>
 {corals.map(c=><div key={c.id} className={`colony ${restored.includes(c.id)?'restored':c.condition==='bleached'?'damaged':'healthy'} ${matches.includes(c.id)?'matched':''} ${selected===c.id?'selected':''}`} style={{left:`${c.x}%`,top:`${c.y}%`}} onClick={e=>{e.stopPropagation();onSelect(c.id);}} role="button" tabIndex={0} aria-label={`Navigate to coral ${c.id}`} onKeyDown={e=>{if(e.key==='Enter')onSelect(c.id);}}><CoralArt bleached={c.condition==='bleached'&&!restored.includes(c.id)}/><span>{String(c.id).padStart(3,'0')}</span></div>)}
 <div className="diver" style={{left:`${diver.x}%`,top:`${diver.y}%`}}><div className="sonar-ring"/><div className="sonar-ring ring-two"/><svg viewBox="0 0 44 44"><path d="M17 15l12 8-8 11-12-8zM28 23l9-7M35 16l5 1M21 34l-4 6M9 26l-6 4M17 15l4-6"/><circle cx="27" cy="10" r="4"/></svg><span>YOU</span></div>
 <div className="map-scale"><span/> 20 M</div>
 </div>;
}
