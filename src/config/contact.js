// Website contact addresses. Product and transaction questions belong with the seller.
export const SUPPORT_EMAIL = 'support@geocala.ir';
export const INFO_EMAIL = 'info@geocala.ir';
export const emailHref = (address, subject) =>
  `mailto:${address}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;
