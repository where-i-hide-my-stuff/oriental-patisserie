import { Arrow } from '../art';
import { useLanguage } from '../language';
import { Logo } from '../Logo';
import cake from '../photos/chocolate-cake.webp';
import cortina from '../photos/cortina.webp';
import croissants from '../photos/croissants.webp';
import kitchen from '../photos/kitchen.webp';
import { Link } from '../router';

// null: no photo yet, so the logo is shown
const groups = [
  ['CAKE', cortina],
  ['CROISSANT', croissants],
  ['PETIT_FOUR', null],
] as const;

export function Home() {
  const { t } = useLanguage();
  return (
    <>
      <section className="wrap hero">
        <div className="hero-text">
          <h1>{t.home.heading}</h1>
          <p>{t.home.intro}</p>
          <div className="actions">
            <Link to="/order" className="button">
              {t.nav.order}
            </Link>
            <Link to="/menu" className="button outline">
              {t.home.menu}
            </Link>
          </div>
        </div>
        <img
          className="hero-picture"
          src={cake}
          alt={t.home.cakePhoto}
          width="1200"
          height="1496"
          fetchPriority="high"
        />
      </section>

      <section className="wrap make" aria-labelledby="make">
        <h2 id="make">{t.home.makeHeading}</h2>
        <ul className="kinds">
          {groups.map(([group, photo]) => (
            <li key={group}>
              <Link to={`/menu?group=${group}`} className="kind">
                <span className="kind-picture" aria-hidden="true">
                  {photo ? <img src={photo} alt="" width="900" height="900" loading="lazy" /> : <Logo />}
                </span>
                <span className="kind-name">
                  {t.menu.groups[group]}
                  <Arrow />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="kitchen" aria-labelledby="kitchen">
        <div className="wrap">
          <img src={kitchen} alt={t.home.kitchenPhoto} width="1300" height="1300" loading="lazy" />
          <div>
            <h2 id="kitchen">{t.home.kitchenHeading}</h2>
            <p>{t.home.kitchenText}</p>
          </div>
        </div>
      </section>

      <section className="how" aria-labelledby="how">
        <div className="wrap">
          <h2 id="how">{t.home.howHeading}</h2>
          <ol>
            {t.home.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <Link to="/order" className="button">
            {t.nav.order}
          </Link>
        </div>
      </section>
    </>
  );
}
