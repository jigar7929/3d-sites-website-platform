import type { ContactInfo } from '../../contracts/company';

export function contactLinks(contact: ContactInfo) {
  return {
    phone: contact.phone ? `tel:${contact.phone.replace(/[^+\d]/g, '')}` : '',
    email: contact.email ? `mailto:${contact.email}` : '',
    whatsapp: contact.whatsapp ? `https://wa.me/${contact.whatsapp.replace(/\D/g, '')}` : '',
  };
}
