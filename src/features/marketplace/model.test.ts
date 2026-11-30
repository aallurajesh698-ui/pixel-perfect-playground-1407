import { describe, expect, it } from 'vitest';
import { acceptOffer, listingError, offerError, sampleDraft, seedData } from './model';
import { parseSpeech, sampleSpeech, simulatedDraft } from './voice';

describe('RythuDirect demo rules', () => {
  it('simulates the exact requested crop details without a microphone', () => {
    expect(simulatedDraft(sampleDraft())).toMatchObject({ crop: 'Sona Masoori Paddy', quantity: 100, weight: 75, price: 1650, location: 'Kakinada, Andhra Pradesh', quality: 'Premium', availability: 'Ready' });
  });
  it.each(['en', 'te', 'hi'] as const)('extracts the sample %s speech', language => {
    expect(parseSpeech(sampleSpeech[language], { ...sampleDraft(), quantity: 1, price: 1, crop: '', location: '' })).toMatchObject({ quantity: 100, price: 1650, crop: 'Sona Masoori Paddy', location: 'Kakinada, Andhra Pradesh' });
  });
  it('publishing requires positive crop quantities, weights and prices', () => {
    expect(listingError({ ...sampleDraft(), price: 0 })).not.toBeNull();
    expect(listingError({ ...sampleDraft(), quantity: 0 })).not.toBeNull();
    expect(listingError({ ...sampleDraft(), weight: 0 })).not.toBeNull();
    expect(listingError(sampleDraft())).toBeNull();
  });
  it('operators must record consent and farmer contact', () => {
    expect(listingError(sampleDraft(), true)).not.toBeNull();
    expect(listingError({ ...sampleDraft(), consent: true, contact: '' }, true)).not.toBeNull();
    expect(listingError({ ...sampleDraft(), consent: true }, true)).toBeNull();
  });
  it('offers cannot exceed the listing quantity', () => {
    expect(offerError(sampleDraft(), 101, 1650, 'Demo Rice Mill')).not.toBeNull();
    expect(offerError(sampleDraft(), 100, 1650, 'Demo Rice Mill')).toBeNull();
  });
  it('acceptance creates a confirmed order with agreed total and reserves quantity', () => {
    const data = acceptOffer(seedData(), 'OF-1001', 'OR-TEST');
    expect(data.orders[0]).toMatchObject({ id: 'OR-TEST', crop: 'Sona Masoori Paddy', buyer: 'Sri Lakshmi Rice Mill', quantity: 50, price: 1600, total: 80000, status: 'Confirmed' });
    expect(data.offers.find(o => o.id === 'OF-1001')?.status).toBe('Accepted');
    expect(data.listings.find(l => l.id === 'RD-1004')?.quantity).toBe(70);
  });
  it('accepting an offer twice cannot create duplicate orders', () => {
    const data = acceptOffer(seedData(), 'OF-1001', 'OR-TEST');
    expect(() => acceptOffer(data, 'OF-1001', 'OR-DUPLICATE')).toThrow();
  });
});
