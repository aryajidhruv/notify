// There is no alerts API yet, so this returns an empty list.
// To plug one in, add the call to src/api/ and return its alerts here as:
//   { id, title, sourceUrl, interest, createdAt }
const NO_ALERTS = [];

export default function useAlerts() {
  return NO_ALERTS;
}
