import { ReactNode, useEffect, useRef } from 'react';
import { brand, isDraft } from './brand';
import { useLanguage } from './language';
import { About } from './pages/About';
import { Home } from './pages/Home';
import { Menu } from './pages/Menu';
import { Order } from './pages/Order';
import { Link, useAddress } from './router';
import { Texts } from './texts';
import './site.css';

const pages: Record<string, { title: keyof Texts['titles']; show: (query: URLSearchParams) => ReactNode }> = {
  '/': { title: 'home', show: () => <Home /> },
  '/menu': { title: 'menu', show: () => <Menu /> },
  // The key starts a fresh form when another cake is chosen
  '/order': { title: 'order', show: (query) => <Order key={String(query)} query={query} /> },
  '/about': { title: 'about', show: () => <About /> },
};

// The part of the website that visitors see
export function Site() {
  const { language, setLanguage, t } = useLanguage();
  const { pathname, searchParams } = useAddress();
  const path = pathname.replace(/(.)\/$/, '$1');
  const page = Object.hasOwn(pages, path) ? pages[path] : undefined;
  const main = useRef<HTMLElement>(null);
  const shown = useRef(path);

  useEffect(() => {
    document.title = `${t.titles[page?.title ?? 'missing']} | ${brand.name}`;
  }, [page, t]);

  // Tell screen readers about the new page, but do not take the focus on the first visit
  useEffect(() => {
    if (shown.current !== path) main.current?.focus({ preventScroll: true });
    shown.current = path;
  }, [path]);

  const links = [
    ['/menu', t.nav.menu],
    ['/order', t.nav.order],
    ['/about', t.nav.about],
  ];

  return (
    <div className="site">
      <a className="skip" href="#content">
        {t.skip}
      </a>
      {isDraft && <p className="draft">{t.draft}</p>}
      <header className="top">
        <Link to="/" className="wordmark" current={path === '/'}>
          {brand.name}
        </Link>
        <nav aria-label={t.nav.label}>
          {links.map(([to, name]) => (
            <Link key={to} to={to} current={path === to}>
              {name}
            </Link>
          ))}
        </nav>
        <button
          className="language"
          lang={language === 'en' ? 'ar' : 'en'}
          onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
        >
          {t.otherLanguage}
        </button>
      </header>
      <main id="content" ref={main} tabIndex={-1}>
        {page ? (
          page.show(searchParams)
        ) : (
          <div className="wrap page">
            <h1>{t.missing.heading}</h1>
            <p>{t.missing.text}</p>
            <Link to="/" className="button">
              {t.missing.home}
            </Link>
          </div>
        )}
      </main>
      <footer className="bottom">
        <div className="wrap">
          <p className="wordmark">{brand.name}</p>
          <p>{t.about.city}</p>
          <a href={brand.instagram} target="_blank" rel="noreferrer">
            Instagram
          </a>
          <a href="/staff">{t.footer.staff}</a>
        </div>
      </footer>
    </div>
  );
}

// A fact about the shop, or a marked placeholder while it is not confirmed
export function Fact({ value, what }: { value: string | null | undefined; what: string }) {
  const { t } = useLanguage();
  return value ? <>{value}</> : <mark className="todo">{t.toConfirm(what)}</mark>;
}
