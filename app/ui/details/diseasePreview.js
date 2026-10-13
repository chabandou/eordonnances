// Name/specialty of the disease the user just clicked in the list. The detail overlay renders
// them immediately (so its shared-element transition starts on click) while the full record
// streams in from the server.
const previews = new Map();

export function rememberDiseasePreview(id, preview) {
  previews.set(id, preview);
}

export function getDiseasePreview(id) {
  return previews.get(id);
}
