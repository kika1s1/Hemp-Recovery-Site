export const FULFILLMENT_STATUSES = ['processing', 'packed', 'shipped', 'in_transit', 'delivered', 'cancelled', 'refunded'] as const;
export type FulfillmentStatus = typeof FULFILLMENT_STATUSES[number];

const trackingTemplates: Record<string, string> = {
  UPS: 'https://www.ups.com/track?tracknum=',
  FedEx: 'https://www.fedex.com/fedextrack/?trknbr=',
  USPS: 'https://tools.usps.com/go/TrackConfirmAction?tLabels=',
  DHL: 'https://www.dhl.com/us-en/home/tracking.html?tracking-id=',
};

export function validateFulfillment(status: string, carrier: string, trackingNumber: string) {
  if (!FULFILLMENT_STATUSES.includes(status as FulfillmentStatus)) return 'Invalid fulfillment status.';
  if (['shipped', 'in_transit', 'delivered'].includes(status) && (!carrier || !trackingNumber)) {
    return 'Carrier and tracking number are mandatory before an order can ship.';
  }
  return null;
}

export function createTrackingUrl(carrier: string, trackingNumber: string, customUrl?: string) {
  if (!trackingNumber) return null;
  return trackingTemplates[carrier] ? `${trackingTemplates[carrier]}${encodeURIComponent(trackingNumber)}` : customUrl || null;
}
