// Compare two snapshots by stable account ID. No changes are made to accounts.
export function review(roster, grants) {
  const people = new Map();
  for (const {id, active, roles} of roster) {
    if (!id || !Array.isArray(roles) || typeof active !== 'boolean' || people.has(id))
      throw new Error('Incomplete or duplicate roster entry');
    people.set(id, {active, roles: new Set(roles)});
  }
  const results = [];
  const seen = new Set();
  for (const {id, role} of grants) {
    if (!id || !role) throw new Error('Incomplete grant');
    const key = JSON.stringify([id, role]);
    if (seen.has(key)) continue;
    seen.add(key);
    const person = people.get(id);
    const issue = !person ? 'Missing owner' : !person.active ? 'Inactive owner' :
      !person.roles.has(role) ? 'Outside role' : null;
    if (issue) results.push({id, role, issue});
  }
  return results;
}
