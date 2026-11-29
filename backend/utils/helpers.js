/**
 * Converts a display string into a URL-safe lowercase slug.
 * @param {string} value
 * @returns {string}
 */
function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * Builds parameterized SQL SET clauses from a request body using a field whitelist.
 * Skips `undefined` values so partial updates only modify supplied columns.
 *
 * @param {Record<string, unknown>} body
 * @param {string[]} allowedFields
 * @param {Record<string, (val: unknown) => unknown>} [transforms]
 * @returns {{ updates: string[], params: unknown[] }}
 */
function buildUpdateClause(body, allowedFields, transforms = {}) {
  const updates = [];
  const params = [];

  for (const field of allowedFields) {
    if (body[field] === undefined) continue;
    const transform = transforms[field];
    updates.push(`${field} = ?`);
    params.push(transform ? transform(body[field]) : body[field]);
  }

  return { updates, params };
}

module.exports = { slugify, buildUpdateClause };
