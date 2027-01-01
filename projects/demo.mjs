// Share successful dependencies and retry only failed URLs.
const [{review}, {budget}] = await Promise.all([
  loadOptional("/projects/access-review.mjs"),
  loadOptional("/projects/reliability.mjs"),
]);


const roster = [
  {id:'A17',active:true,roles:['Reader']},
  {id:'B42',active:false,roles:['Editor']}
];
const grants = [
  {id:'A17',role:'Reader'}, {id:'A17',role:'Admin'},
  {id:'B42',role:'Editor'}, {id:'B42',role:'Editor'}, {id:'C08',role:'Reader'}
];
const filter = document.querySelector('#finding');
function showFindings() {
  const rows = review(roster, grants).filter(row => !filter.value || row.issue === filter.value);
  document.querySelector('#findings').replaceChildren(...rows.map(row => {
    const li = document.createElement('li');
    li.textContent = [row.id,row.role,row.issue].join(' · ');
    return li;
  }));
}
filter.addEventListener('change',showFindings);
showFindings();
const target = document.querySelector('#target');
function showBudget() {
  const {outage,remaining,availability} = budget(30*1440, Number(target.value), [[0,30],[20,40]]);
  document.querySelector('#budget').textContent =
    outage+' min down · '+availability.toFixed(4)+'% available · '+
    Math.abs(remaining).toFixed(2)+' min '+(remaining < 0 ? 'over budget' : 'remaining');
}
target.addEventListener('change',showBudget);
showBudget();
for (const control of document.querySelectorAll('.demo')) control.hidden = false;
