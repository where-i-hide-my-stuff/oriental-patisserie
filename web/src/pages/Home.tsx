import { Arrow, CakeBox, OpenBox } from '../art';
import { Item, picture } from '../item';
import { useLanguage } from '../language';
import { Link } from '../router';
import { useMenu } from '../useMenu';

const groups = ['CAKE', 'CROISSANT', 'PETIT_FOUR'] as const;

export function Home() {
  const { language, t } = useLanguage();
  const { items, failed } = useMenu();
  const loading = !items && !failed;
  const photos = items?.filter((item) => item.imageVersion) ?? [];
  // The first cake with a photo is the big picture; the next one stands for the group
  const cakes = photos.filter((item) => item.category === 'CAKE');
  const photoOf = (group: Item['category']) =>
    group === 'CAKE' ? (cakes[1] ?? cakes[0]) : photos.find((item) => item.category === group);
  const nameOf = (item: Item) => (language === 'ar' && item.nameAr) || item.name;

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
        <div className="hero-picture">
          {loading ? null : cakes[0] ? (
            <img src={picture(cakes[0])} alt={nameOf(cakes[0])} width="900" height="900" />
          ) : (
            <CakeBox name={t.home.onCake} label={t.home.drawing} />
          )}
        </div>
      </section>

      <section className="wrap make" aria-labelledby="make">
        <h2 id="make">{t.home.makeHeading}</h2>
        <ul className="kinds">
          {groups.map((group) => {
            const photo = photoOf(group);
            return (
              <li key={group}>
                <Link to={`/menu?group=${group}`} className="kind">
                  <span className="kind-picture">
                    {loading ? null : photo ? (
                      <img src={picture(photo)} alt="" width="600" height="600" />
                    ) : (
                      <OpenBox group={group} />
                    )}
                  </span>
                  <span className="kind-name">
                    {t.menu.groups[group]}
                    <Arrow />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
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
