(() => {
  const root = document.querySelector('#skills');
  const fields = [...root.querySelectorAll('fieldset')];
  const result = root.querySelector('#outcome');
  const mark = root.querySelector('#mark');
  const homeEd = root.querySelector('#he-result');
  mark.hidden = false;
  root.addEventListener('change', () => {
    result.textContent = '';
    if (homeEd) homeEd.hidden = true;
    fields.forEach(f => f.querySelector('summary').textContent = 'Worked solution');
  });
  mark.addEventListener('click', () => {
    const missing = fields.filter(f => !f.querySelector(':checked'));
    if (missing.length) {
      result.textContent = 'Still to answer: ' + missing.map(f => fields.indexOf(f)+1).join(', ') + '.';
      missing[0].querySelector('input').focus();
      return;
    }
    const topics = [];
    fields.forEach(f => {
      const ok = f.querySelector(':checked').value === f.dataset.key;
      if (!ok) topics.push(f.dataset.skill);
      f.querySelector('summary').textContent = (ok ? 'Correct' : 'Review this method') + ' · Worked solution';
      f.querySelector('details').open = !ok;
    });
    result.textContent = (fields.length - topics.length) + ' out of ' + fields.length + '. ' +
      (topics.length ? 'Start with ' + topics[0].toLowerCase() + '. Review the open solutions above. Topics to practise: ' + topics.join(', ') + '.' :
      'All correct. Try a timed mixed set next and explain why each method works.');
    if (homeEd) homeEd.hidden = false;
    result.focus({preventScroll:true});
    result.scrollIntoView({block:'start', behavior:'instant'});
  });
})();
