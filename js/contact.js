(() => {
  const form = document.getElementById('enquiry');
  const fields = form.elements;
  const help = document.getElementById('draft-help');
  const status = help.querySelector('[role="status"]');
  const copy = document.getElementById('copy-draft');
  const service = new URLSearchParams(location.search).get('service');
  if (service) fields.service.value = service;

  // A service preselected by a link is not an edit.
  const initialService = fields.service.value;
  function warnBeforeLeaving(event) {
    event.preventDefault();
    event.returnValue = true;
  }
  function updateWarning() {
    const hasText = [fields.namedItem('name'), fields.reply, fields.message]
      .some(field => field.value.trim() !== '');
    if (hasText || fields.service.value !== initialService) {
      window.addEventListener('beforeunload', warnBeforeLeaving);
    } else {
      window.removeEventListener('beforeunload', warnBeforeLeaving);
    }
  }
  form.addEventListener('input', updateWarning);
  form.addEventListener('change', updateWarning);
  window.addEventListener('pageshow', updateWarning);

  const validate = (input) => {
    const value = input.value.trim();
    let error = '';
    if (!value) {
      error = 'Please fill in this field.';
    } else if (input.name === 'reply') {
      const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      const phone = /^\+?[\d ()-]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, ''));
      if (!email && !phone) error = 'Enter an email address or a phone number with 7 to 15 digits.';
    }
    input.setCustomValidity(error);
  };

  const controls = [fields.namedItem('name'), fields.reply, fields.message, fields.service[0]];
  const errors = new Map();
  for (const field of controls) {
    const hint = document.createElement('p');
    hint.id = field.name + '-error';
    hint.className = 'field-error';
    hint.setAttribute('aria-live', 'polite');
    const group = field.type === 'radio' ? field.closest('fieldset') : field.parentElement;
    group.append(hint);
    field.setAttribute('aria-describedby', hint.id);
    errors.set(field, hint);
  }

  let draft = '';
  form.addEventListener('input', (event) => {
    const field = event.target.type === 'radio' ? fields.service[0] : event.target;
    if (field.type !== 'radio') validate(field);
    if (field.validity.valid) {
      errors.get(field).textContent = '';
      field.removeAttribute('aria-invalid');
    }
    help.hidden = true;
    help.querySelector('textarea')?.remove();
    copy.hidden = false;
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    for (const field of controls) {
      if (field.type !== 'radio') validate(field);
      const invalid = !field.validity.valid;
      field.setAttribute('aria-invalid', String(invalid));
      errors.get(field).textContent = !invalid
        ? ''
        : field.type === 'radio'
          ? 'Select a service or choose “Not sure yet”.'
          : field.validationMessage;
    }
    if (!form.checkValidity()) {
      controls.find((field) => !field.validity.valid)?.focus();
      return;
    }
    const name = fields.namedItem('name').value.trim();
    const topic = form.querySelector('input[name="service"]:checked + span').textContent;
    draft = [
      'Hi Kroklin,',
      '',
      'Name: ' + name,
      'Contact: ' + fields.reply.value.trim(),
      'Service: ' + topic,
      '',
      fields.message.value.trim(),
    ].join('\n');

    // Only prepare the message. The visitor sends it from their chosen app.
    const byEmail = event.submitter?.value === 'email';
    window.removeEventListener('beforeunload', warnBeforeLeaving);
    const destination = byEmail ? 'your email app' : 'WhatsApp';
    help.hidden = false;
    status.textContent = 'Finish sending in ' + destination + '. If it didn’t open, copy your message below.';
    const body = encodeURIComponent(draft);
    if (byEmail) {
      const subject = encodeURIComponent('Project enquiry — ' + topic);
      location.href = 'mailto:kroklin.in@gmail.com?subject=' + subject + '&body=' + body;
    } else {
      window.open('https://wa.me/919461196715?text=' + body, '_blank', 'noopener,noreferrer');
    }
  });

  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(draft);
      status.textContent = 'Message copied. Paste it into WhatsApp or an email to Kroklin.';
    } catch {
      const text = document.createElement('textarea');
      text.readOnly = true;
      text.value = draft;
      text.setAttribute('aria-label', 'Your enquiry');
      help.append(text);
      text.select();
      copy.hidden = true;
      status.textContent = 'Select and copy your message below.';
    }
  });

  form.noValidate = true;
  form.hidden = false;
})();
