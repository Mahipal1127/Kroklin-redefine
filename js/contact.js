(() => {
  const form = document.getElementById('enquiry');
  const fields = form.elements;
  const button = form.querySelector('[type="submit"]');
  const buttonLabel = button.querySelector('span');
  const status = document.getElementById('enquiry-status');
  const count = document.getElementById('message-count');
  const service = new URLSearchParams(location.search).get('service');
  if (service) fields.service.value = service;
  const initialService = fields.service.value;
  const textFields = [fields.namedItem('name'), fields.reply, fields.message];
  const options = Array.from(fields.service);
  const controls = [...textFields.slice(0, 2), options[0], fields.message];
  const errors = new Map();

  for (const field of controls) {
    const hint = document.createElement('p');
    hint.id = field.name + '-error';
    hint.className = 'field-error';
    hint.setAttribute('aria-live', 'polite');
    const group = field.type === 'radio' ? field.closest('fieldset') : field.parentElement;
    group.append(hint);
    for (const input of field.type === 'radio' ? options : [field]) {
      input.setAttribute('aria-describedby', hint.id);
    }
    errors.set(field, hint);
  }

  function warnBeforeLeaving(event) {
    event.preventDefault();
    event.returnValue = true;
  }
  function updateDraft() {
    count.textContent = fields.message.value.length + ' / ' + fields.message.maxLength;
    const edited = textFields.some(field => field.value.trim()) || fields.service.value !== initialService;
    if (edited) window.addEventListener('beforeunload', warnBeforeLeaving);
    else window.removeEventListener('beforeunload', warnBeforeLeaving);
  }

  function validationMessage(field) {
    if (field.type === 'radio') return fields.service.value ? '' : 'Select a service or choose “Not sure yet”.';
    const value = field.value.trim();
    if (!value) {
      return {
        name: 'Enter your name.',
        reply: 'Enter an email address or phone number.',
        message: 'Tell us a little about your project.'
      }[field.name];
    }
    if (field.name === 'reply') {
      const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      const phone = /^\+?[\d ()-]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, ''));
      if (!email && !phone) return 'Use a valid email address or a phone number with 7 to 15 digits.';
    }
    return '';
  }

  function validate(field) {
    const error = validationMessage(field);
    errors.get(field).textContent = error;
    for (const input of field.type === 'radio' ? options : [field]) {
      if (error) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
    return !error;
  }

  function showStatus(message, state) {
    status.dataset.state = state;
    status.textContent = message;
  }

  window.addEventListener('pageshow', updateDraft);
  form.addEventListener('change', updateDraft);
  form.addEventListener('input', event => {
    updateDraft();
    const field = event.target.type === 'radio' ? options[0] : event.target;
    if (errors.get(field)?.textContent) validate(field);
    if (status.textContent) showStatus('', '');
  });

  // Keep native form submission available without JavaScript or fetch.
  if (!window.fetch || !window.FormData || !window.AbortController) return;
  form.noValidate = true;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    const invalid = controls.filter(field => !validate(field));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }
    if (location.protocol === 'file:') {
      showStatus('This is a local preview. Open the published website to send your enquiry.', 'error');
      return;
    }

    const data = new URLSearchParams(new FormData(form));
    data.set('form-name', form.getAttribute('name'));
    for (const input of textFields) data.set(input.name, input.value.trim());

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    const inputs = [...textFields, ...options, button];
    inputs.forEach(input => { input.disabled = true; });
    buttonLabel.textContent = 'Sending…';
    form.setAttribute('aria-busy', 'true');
    showStatus('', '');
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: data.toString(),
        signal: controller.signal
      });
      if (!response.ok) throw new Error('Submission failed');
      form.reset();
      fields.service.value = initialService;
      updateDraft();
      showStatus('Thank you. We’ve received your enquiry and will be in touch.', 'success');
    } catch {
      showStatus('We couldn’t confirm delivery. Your details are still here. Please try again or contact us directly.', 'error');
    } finally {
      clearTimeout(timer);
      inputs.forEach(input => { input.disabled = false; });
      form.removeAttribute('aria-busy');
      buttonLabel.textContent = 'Submit';
      status.focus();
    }
  });
})();
