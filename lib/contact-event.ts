export const CONTACT_EVENT = "contact:open";

/** Opens the contact form from anywhere on the page. */
export const openContact = () => window.dispatchEvent(new Event(CONTACT_EVENT));
