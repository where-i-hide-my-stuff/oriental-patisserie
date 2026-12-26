import { useEffect, useState } from 'react';
import { api } from './api';
import { Item } from './item';

async function wholeMenu() {
  const all: Item[] = [];
  for (let page = 1, more = true; more; page++) {
    const data = await api<{ items: Item[]; hasMore: boolean }>(`items?page=${page}&limit=100`);
    all.push(...data.items);
    more = data.hasMore;
  }
  return all;
}

// The menu as visitors see it. items is null until it has loaded
export function useMenu() {
  const [items, setItems] = useState<Item[] | null>(null);
  const [failed, setFailed] = useState('');
  const [round, setRound] = useState(0);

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
  return { items, failed, retry };
}
