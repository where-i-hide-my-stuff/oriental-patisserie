import { useState } from 'react';
import { brand } from '../brand';
import { Category, categories, Item, picture } from '../item';
import { useLanguage } from '../language';
import { money } from '../money';
import { Link } from '../router';
import { useMenu } from '../useMenu';
import { whatsappLink } from '../whatsapp';

const isGroup = (value: string | null): value is Category => categories.some((category) => category === value);

export function Menu({ query }: { query: URLSearchParams }) {
  const { language, t } = useLanguage();
  const { items, failed, retry } = useMenu();
  const asked = query.get('group');
  const [picked, setPicked] = useState<Category | 'ALL'>(isGroup(asked) ? asked : 'ALL');

  const used = categories.filter((category) => items?.some((item) => item.category === category));
  // A link can ask for a group that has nothing in it
  const chosen = picked !== 'ALL' && used.includes(picked) ? picked : 'ALL';
  const groups = used.filter((category) => chosen === 'ALL' || category === chosen);

  return (
    <div className="wrap page">
      <h1>{t.menu.heading}</h1>
      {failed ? (
        <div role="alert" className="notice">
          <p>
            {t.menu.failed} <span dir="auto">{failed}</span>
          </p>
          <button className="button" onClick={retry}>
            {t.menu.retry}
          </button>
        </div>
      ) : !items ? (
        <p role="status">{t.menu.loading}</p>
      ) : !items.length ? (
        <div className="notice">
          <p>{t.menu.empty}</p>
          <a className="button" href={whatsappLink(t.message.fresh)} target="_blank" rel="noreferrer">
            {t.menu.ask}
          </a>
        </div>
      ) : (
        <>
          {!brand.menuConfirmed && <p className="todo-note">{t.menu.sample}</p>}
          {used.length > 1 && (
            <fieldset className="choices tabs">
              <legend className="hidden">{t.menu.filter}</legend>
              {(['ALL', ...used] as const).map((group) => (
                <label key={group}>
                  <input type="radio" name="group" checked={chosen === group} onChange={() => setPicked(group)} />
                  <span>{group === 'ALL' ? t.menu.all : t.menu.groups[group]}</span>
                </label>
              ))}
            </fieldset>
          )}
          {groups.map((group) => (
            <section key={group} aria-labelledby={group}>
              <h2 id={group}>{t.menu.groups[group]}</h2>
              <ul className="menu">
                {items
                  .filter((item) => item.category === group)
                  .map((item) => (
                    <MenuItem key={item.id} item={item} language={language} />
                  ))}
              </ul>
            </section>
          ))}
        </>
      )}
    </div>
  );
}

function MenuItem({ item, language }: { item: Item; language: 'en' | 'ar' }) {
  const { t } = useLanguage();
  const name = (language === 'ar' && item.nameAr) || item.name;
  const description = (language === 'ar' && item.descriptionAr) || item.description;
  return (
    <li>
      {item.imageVersion && <img src={picture(item)} alt="" width="400" height="400" loading="lazy" />}
      <div className="item-text">
        <h3 dir="auto">{name}</h3>
        {description && <p dir="auto">{description}</p>}
        <p className="price">
          <bdi>{item.priceCents ? money(item.priceCents) : t.menu.askPrice}</bdi>
        </p>
      </div>
      {item.category === 'CAKE' ? (
        <Link to={`/order?cake=${encodeURIComponent(name)}`} className="button outline">
          {t.menu.orderCake}
          <span className="hidden">: {name}</span>
        </Link>
      ) : (
        <a className="button outline" href={whatsappLink(t.message.item(name))} target="_blank" rel="noreferrer">
          {t.menu.order}
          <span className="hidden">: {name}</span>
        </a>
      )}
    </li>
  );
}
