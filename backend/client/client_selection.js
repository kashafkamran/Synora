// US-12 (SBFLT-20): check whether this client is in the server's selected list
export function isClientSelected(selectedClients, clientId) {
  if (!clientId) {
    throw new Error('clientId is required');
  }
  if (!Array.isArray(selectedClients)) {
    throw new Error('selectedClients must be an array');
  }
  return selectedClients.includes(clientId);
}
