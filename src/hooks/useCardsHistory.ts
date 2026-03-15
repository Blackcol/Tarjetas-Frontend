import { useState, useEffect } from 'react';
import type { CardResponse } from '../types';

export const useCardsHistory = () => {
  const [cards, setCards] = useState<CardResponse[]>(() => {
    const savedCards = localStorage.getItem('cards_history');
    return savedCards ? JSON.parse(savedCards) : [];
  });

  useEffect(() => {
    // Sync to local storage when cards change (if needed)
    // LocalStorage is already being updated in the functions below
  }, [cards]);

  const addCardToHistory = (card: CardResponse) => {
    const filtered = cards.filter(c => c.identificador !== card.identificador);
    const updated = [card, ...filtered];
    setCards(updated);
    localStorage.setItem('cards_history', JSON.stringify(updated));
  };

  const removeCardFromHistory = (identificador: string) => {
    const updated = cards.filter(c => c.identificador !== identificador);
    setCards(updated);
    localStorage.setItem('cards_history', JSON.stringify(updated));
  };

  return { cards, addCardToHistory, removeCardFromHistory };
};
