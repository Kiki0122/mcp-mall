function serializeImageUrls(value) {
  if (Array.isArray(value)) return JSON.stringify(value);
  if (typeof value === 'string' && value) return value;
  return null;
}

module.exports = { serializeImageUrls };
