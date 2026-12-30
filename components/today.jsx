'use client';
import { useRef, useState } from 'react';
import { CaretLeftIcon, CaretRightIcon, CheckCircleIcon, LightningIcon, LockOpenIcon, PlusIcon, TrashIcon, XIcon } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Confirm } from '@/components/confirm';
import { PageHead } from '@/components/page-head';
import { ExercisePicker } from '@/components/exercise-picker';
import { LastLifts } from '@/components/last-lifts';
import { doneCount, volume } from '@/lib/stats';
import { swipeStep } from '@/lib/swipe';
import { addDays, today } from '@/lib/use-data';
import { cn } from '@/lib/utils';

const num = (v) => (v === '' ? '' : Number(v));
const fmtDate = (d) => new Date(d + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
const fmtTime = (iso) => new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
// Finished workouts show values as plain text.
const lockedInput = 'pointer-events-none border-transparent bg-transparent';
const setRow = 'grid grid-cols-[1.5rem_minmax(0,1fr)_minmax(0,1fr)_2rem_2rem] items-center gap-2';

export function Today({ data, save, update, remove }) {
  const [date, setDate] = useState(today);
  const [dir, setDir] = useState(0); // last step direction, for the slide-in animation
  const touch = useRef(null);
  const ses = data.sessions.find((s) => s.date === date);
  const locked = !!ses?.finishedAt;

  const go = (n) => { setDir(n); setDate((d) => (n ? addDays(d, n) : today())); };
  const onTouchStart = (e) => {
    touch.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  };
  const onTouchEnd = (e) => {
    const t0 = touch.current;
    touch.current = null;
    if (!t0) return;
    const step = swipeStep(e.changedTouches[0].clientX - t0.x, e.changedTouches[0].clientY - t0.y);
    if (step) go(step);
  };
  const exName = (id) => data.exercises.find((e) => e.id === id)?.name ?? '(deleted exercise)';

  const edit = (fn) => update('sessions', ses.id, fn);

  const start = (t) => save('sessions', {
    date,
    name: t?.name ?? 'Custom',
    items: (t?.items ?? []).map((it) => ({
      exerciseId: it.exerciseId,
      sets: Array.from({ length: it.sets }, () => ({ reps: it.reps, weight: it.weight, done: false })),
    })),
  });

  const total = ses ? ses.items.reduce((n, it) => n + it.sets.length, 0) : 0;
  const done = ses ? doneCount(ses) : 0;

  const dayNav = (
    <div className="flex items-center justify-between md:mt-2 md:justify-start md:gap-2">
      <Button variant="ghost" size="icon" className="md:-ml-3" aria-label="Previous day" onClick={() => go(-1)}><CaretLeftIcon /></Button>
      <span className="label md:hidden">{date === today() ? 'Today · ' : ''}{fmtDate(date)}</span>
      <Button variant="ghost" size="icon" aria-label="Next day" onClick={() => go(1)}><CaretRightIcon /></Button>
    </div>
  );
  const headLabel = <span className="hidden md:block">{date === today() ? 'Today · ' : ''}{fmtDate(date)}</span>;
  const back = date !== today() && <Button variant="link" size="sm" className="self-start px-0" onClick={() => go(0)}>Back to today →</Button>;
  const actions = ses && !locked && (
    <>
      <ExercisePicker exercises={data.exercises} onSelect={(id) => edit((n) => n.items.push({
        exerciseId: id, sets: Array.from({ length: 3 }, () => ({ reps: 10, weight: 0, done: false })),
      }))}>
        <Button variant="outline" size="lg" className="md:order-2"><PlusIcon />Add exercise</Button>
      </ExercisePicker>
      <Confirm
        title="Finish workout?"
        description={`${done}/${total} sets done. Values will be locked; you can reopen it later.`}
        action="Finish"
        variant="default"
        onConfirm={() => edit((n) => { n.finishedAt = new Date().toISOString(); })}
      >
        <Button size="lg" className="md:order-1"><CheckCircleIcon />Finish workout</Button>
      </Confirm>
    </>
  );

  return (
    // flex-1 so the whole screen below the header is swipeable, not just the content.
    <div className="flex flex-1 touch-pan-y flex-col gap-6" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <div className="md:hidden">{dayNav}</div>

      <div
        key={date}
        className={cn(
          'flex flex-col gap-8 duration-200 animate-in fade-in motion-reduce:animate-none',
          dir > 0 && 'slide-in-from-right-8',
          dir < 0 && 'slide-in-from-left-8',
        )}
      >
        {!ses && (
          <>
            <PageHead label={headLabel} aside={<div className="hidden md:block">{dayNav}{back}</div>} title={date === today() ? 'Today' : fmtDate(date)} lede="Pick a schedule." />
            <div className="md:hidden">{back}</div>
            {data.templates.length === 0 && <p className="lede">No schedules yet. Create one in Schedules.</p>}
            <div className="border-t-2 border-foreground">
              {data.templates.map((t, i) => (
                <button key={t.id} onClick={() => start(t)} className="grid w-full grid-cols-[2rem_minmax(0,1fr)_auto] items-baseline gap-x-4 border-b py-4 text-left hover:bg-muted md:grid-cols-12 md:gap-x-6">
                  <span className="label md:col-span-3">{String(i + 1).padStart(2, '0')}</span>
                  <span className="min-w-0 md:col-span-7">
                    <span className="block text-2xl font-medium tracking-tight">{t.name}</span>
                    <span className="block truncate text-sm text-muted-foreground">{t.items.map((it) => exName(it.exerciseId)).join(' · ')}</span>
                  </span>
                  <span className="label md:col-span-2 md:text-right">{t.items.length} ex <span className="text-accent-ink">→</span></span>
                </button>
              ))}
            </div>
            <Button size="lg" className="self-start" onClick={() => start(null)}><LightningIcon />Custom workout</Button>
          </>
        )}

        {ses && (
          <>
            <div className="grid gap-x-6 gap-y-4 border-t-2 border-foreground pt-3 md:grid-cols-12">
              <div className="hidden md:col-span-3 md:block">
                <p className="label">{fmtDate(date)}</p>
                {dayNav}
                {back}
              </div>
              <div className="min-w-0 md:col-span-9 lg:col-span-5">
                <div className="flex items-start gap-2">
                  <h2 className="min-w-0 flex-1 text-4xl leading-none font-bold tracking-tight break-words md:text-5xl">{ses.name}</h2>
                  {locked && (
                    <Button variant="ghost" size="sm" onClick={() => edit((n) => { delete n.finishedAt; })}><LockOpenIcon />Reopen</Button>
                  )}
                  <Confirm title="Delete this workout?" description="All logged sets for this day will be removed." onConfirm={() => remove('sessions', ses.id)}>
                    <Button variant="ghost" size="icon-sm" aria-label="Delete workout"><TrashIcon /></Button>
                  </Confirm>
                </div>
                {locked && <p className="lede mt-2">Finished {fmtTime(ses.finishedAt)}.</p>}
                <div className="md:hidden">{back}</div>
                {actions && <div className="mt-5 hidden gap-3 md:flex">{actions}</div>}
              </div>
              <div className="md:col-span-9 md:col-start-4 lg:col-span-4 lg:col-start-auto">
                <div className="flex gap-10 font-mono tabular-nums">
                  <p><b className="block text-[42px] leading-none font-medium text-accent-ink">{done}/{total}</b><span className="label">sets done</span></p>
                  <p><b className="block text-[42px] leading-none font-medium">{volume(ses).toLocaleString()}</b><span className="label">kg lifted</span></p>
                </div>
                <div className="mt-4 h-1 w-full bg-border">
                  <div className="h-full bg-primary transition-all" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
                </div>
              </div>
            </div>

            <div className="grid items-start gap-x-6 gap-y-10 lg:grid-cols-2">
              {ses.items.map((it, i) => (
                <Card key={i} size="sm">
                  <CardHeader>
                    <CardTitle><span className="label mr-3">{String(i + 1).padStart(2, '0')}</span>{exName(it.exerciseId)}</CardTitle>
                    <CardAction className="flex items-center gap-1">
                      <span className="label mr-1">{it.sets.filter((s) => s.done).length}/{it.sets.length}</span>
                      <LastLifts sessions={data.sessions} exerciseId={it.exerciseId} name={exName(it.exerciseId)} before={date} />
                      {!locked && (
                        <Confirm title={`Remove ${exName(it.exerciseId)}?`} action="Remove" onConfirm={() => edit((n) => n.items.splice(i, 1))}>
                          <Button variant="ghost" size="icon-xs" aria-label="Remove exercise"><XIcon /></Button>
                        </Confirm>
                      )}
                    </CardAction>
                  </CardHeader>
                  <CardContent>
                    <div className={cn(setRow, 'label border-b pb-1')}>
                      <span>Set</span><span className="text-center">Reps</span><span className="text-center">Kg</span><span /><span />
                    </div>
                    {it.sets.map((s, j) => (
                      <div key={j} data-done={s.done} className={cn(setRow, 'border-b py-1.5 data-[done=true]:text-muted-foreground')}>
                        <span className="font-mono text-sm tabular-nums">{j + 1}</span>
                        <Input type="number" inputMode="numeric" min="0" aria-label="Reps" className={cn('text-center font-mono tabular-nums', locked && lockedInput)}
                          readOnly={locked} value={s.reps} onChange={(e) => edit((n) => { n.items[i].sets[j].reps = num(e.target.value); })} />
                        <Input type="number" inputMode="decimal" min="0" step="0.5" aria-label="Weight in kg" className={cn('text-center font-mono tabular-nums', locked && lockedInput)}
                          readOnly={locked} value={s.weight} onChange={(e) => edit((n) => { n.items[i].sets[j].weight = num(e.target.value); })} />
                        <Checkbox className="size-6 justify-self-center disabled:cursor-default disabled:opacity-100" aria-label={`Set ${j + 1} done`}
                          disabled={locked} checked={s.done} onCheckedChange={(v) => edit((n) => { n.items[i].sets[j].done = v === true; })} />
                        {!locked && <Button variant="ghost" size="icon-xs" aria-label="Remove set" onClick={() => edit((n) => n.items[i].sets.splice(j, 1))}><XIcon /></Button>}
                      </div>
                    ))}
                    {!locked && (
                      <Button variant="ghost" size="sm" className="mt-1 self-start px-0" onClick={() => edit((n) => {
                        const last = n.items[i].sets.at(-1) ?? { reps: 10, weight: 0 };
                        n.items[i].sets.push({ reps: last.reps, weight: last.weight, done: false });
                      })}><PlusIcon />Set</Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            {actions && <div className="flex flex-col gap-2 md:hidden">{actions}</div>}
          </>
        )}
      </div>
    </div>
  );
}
