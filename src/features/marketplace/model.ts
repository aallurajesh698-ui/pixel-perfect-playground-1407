export type Role = 'farmer' | 'buyer' | 'operator';
export type Language = 'en' | 'te' | 'hi';
export interface Listing {
  id: string; crop: string; quantity: number; weight: number; price: number;
  location: string; quality: string; availability: string; farmer: string;
  contact: string; category: string; owner: boolean; consent: boolean;
}
export interface Offer {
  id: string; listingId: string; buyer: string; quantity: number; price: number;
  status: 'Pending' | 'Accepted' | 'Rejected';
}
export interface Order {
  id: string; listingId: string; crop: string; buyer: string; quantity: number;
  price: number; total: number; location: string; status: 'Confirmed';
}
export interface DemoData { listings: Listing[]; offers: Offer[]; orders: Order[] }
export const money = (value: number) => `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
export function sampleDraft(): Listing {
  return { id: '', crop: 'Sona Masoori Paddy', quantity: 100, weight: 75, price: 1650,
    location: 'Kakinada, Andhra Pradesh', quality: 'Premium', availability: 'Ready',
    farmer: 'Rajesh Kumar', contact: '9876543210', category: 'Paddy', owner: true, consent: false };
}
export function emptyDraft(): Listing {
  return { ...sampleDraft(), crop: '', quantity: 0, price: 0, location: '', consent: false };
}
export function seedData(): DemoData {
  return {
    listings: [
      { ...sampleDraft(), id: 'RD-1001', owner: false, farmer: 'Venkat Rao', consent: true },
      { ...sampleDraft(), id: 'RD-1002', crop: 'Teja Red Chilli', quantity: 60, weight: 40, price: 7200, location: 'Guntur, Andhra Pradesh', category: 'Chilli', farmer: 'Lakshmi Devi', owner: false, consent: true },
      { ...sampleDraft(), id: 'RD-1003', crop: 'Salem Turmeric', quantity: 80, weight: 50, price: 5800, location: 'Warangal, Telangana', category: 'Turmeric', quality: 'Standard', farmer: 'Ramesh Naik', owner: false, consent: true },
      { ...sampleDraft(), id: 'RD-1004', quantity: 120, owner: true, consent: true },
    ],
    offers: [{ id: 'OF-1001', listingId: 'RD-1004', buyer: 'Sri Lakshmi Rice Mill', quantity: 50, price: 1600, status: 'Pending' }],
    orders: [{ id: 'OR-1001', listingId: 'RD-1004', crop: 'Sona Masoori Paddy', buyer: 'Annapurna Rice Mill', quantity: 20, price: 1620, total: 32400, location: 'Kakinada, Andhra Pradesh', status: 'Confirmed' }],
  };
}
export function listingError(listing: Listing, assisted = false): string | null {
  if (!listing.crop.trim() || !listing.location.trim() || !listing.farmer.trim()) return 'Please enter the crop, location and farmer name.';
  if (![listing.quantity, listing.weight, listing.price].every(v => Number.isFinite(v) && v > 0)) return 'Quantity, bag weight and price must be greater than zero.';
  if (!Number.isInteger(listing.quantity)) return 'Please enter a whole number of bags.';
  if (assisted && (!/^\+?[\d\s-]{10,14}$/.test(listing.contact) || !listing.consent)) return 'Enter a valid farmer contact and record their consent.';
  return null;
}
export function offerError(listing: Listing, quantity: number, price: number, buyer: string): string | null {
  if (!buyer.trim()) return 'Please enter a buyer or rice mill name.';
  if (!Number.isInteger(quantity) || quantity <= 0 || quantity > listing.quantity) return `Request between 1 and ${listing.quantity} bags.`;
  if (!Number.isFinite(price) || price <= 0) return 'Please enter an offered price greater than zero.';
  return null;
}
export function acceptOffer(data: DemoData, offerId: string, orderId: string): DemoData {
  const offer = data.offers.find(o => o.id === offerId);
  const listing = data.listings.find(l => l.id === offer?.listingId);
  if (!offer || !listing || offer.status !== 'Pending') throw new Error('This offer is no longer available.');
  if (offer.quantity > listing.quantity) throw new Error('There are not enough bags available for this offer.');
  return {
    listings: data.listings.map(l => l.id === listing.id ? { ...l, quantity: l.quantity - offer.quantity } : l),
    offers: data.offers.map(o => o.id === offer.id ? { ...o, status: 'Accepted' } : o),
    orders: [{ id: orderId, listingId: listing.id, crop: listing.crop, buyer: offer.buyer,
      quantity: offer.quantity, price: offer.price, total: offer.quantity * offer.price,
      location: listing.location, status: 'Confirmed' }, ...data.orders],
  };
}
export const labels = {
  en: { farmer: 'Farmer', buyer: 'Buyer / Rice Mill', operator: 'Service Centre', home: 'Overview', sell: 'Sell My Crop', buyers: 'Find Buyers', orders: 'My Orders', help: 'Get Help', voice: 'Start speaking', simulate: 'Simulate Voice Input', review: 'Review listing', publish: 'Publish listing', aloud: 'Read aloud', accept: 'Accept offer', reject: 'Reject', marketplace: 'Crop marketplace' },
  te: { farmer: 'రైతు', buyer: 'కొనుగోలుదారు', operator: 'సేవా కేంద్రం', home: 'ముఖ్య పేజీ', sell: 'నా పంట అమ్మండి', buyers: 'కొనుగోలుదారులు', orders: 'నా ఆర్డర్లు', help: 'సహాయం', voice: 'మాట్లాడండి', simulate: 'వాయిస్ నమూనా', review: 'వివరాలు చూడండి', publish: 'ప్రకటించండి', aloud: 'వినండి', accept: 'ఆఫర్ అంగీకరించండి', reject: 'తిరస్కరించండి', marketplace: 'పంట మార్కెట్' },
  hi: { farmer: 'किसान', buyer: 'खरीदार / राइस मिल', operator: 'सेवा केंद्र', home: 'अवलोकन', sell: 'मेरी फसल बेचें', buyers: 'खरीदार खोजें', orders: 'मेरे ऑर्डर', help: 'मदद लें', voice: 'बोलना शुरू करें', simulate: 'आवाज़ का नमूना', review: 'विवरण देखें', publish: 'फसल प्रकाशित करें', aloud: 'सुनें', accept: 'प्रस्ताव स्वीकार करें', reject: 'अस्वीकार', marketplace: 'फसल बाज़ार' },
};
