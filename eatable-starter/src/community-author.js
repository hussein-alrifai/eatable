// Only consented recipe credit is public. Do not fetch or expose account metadata at render time.
export function normalizeAuthorPreference(optIn, rawName) {
  if (!optIn) return {show_author_credit:false, author_credit_name:null};
  const name=String(rawName??'').replace(/\s+/g,' ').trim();
  if (!name || name.length>80 || /[<>\u0000-\u001f\u007f]/.test(name)) {
    throw new Error('Enter a public credit name between 1 and 80 characters.');
  }
  return {show_author_credit:true, author_credit_name:name};
}
export function authorCreditText(recipe,lang='en') {
  const name=typeof recipe?.author_credit_name==='string'?recipe.author_credit_name.trim():'';
  if (name) return lang==='it'?`Ricetta di ${name}`:`Added by ${name}`;
  return lang==='it'?'Condivisa da un membro di Eatable':'Shared by an Eatable member';
}
