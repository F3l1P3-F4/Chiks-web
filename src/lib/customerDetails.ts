export interface CustomerDetails {
  fullName: string;
  email: string;
  comment: string;
}

export type CustomerField = keyof CustomerDetails;
export type CustomerErrors = Partial<Record<CustomerField, string>>;

export const emptyCustomerDetails: CustomerDetails = { fullName: '', email: '', comment: '' };
export const customerDetailsLimits = { fullName: 120, email: 254, comment: 2000 } as const;

// Se reutilizará al asociar estos datos temporales con los productos en R4.4.
export function validateCustomerDetails(values: CustomerDetails): CustomerErrors {
  const errors: CustomerErrors = {};
  const name = values.fullName.trim();
  const email = values.email.trim();

  if (!name) errors.fullName = 'Ingresá tu nombre y apellido.';
  else if (values.fullName.length > customerDetailsLimits.fullName) errors.fullName = 'Usá hasta 120 caracteres.';

  if (email && (values.email.length > customerDetailsLimits.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    errors.email = 'Revisá el correo: por ejemplo, nombre@dominio.com.';
  }
  if (values.comment.length > customerDetailsLimits.comment) errors.comment = 'Usá hasta 2.000 caracteres.';

  return errors;
}
