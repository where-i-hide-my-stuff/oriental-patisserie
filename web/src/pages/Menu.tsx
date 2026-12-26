import { useEffect, useState } from 'react';
import { api } from '../api';
import { Cake, Croissant, PetitFour } from '../art';
import { Category, categories, Item } from '../item';
import { useLanguage } from '../language';
import { money } from '../money';
import { Link } from '../router';
import { whatsappLink } from '../whatsapp';

async function wholeMenu() {
  const all: Item[] = [];
  for (let page = 1, more = true; more; page++) {
    const data = await api<{ items: Item[]; hasMore: boolean }>(`items?page=${page}&limit=100`);
    all.push(...data.items);
    more = data.hasMore;
  }
  return all;
}

export function Menu() {
  const { language, t } = useLanguage();
  const [items, setItems] = useState<Item[] | null>(null);
  const [failed, setFailed] = useState('');
  const [round, setRound] = useState(0);
  const [chosen, setChosen] = useState<Category | 'ALL'>('ALL');

  useEffect(() => {
    let current = true;
    wholeMenu()
      .then((all) => current && setItems(all))
      .catch((e: Error) => current && setFailed(e.message));
    return () => {
      current = false;
    };
  }, [round]);

  function retry() {
    setFailed('');
    setRound(round + 1);
  }

  const used = categories.filter((category) => items?.some((item) => item.category === category));
  // The chosen group can be gone after a reload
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
          {used.length > 1 && (
            <fieldset className="choices tabs">
              <legend className="hidden">{t.menu.filter}</legend>
              {(['ALL', ...used] as const).map((group) => (
                <label key={group}>
                  <input type="radio" name="group" checked={chosen === group} onChange={() => setChosen(group)} />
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
      <div className="picture">
        {item.imageVersion ? (
          <img
            src={`/api/v1/items/${item.id}/image?v=${item.imageVersion}`}
            alt={name}
            width="600"
            height="450"
            loading="lazy"
          />
        ) : item.category === 'CROISSANT' ? (
          <Croissant />
        ) : item.category === 'PETIT_FOUR' ? (
          <PetitFour />
        ) : (
          <Cake name="" label="" />
        )}
      </div>
      <h3 dir="auto">{name}</h3>
      {description && <p dir="auto">{description}</p>}
      <p className="price" dir="auto">
        {item.priceCents ? money(item.priceCents) : t.menu.askPrice}
      </p>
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
