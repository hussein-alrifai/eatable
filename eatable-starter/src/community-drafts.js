// Local, per-account recovery for community recipe forms.
// This stores only text/checkbox fields; photos cannot be persisted in browser storage.
export const DRAFT_FIELD_NAMES = Object.freeze([
  'title_en', 'title_it', 'description_en', 'description_it', 'origin', 'category',
  'prep_time_minutes', 'cook_time_minutes', 'servings', 'kcal_per_serving',
  'ingredients', 'steps', 'remove_photo', 'show_author_credit', 'author_credit_name'
]);

export function draftStorageKey(userId, editId = '') {
  if (!userId || typeof userId !== 'string') return null;
  return `eatable:community-draft:v1:${userId}:${editId || 'new'}`;
}

export function collectDraft(form) {
  const fields = {};
  if (!form) return fields;
  for (const name of DRAFT_FIELD_NAMES) {
    const field = form.elements.namedItem(name);
    if (!field) continue;
    fields[name] = field.type === 'checkbox' ? Boolean(field.checked) : String(field.value ?? '');
  }
  return fields;
}

export function applyDraft(form, record) {
  if (!form || !record || !record.fields || typeof record.fields !== 'object') return false;
  let applied = false;
  for (const name of DRAFT_FIELD_NAMES) {
    if (!Object.prototype.hasOwnProperty.call(record.fields, name)) continue;
    const field = form.elements.namedItem(name);
    if (!field || field.type === 'file') continue;
    if (field.type === 'checkbox') field.checked = record.fields[name] === true;
    else if (typeof record.fields[name] === 'string') field.value = record.fields[name];
    else continue;
    applied = true;
  }
  return applied;
}

// Ignore default values like servings=4 and category=Main dish.
export function hasUserDraftContent(fields = {}) {
  return ['title_en','title_it','description_en','description_it','origin','ingredients','steps',
    'prep_time_minutes','cook_time_minutes','kcal_per_serving'].some(name => String(fields[name] ?? '').trim().length > 0);
}

// Memory fallback protects against in-session rerenders when browser storage is disabled.
const ephemeral = new Map();
export function saveCommunityDraft(storage, key, fields, now = Date.now()) {
  if (!key) return {saved:false,persistent:false};
  if (!hasUserDraftContent(fields)) {
    removeCommunityDraft(storage,key);
    return {saved:false,persistent:true};
  }
  const record={version:1,updatedAt:now,fields};
  ephemeral.set(key,record);
  try {storage?.setItem(key,JSON.stringify(record));return {saved:true,persistent:Boolean(storage)};}
  catch {return {saved:true,persistent:false};}
}
export function loadCommunityDraft(storage, key) {
  if (!key) return null;
  try {
    const raw=storage?.getItem(key);
    if (raw) {
      const record=JSON.parse(raw);
      if(record?.version===1 && record.fields && typeof record.fields==='object') {
        ephemeral.set(key,record);return record;
      }
    }
  } catch {};
  return ephemeral.get(key)||null;
}
export function removeCommunityDraft(storage,key) {
  if(!key)return;
  ephemeral.delete(key);
  try {storage?.removeItem(key);} catch {}
}
