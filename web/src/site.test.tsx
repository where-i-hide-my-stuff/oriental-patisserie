// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { topperLines } from './art';
import { LanguageProvider } from './language';
import { Site } from './Site';
import { cakeMessage, whatsappLink, when } from './whatsapp';

const json = (body: object, status = 200) => new Response(JSON.stringify(body), { status });
const menuItem = (id: number, name: string, category: string, more = {}) => ({
  id,
  name,
  nameAr: null,
  description: null,
  descriptionAr: null,
  category,
  priceCents: 250,
  version: 0,
  imageVersion: null,
  ...more,
});

function open(address: string) {
  history.replaceState(null, '', address);
  render(
    <LanguageProvider>
      <Site />
    </LanguageProvider>,
  );
}

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('scrollTo', () => {});
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test('the message holds only what was filled in, in the right language', () => {
  expect(cakeMessage({ name: ' Sara ', flavor: '  ', receive: 'pickup' }, 'en')).toBe(
    'Hello! I would like to order a cake.\nOn the cake: Sara\nPickup or delivery: Pickup',
  );
  expect(cakeMessage({ occasion: 'wedding' }, 'ar')).toMatch(/المناسبة: زفاف$/);
});

test('days are written out, and a half-typed day is left out', () => {
  expect(when('2030-01-05', '17:00', 'en')).toMatch(/^Saturday, January 5.*5:00.PM$/);
  expect(when('2030-01-05', '17:00', 'ar')).toMatch(/السبت.*5/);
  expect(when('20', '', 'en')).toBe('');
});

test('names and line breaks survive the WhatsApp link', () => {
  const link = new URL(whatsappLink('A & B\nسارة #1'));
  expect(link.host).toBe('wa.me');
  expect(link.searchParams.get('text')).toBe('A & B\nسارة #1');
});

test('long names go on two lines', () => {
  expect(topperLines('Sara')).toEqual(['Sara']);
  expect(topperLines('Happy birthday Ali')).toEqual(['Happy', 'birthday Ali']);
  expect(topperLines('Konstantinopel')).toEqual(['Konstantinopel']);
});

test('the name typed on the first page is on the cake and in the order', async () => {
  open('/');
  fireEvent.change(screen.getByLabelText('Whose cake is it?'), { target: { value: 'Haidar' } });
  expect(screen.getByRole('img', { name: /Haidar/ })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Order this cake' }));

  expect(await screen.findByRole('heading', { level: 1, name: 'Order a cake' })).toBeTruthy();
  expect(screen.getByLabelText<HTMLInputElement>('Name or message on the cake').value).toBe('Haidar');
  expect(document.title).toMatch(/^Order a cake/);
  for (const [label, value] of [
    ['For how many people?', '12'],
    ['Day', '2030-01-05'],
    ['Time', '17:00'],
    ['Your name', 'Ali'],
  ])
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  fireEvent.click(screen.getByLabelText('Pistachio'));
  const opened = vi.fn();
  vi.stubGlobal('open', opened);
  fireEvent.click(screen.getByRole('button', { name: 'Continue on WhatsApp' }));
  const text = new URL(opened.mock.calls[0][0]).searchParams.get('text');
  expect(text).toMatch(/On the cake: Haidar\nColor: Pistachio\nPeople: 12\nNeeded: Saturday/);
  expect(text).toMatch(/My name: Ali$/);
});

test('the menu is grouped, can be filtered, and speaks Arabic', async () => {
  vi.stubGlobal('fetch', async () =>
    json({
      items: [
        menuItem(1, 'Butter croissant', 'CROISSANT', { nameAr: 'كرواسون بالزبدة' }),
        menuItem(2, 'Custom cake', 'CAKE', { priceCents: 0 }),
      ],
      hasMore: false,
    }),
  );
  open('/menu');
  expect(await screen.findByText('$2.50')).toBeTruthy();
  expect(screen.getByText('Price on request')).toBeTruthy();
  expect(screen.getByRole('link', { name: /Order this cake: Custom cake/ }).getAttribute('href')).toBe(
    '/order?cake=Custom%20cake',
  );
  fireEvent.click(screen.getByRole('radio', { name: 'Croissants' }));
  expect(screen.queryByText('Custom cake')).toBeNull();

  fireEvent.click(screen.getByRole('button', { name: 'العربية' }));
  expect(screen.getByRole('heading', { name: 'كرواسون بالزبدة' })).toBeTruthy();
  expect(document.documentElement.dir).toBe('rtl');
  expect(screen.getByText('$2.50')).toBeTruthy();
});

test('a menu that fails to load can be tried again, and an empty one says what to do', async () => {
  let works = false;
  vi.stubGlobal('fetch', async () => (works ? json({ items: [], hasMore: false }) : json({ message: 'Down' }, 500)));
  open('/menu');
  expect((await screen.findByRole('alert')).textContent).toMatch(/Down/);
  works = true;
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByRole('link', { name: 'Ask on WhatsApp' })).toBeTruthy();
});

test('the contact form says Sent only after the server has the message', async () => {
  let works = false;
  const bodies: string[] = [];
  vi.stubGlobal('fetch', async (_: string, init: RequestInit) => {
    bodies.push(String(init.body));
    return works ? json({ ok: true }) : json({ message: 'Too many requests' }, 429);
  });
  open('/about');
  for (const [label, value] of [
    ['Your name', 'Ali'],
    ['Your email', 'ali@example.com'],
    ['Your message', 'Do you deliver?'],
  ])
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
  expect((await screen.findByRole('alert')).textContent).toMatch(/Too many/);
  expect(screen.queryByRole('button', { name: 'Sent' })).toBeNull();
  works = true;
  fireEvent.click(await screen.findByRole('button', { name: 'Send' }));
  expect(await screen.findByRole('button', { name: 'Sent' })).toBeTruthy();
  expect(JSON.parse(bodies[1])).toEqual({
    name: 'Ali',
    email: 'ali@example.com',
    message: 'Do you deliver?',
    website: '',
  });
});

test('unconfirmed facts are marked, and a wrong address has a way home', () => {
  open('/about');
  expect(screen.getByText('To confirm: Phone')).toBeTruthy();
  cleanup();
  open('/constructor');
  expect(screen.getByRole('link', { name: 'Go to the home page' })).toBeTruthy();
});
