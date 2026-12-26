import { FormEvent, useState } from 'react';
import { Arrow, Cake, Croissant, PetitFour } from '../art';
import { useLanguage } from '../language';
import { go, Link } from '../router';
import { cakeMessage } from '../whatsapp';

export function Home() {
  const { language, t } = useLanguage();
  const [typed, setTyped] = useState('');
  const name = typed.trim() || t.home.sample;

  function start(e: FormEvent) {
    e.preventDefault();
    go(typed.trim() ? `/order?name=${encodeURIComponent(typed.trim())}` : '/order');
  }

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="hero-text">
            <h1>{t.home.heading}</h1>
            <p>{t.home.intro}</p>
            <form onSubmit={start}>
              <label htmlFor="whose">{t.home.nameLabel}</label>
              <div className="name-row">
                <input
                  id="whose"
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  placeholder={t.home.sample}
                  maxLength={24}
                  autoComplete="off"
                />
                <button className="button light">{t.home.start}</button>
              </div>
            </form>
            <Link to="/menu" className="arrow-link">
              {t.home.menu}
              <Arrow />
            </Link>
          </div>
          <Cake name={name} label={`${t.order.name}: ${name}`} />
        </div>
      </section>

      <section className="wrap make" aria-labelledby="make">
        <h2 id="make">{t.home.makeHeading}</h2>
        <div className="kinds">
          <article className="kind kind-cakes">
            <div>
              <h3>{t.home.cakes.name}</h3>
              <p>{t.home.cakes.text}</p>
              <Link to="/order" className="button outline">
                {t.nav.order}
              </Link>
            </div>
            <Swatches />
          </article>
          <article className="kind kind-croissants">
            <Croissant />
            <h3>{t.home.croissants.name}</h3>
            <p>{t.home.croissants.text}</p>
          </article>
          <article className="kind kind-petit">
            <PetitFour />
            <h3>{t.home.petitFour.name}</h3>
            <p>{t.home.petitFour.text}</p>
          </article>
        </div>
      </section>

      <section className="how" aria-labelledby="how">
        <div className="wrap">
          <div>
            <h2 id="how">{t.home.howHeading}</h2>
            <ol>
              {t.home.steps.map((step) => (
                <li key={step.name}>
                  <h3>{step.name}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
          <figure className="chat">
            <figcaption>{t.home.chatLabel}</figcaption>
            <p>{cakeMessage({ occasion: 'birthday', name, color: 'raspberry', people: '12' }, language)}</p>
          </figure>
        </div>
      </section>
    </>
  );
}

// Three small cakes in other colors, to show that the look can change
function Swatches() {
  const { t } = useLanguage();
  const [first, second, third] = t.home.trio;
  return (
    <div className="trio" aria-hidden="true">
      <Cake name={first} color="butter" label="" />
      <Cake name={second} color="sky" label="" />
      <Cake name={third} color="pistachio" label="" />
    </div>
  );
}
