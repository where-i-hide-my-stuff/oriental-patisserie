import { FormEvent, useState } from 'react';
import { CakeBox, CakeColor } from '../art';
import { brand } from '../brand';
import { useLanguage } from '../language';
import { PageTop } from '../PageTop';
import { CakeOrder, cakeMessage, whatsappLink } from '../whatsapp';

const colors: CakeColor[] = ['raspberry', 'butter', 'pistachio', 'sky', 'cocoa'];

// The date in the visitor's own time zone, as a date field wants it
function dayFromNow(days: number) {
  const day = new Date();
  day.setDate(day.getDate() + days);
  return [day.getFullYear(), day.getMonth() + 1, day.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
}

export function Order({ query }: { query: URLSearchParams }) {
  const { language, t } = useLanguage();
  const [order, setOrder] = useState<CakeOrder>({
    cake: query.get('cake')?.slice(0, 100) || undefined,
    name: query.get('name')?.slice(0, 40) || '',
    color: 'raspberry',
    receive: 'pickup',
  });
  const set = (change: Partial<CakeOrder>) => setOrder({ ...order, ...change });
  const field = (key: 'name' | 'people' | 'flavor' | 'date' | 'note') => ({
    id: key,
    value: order[key] ?? '',
    onChange: (e: { target: { value: string } }) => set({ [key]: e.target.value }),
  });

  const optional = (label: string) => `${label} (${t.order.optional})`;

  function send(e: FormEvent) {
    e.preventDefault();
    window.open(whatsappLink(cakeMessage(order, language)), '_blank', 'noopener');
  }

  return (
    <>
      <PageTop heading={t.order.heading} text={t.order.intro} />
      <div className="wrap page order">
        <div className="order-cake">
          <CakeBox name={order.name ?? ''} color={order.color} label={`${t.order.name}: ${order.name || '-'}`} />
          <p>{t.order.drawing}</p>
        </div>

        <form onSubmit={send}>
          {order.cake && (
            <p className="picked">
              {t.order.cake}: <strong dir="auto">{order.cake}</strong>
            </p>
          )}
          <div className="field">
            <label htmlFor="name">{optional(t.order.name)}</label>
            <input {...field('name')} maxLength={40} autoComplete="off" />
          </div>

          <fieldset className="choices swatches">
            <legend>{t.order.color}</legend>
            {colors.map((color) => (
              <label key={color}>
                <input type="radio" name="color" checked={order.color === color} onChange={() => set({ color })} />
                <span>
                  <i className={`dot cake-${color}`} />
                  {t.order.colors[color]}
                </span>
              </label>
            ))}
          </fieldset>

          <div className="pair">
            <div className="field">
              <label htmlFor="people">{t.order.people}</label>
              <input {...field('people')} type="number" inputMode="numeric" min={1} max={1000} step={1} required />
            </div>
            <div className="field">
              <label htmlFor="date">{t.order.date}</label>
              <input
                {...field('date')}
                type="date"
                min={dayFromNow(brand.daysAhead ?? 0)}
                required
                aria-describedby={brand.daysAhead ? 'date-hint' : undefined}
              />
              {brand.daysAhead && <small id="date-hint">{t.order.daysAhead(brand.daysAhead)}</small>}
            </div>
          </div>

          <fieldset className="choices">
            <legend>{t.order.receive}</legend>
            {(['pickup', 'delivery'] as const).map((receive) => (
              <label key={receive}>
                <input
                  type="radio"
                  name="receive"
                  checked={order.receive === receive}
                  onChange={() => set({ receive })}
                />
                <span>{t.order[receive]}</span>
              </label>
            ))}
          </fieldset>

          <div className="field">
            <label htmlFor="flavor">{optional(t.order.flavor)}</label>
            <input {...field('flavor')} maxLength={60} />
          </div>
          <div className="field">
            <label htmlFor="note">{optional(t.order.note)}</label>
            <textarea {...field('note')} rows={3} maxLength={400} aria-describedby="note-hint" />
            <small id="note-hint">{t.order.noteHint}</small>
          </div>

          <div className="send">
            <button className="button">{t.order.send}</button>
            <p>{t.order.after}</p>
          </div>
          {!brand.whatsapp && <p className="todo-note">{t.order.noNumber}</p>}
        </form>
      </div>
    </>
  );
}
