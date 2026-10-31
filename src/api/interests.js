import api from "./client";

// Backend rules for each interest sentence (from the InterestsRequest schema)
export const INTEREST_MIN = 5;
export const INTEREST_MAX = 200;

// Add a notice-board URL plus what the user wants to be told about
// interests: array of strings, e.g. ["tell me every time it's about job recruitments"]
// A 200 only means "queued": the backend crawls and matches in the background
export const addInterests = (sourceUrl, interests) =>
  api
    .post("/usr/add_interests", { source_url: sourceUrl, interests })
    .then((r) => r.data);

// Everything the user has added, split into two lists:
//   saved:     [{ source_url, domain, interests: [{ id, description }] }]
//   non_saved: [{ source_url, domain, interests: [{ status, description }] }]
// (the backend path really has "usr" twice)
export const getUserDetails = () =>
  api.get("/usr/usr/details").then((r) => r.data);

// Remove one interest by id (only "saved" interests have an id)
// Not tested: the older backend version crashed with a 500 here, and the
// "interest_id" field name is a guess until we check the InterestDeleteRequest schema
export const removeInterest = (interestId) =>
  api
    .post("/usr/remove_interest", { interest_id: interestId })
    .then((r) => r.data);