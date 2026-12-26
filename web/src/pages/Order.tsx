import { FormEvent, useState } from 'react';
import { Cake, CakeColor } from '../art';
import { brand } from '../brand';
import { useLanguage } from '../language';
import { CakeOrder, cakeMessage, whatsappLink } from '../whatsapp';

const colors: CakeColor[] = ['raspberry', 'butter', 'pistachio', 'sky', 'cocoa'];
const occasions = ['birthday', 'wedding', 'anniversary', 'other'] as const;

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
    occasion: 'birthday',
    receive: 'pickup',
  });
  const set = (change: Partial<CakeOrder>) => setOrder({ ...order, ...change });
  const field = (key: 'name' | 'people' | 'flavor' | 'date' | 'time' | 'note' | 'customer') => ({
    id: key,
    value: order[key] ?? '',
    onChange: (e: { target: { value: string } }) => set({ [key]: e.target.value }),
  });
  const message = cakeMessage(order, language);

  function send(e: FormEvent) {
    e.preventDefault();
    window.open(whatsappLink(message), '_blank', 'noopener');
  }

  return (
    <div className="wrap page order">
      <div className="order-intro">
        <h1>{t.order.heading}</h1>
        <p>{t.order.intro}</p>
      </div>

      <div className="order-cake">
        <Cake name={order.name ?? ''} color={order.color} label={`${t.order.name}: ${order.name || '-'}`} />
        <p>{t.order.drawing}</p>
      </div>

      <form onSubmit={send}>
        {order.cake && (
          <p className="picked">
            {t.order.cake}: <strong dir="auto">{order.cake}</strong>
          </p>
        )}
        <div className="field">
          <label htmlFor="name">{t.order.name}</label>
          <input {...field('name')} maxLength={40} autoComplete="off" aria-describedby="name-hint" />
          <small id="name-hint">{t.order.nameHint}</small>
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

        <fieldset className="choices">
          <legend>{t.order.occasion}</legend>
          {occasions.map((occasion) => (
            <label key={occasion}>
              <input
                type="radio"
                name="occasion"
                checked={order.occasion === occasion}
                onChange={() => set({ occasion })}
              />
              <span>{t.order.occasions[occasion]}</span>
            </label>
          ))}
        </fieldset>

        <div className="pair">
          <div className="field">
            <label htmlFor="people">{t.order.people}</label>
            <input {...field('people')} type="number" inputMode="numeric" min={1} max={1000} step={1} required />
          </div>
          <div className="field">
            <label htmlFor="flavor">{t.order.flavor}</label>
            <input {...field('flavor')} maxLength={60} aria-describedby="flavor-hint" />
            <small id="flavor-hint">{t.order.flavorHint}</small>
          </div>
        </div>

        <div className="pair">
          <div className="field">
            <label htmlFor="date">{t.order.date}</label>
            <input
              {...field('date')}
              type="date"
              min={dayFromNow(brand.daysAhead ?? 0)}
              required
              aria-describedby="date-hint"
            />
            <small id="date-hint">{brand.daysAhead ? t.order.daysAhead(brand.daysAhead) : t.order.dateHint}</small>
          </div>
          <div className="field">
            <label htmlFor="time">{t.order.time}</label>
            <input {...field('time')} type="time" required />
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
          <label htmlFor="customer">{t.order.customer}</label>
          <input {...field('customer')} maxLength={60} autoComplete="name" required />
        </div>
        <div className="field">
          <label htmlFor="note">{t.order.note}</label>
          <textarea {...field('note')} rows={3} maxLength={400} aria-describedby="note-hint" />
          <small id="note-hint">{t.order.noteHint}</small>
        </div>

        <figure className="chat">
          <figcaption>{t.order.preview}</figcaption>
          <p>{message}</p>
        </figure>
        <button className="button">{t.order.send}</button>
        {!brand.whatsapp && <p className="todo-note">{t.order.noNumber}</p>}
      </form>
    </div>
  );
}
