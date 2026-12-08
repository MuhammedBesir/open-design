import { isCategory } from './classify.mjs';

const ID_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const TYPES = new Set(['original', 'inspired']);

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function requireText(errors, json, field, label = field) {
  if (!isText(json[field])) errors.push(`The ${label} field is required and cannot be empty.`);
}

function sourceValidate(errors, source, type) {
  if (type === 'inspired' && (source === undefined || source === null)) {
    errors.push('The source field is required for inspired styles.');
    return;
  }
  if (source === undefined || source === null) return;
  if (!isObject(source)) {
    errors.push('source must be a JSON object.');
    return;
  }
  if (!isText(source.name)) errors.push('source.name is required.');
  if (source.url !== undefined && typeof source.url !== 'string') errors.push('source.url must be a string.');
  else if (source.url !== undefined && !safeUrl(source.url)) errors.push('source.url must start with http:// or https://.');
}

// Security: only http/https links are allowed (javascript: etc. are blocked).
export function safeUrl(value) {
  if (typeof value !== 'string') return null;
  try {
    const u = new URL(value.trim());
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : null;
  } catch {
    return null;
  }
}

function attributionValidate(errors, attribution) {
  if (attribution === undefined || attribution === null) return;
  if (!isObject(attribution)) {
    errors.push('attribution must be a JSON object or null.');
    return;
  }
  for (const field of ['name', 'url', 'license']) {
    if (!isText(attribution[field])) errors.push(`attribution.${field} is required.`);
  }
  if (isText(attribution.url) && !safeUrl(attribution.url)) errors.push('attribution.url must start with http:// or https://.');
}

function previewValidate(errors, preview) {
  if (preview === undefined) return;
  if (!isObject(preview)) {
    errors.push('preview must be a JSON object.');
    return;
  }
  for (const [key, value] of Object.entries(preview)) {
    if (typeof value !== 'string' || !value.trim()) errors.push(`preview.${key} must be a string.`);
  }
}

export function validateStyleJson(json, id) {
  const errors = [];
  if (!isObject(json)) {
    errors.push('style.json must be a valid JSON object.');
    return errors;
  }
  if (typeof id !== 'string' || !ID_RE.test(id)) {
    errors.push(`Invalid directory id: ${JSON.stringify(id)}. Expected lowercase letters, digits and hyphens.`);
  }
  requireText(errors, json, 'name');
  requireText(errors, json, 'owner');
  requireText(errors, json, 'description');
  requireText(errors, json, 'license');
  if (!TYPES.has(json.type)) errors.push('The type field must be "original" or "inspired".');
  if (!Array.isArray(json.tags)) {
    errors.push('tags must be an array.');
  } else {
    json.tags.forEach((tag, i) => {
      if (!isText(tag)) errors.push(`tags[${i}] cannot be empty.`);
    });
  }
  sourceValidate(errors, json.source, json.type);
  attributionValidate(errors, json.attribution);
  previewValidate(errors, json.preview);
  if (json.manual !== undefined && typeof json.manual !== 'boolean') errors.push('The manual field must be true or false.');
  if (json.category !== undefined && !isCategory(json.category)) {
    errors.push('The category field must be one of the supported gallery categories when present.');
  }
  return errors;
}
