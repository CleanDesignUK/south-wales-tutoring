// Optional shortcuts for tutoring enquiries. Only the existing visible message
// field changes. No storage, extra submission or change to delivery/validation.
(() => {
  'use strict';
  const drafts = {
    "maths-review": "Could I have the price and available times for one 60-minute online WJEC GCSE Maths lesson to work through a mock or practice question?",
    "numeracy": "Could I check the price and availability for one online WJEC Numeracy resit lesson? I can confirm the paper code, tier and date.",
    "science-english": "Could you check online tutor availability and separate hourly prices for WJEC GCSE Science and GCSE English as a separate subject?",
    "science-maths": "Could you check online tutor availability and separate hourly prices for WJEC GCSE Science and Maths?",
    "science-english-medium": "Could you check the price and times for online WJEC GCSE Science tutoring taught in English?",
    "science-welsh-medium": "Could you check whether an online WJEC GCSE Science tutor can teach in Welsh, and confirm times and price?",
    "science-triple": "Could you check availability and prices for online WJEC separate GCSE sciences (Triple Science)?",
    "science-double": "Could you check availability and prices for online WJEC GCSE Double Award Science?"
};
  const subjects = ["Maths", "English", "Science", "Biology", "Chemistry", "Physics", "Welsh"];
  const route = new URLSearchParams(location.search).get('lesson');
  const request = location.pathname.endsWith('/contact.html') &&
    Object.prototype.hasOwnProperty.call(drafts, route) ? drafts[route] : '';
  document.querySelectorAll('form[data-web3form]').forEach(form => {
    const field = form.querySelector('textarea[name="message"]');
    if (!field || form.querySelector('.tuition-options')) return;
    if (request && !field.value.trim()) {
      field.value = request + ' ';
      const hint = document.createElement('small');
      hint.id = 'tuition-draft-hint';
      hint.className = 'tuition-hint';
      hint.textContent = 'Edit this request and add the year group and two suitable times if you can.';
      (field.closest('label') || field).after(hint);
      const description = field.getAttribute('aria-describedby');
      field.setAttribute('aria-describedby', [description, hint.id].filter(Boolean).join(' '));
      form.addEventListener('reset', () => {
        hint.remove();
        if (description) field.setAttribute('aria-describedby', description);
        else field.removeAttribute('aria-describedby');
      }, { once: true });
    }
    const panel = document.createElement('details');
    panel.className = 'tuition-options';
    panel.innerHTML = '<summary>Need more than one subject?</summary>' +
      '<div class="tuition-help">Choose subjects to ask for separate prices in one message. You can edit the wording below.</div>' +
      '<div class="tuition-picks" role="group" aria-label="Subjects for a quote"></div>' +
      '<span class="tuition-note" role="status"></span>';
    const note = panel.querySelector('.tuition-note');
    const group = panel.querySelector('.tuition-picks');
    const buttons = subjects.map(label => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.setAttribute('aria-pressed', 'false');
      group.append(button);
      return button;
    });
    let line = '';
    const clear = () => {
      line = '';
      buttons.forEach(button => button.setAttribute('aria-pressed', 'false'));
      note.textContent = '';
    };
    // Only ever replace the unedited line we inserted. The rest is the parent's.
    field.addEventListener('input', () => {
      if (line && !field.value.split('\n').includes(line)) clear();
    });
    buttons.forEach(button => button.addEventListener('click', () => {
      const selected = button.getAttribute('aria-pressed') === 'true';
      const labels = buttons.filter(b => b === button ? !selected : b.getAttribute('aria-pressed') === 'true')
        .map(b => b.textContent);
      const names = labels.length > 1 ? labels.slice(0, -1).join(', ') + ' and ' + labels[labels.length - 1] : labels[0];
      const next = names ? 'Could you check tutor availability and ' +
        (labels.length > 1 ? 'separate hourly prices' : 'the hourly price') + ' for ' + names + '?' : '';
      const parts = field.value.split('\n');
      const index = line ? parts.lastIndexOf(line) : -1;
      if (index >= 0) parts.splice(index, 1);
      const base = parts.join('\n');
      const proposed = base + (base && next ? '\n' : '') + next;
      if (field.maxLength > 0 && proposed.length > field.maxLength) {
        note.textContent = 'Please shorten your message before adding subjects.';
        return;
      }
      line = next;
      button.setAttribute('aria-pressed', String(!selected));
      field.value = proposed;
      field.dispatchEvent(new Event('input', { bubbles: true }));
      field.scrollTop = field.scrollHeight;
      note.textContent = next ? 'Added to your message. Include a year group and suitable days if you can.' : '';
    }));
    form.addEventListener('reset', () => { clear(); panel.open = false; });
    (field.closest('label') || field).before(panel);
  });
})();
