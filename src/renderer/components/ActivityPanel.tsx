import { useMemo, useState } from 'react';
import { useStore } from '../store/useStore';
import { activityDays } from '../../shared/activity';
import { CountUp } from './CountUp';

export function ActivityPanel({ date }: { date: string }) {
  const history = useStore(s => s.history);
  const [range, setRange] = useState(7);
  const days = useMemo(() => activityDays(history, range, new Date(date)), [history, range, date]);
  const peak = Math.max(1,...days.map(d=>d.seconds));
  const minutes = Math.floor(days.reduce((sum, d)=>sum+d.seconds,0)/60);
  const active = days.filter(d => d.seconds > 0).length;
  return <section className="liquid-glass-card p-5">
    <div className="flex justify-between items-center">
      <h3 className="font-semibold text-sm">Playtime</h3>
      <div className="range" role="group" aria-label="Playtime range">
        {[7,30].map(n=><button key={n} aria-pressed={range===n} onClick={()=>setRange(n)}>{n} days</button>)}
      </div>
    </div>
    <div className="activity">
      <div>
        <strong><CountUp to={Math.floor(minutes/60)}/>h {minutes%60}m</strong>
        <p>{active ? active + (active === 1 ? ' active day' : ' active days') : 'Completed sessions appear here.'}</p>
      </div>
      <div className="bars">
        {days.map(({ date,seconds }, i)=>{
          const label = date + ' · ' + Math.floor(seconds/3600)+'h '+Math.floor(seconds%3600/60)+'m';
          return <div key={date} title={label} aria-label={label}>
            <i style={{height: Math.max(seconds ? 4 : 0,seconds/peak*100)+'%'}}/>
            <span>{range===7 ? date.slice(0,3) : (i%7===0 ? new Date(date).getDate() : '')}</span>
          </div>;
        })}
      </div>
    </div>
  </section>;
}
