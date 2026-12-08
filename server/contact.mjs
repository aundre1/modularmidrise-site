const TYPES = ['Investor brief', 'Pilot', 'Partner', 'Press', 'Other'];
const TYPE_ALIASES = { investor: 'Investor brief', pilot: 'Pilot', partner: 'Partner', press: 'Press', other: 'Other' };
const LIMITS = { name: 120, email: 200, organization: 200, role: 120, location: 200, units: 40, timing: 120, message: 4000 };
export const clean = (v, max) => typeof v === 'string' ? v.replace(/\u0000/g, '').trim().slice(0, max) : '';
export function validate(body) {
  const rawType = clean(body.type, 40);
  const aliases = rawType.toLowerCase();
  const type = TYPES.includes(rawType) ? rawType : Object.hasOwn(TYPE_ALIASES, aliases) ? TYPE_ALIASES[aliases] : '';
  const v = {
    type, name: clean(body.name, LIMITS.name), email: clean(body.email, LIMITS.email).toLowerCase(),
    org: clean(body.organization ?? body.org, LIMITS.organization), role: clean(body.role, LIMITS.role),
    location: clean(body.location, LIMITS.location), units: clean(body.units, LIMITS.units), timing: clean(body.timing, LIMITS.timing),
    message: clean(body.message, LIMITS.message),
  };
  if (v.type !== 'Pilot') v.location = v.units = v.timing = '';
  const errors = {};
  if (!v.type) errors.type = 'Choose an inquiry type.';
  if (v.name.length < 2) errors.name = 'Please enter your name.';
  if (!/^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[a-z]{2,}$/i.test(v.email)) errors.email = 'Please enter a valid email address.';
  if (!v.message || (typeof body.message === 'string' && body.message.length > LIMITS.message)) errors.message = 'Please enter a message under 4,000 characters.';
  return { v, errors };
}
export function retryKey(value) {
  const key = clean(value, 40);
  return /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(key) ? key.toLowerCase() : null;
}
