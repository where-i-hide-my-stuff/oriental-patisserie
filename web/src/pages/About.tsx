import { FormEvent, useState } from 'react';
import { api } from '../api';
import { Arrow } from '../art';
import { brand } from '../brand';
import { useLanguage } from '../language';
import { Fact } from '../Site';
import { useBusy } from '../useBusy';
import { whatsappLink } from '../whatsapp';

export function About() {
  const { language, t } = useLanguage();
  const [busy, once] = useBusy();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    once(async () => {
      setError('');
      try {
        await api('contact', 'POST', body);
        form.reset();
        setSent(true);
      } catch (failure) {
        setError((failure as Error).message);
      }
    });
  }

  return (
    <div className="wrap page about">
      <div className="about-intro">
        <h1>{t.about.heading}</h1>
        <p>{t.about.intro}</p>
        <a className="arrow-link" href={brand.instagram} target="_blank" rel="noreferrer">
          {t.about.instagram}
          <Arrow />
        </a>
      </div>

      <section aria-labelledby="visit" className="visit">
        <h2 id="visit">{t.about.visit}</h2>
        <dl>
          <dt>{t.about.address}</dt>
          <dd>
            <Fact value={brand.address?.[language]} what={t.about.address} />
            <br />
            {t.about.city}
          </dd>
          <dt>{t.about.hours}</dt>
          <dd>
            <Fact value={brand.hours?.[language]} what={t.about.hours} />
          </dd>
          <dt>{t.about.phone}</dt>
          <dd>
            {brand.phone ? (
              <a dir="ltr" href={`tel:${brand.phone.replace(/[^+\d]/g, '')}`}>
                {brand.phone}
              </a>
            ) : (
              <Fact value={null} what={t.about.phone} />
            )}
          </dd>
          <dt>{t.about.delivery}</dt>
          <dd>
            <Fact value={brand.delivery?.[language]} what={t.about.delivery} />
          </dd>
        </dl>
        <a className="button light" href={whatsappLink(t.message.question)} target="_blank" rel="noreferrer">
          {t.about.whatsapp}
        </a>
      </section>

      <section aria-labelledby="write" className="write">
        <h2 id="write">{t.about.write}</h2>
        <p>{t.about.writeIntro}</p>
        <form onSubmit={send} onChange={() => setSent(false)}>
          <div className="field">
            <label htmlFor="contact-name">{t.about.name}</label>
            <input id="contact-name" name="name" maxLength={100} autoComplete="name" required />
          </div>
          <div className="field">
            <label htmlFor="contact-email">{t.about.email}</label>
            <input id="contact-email" name="email" type="email" autoComplete="email" dir="ltr" required />
          </div>
          <div className="field">
            <label htmlFor="contact-message">{t.about.message}</label>
            <textarea id="contact-message" name="message" rows={4} minLength={5} maxLength={2000} required />
          </div>
          {/* People never see this field. Spam robots fill it in */}
          <input name="website" className="trap" tabIndex={-1} aria-hidden="true" autoComplete="off" />
          <button className={sent ? 'button sent' : 'button'} disabled={busy}>
            {busy ? t.about.sending : sent ? t.about.sent : t.about.send}
          </button>
          <p role="status">{sent && t.about.thanks}</p>
          {error && (
            <p role="alert" dir="auto">
              {error}
            </p>
          )}
        </form>
      </section>
    </div>
  );
}
