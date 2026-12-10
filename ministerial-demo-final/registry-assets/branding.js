(function () {
  'use strict';
  // Resolve from this shared script, including GitHub Pages project subdirectories.
  const assetBase = new URL('../assets/branding/', document.currentScript.src);
  const titles = ['دولة ليبيا', 'حكومة الوحدة الوطنية', 'وزارة السياحة والصناعات التقليدية', 'السجل الوطني للتراث الثقافي غير المادي'];
  const credit = 'تصميم وبرمجة مركز المعلومات والتوثيق السياحي © 2026';
  function node(tag, text, className) {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    if (className) element.className = className;
    return element;
  }
  function logo(name, alt, width, height, className) {
    const image = node('img', undefined, className);
    image.src = new URL(name, assetBase).href;
    image.alt = alt; image.width = width; image.height = height;
    image.decoding = 'sync';
    return image;
  }
  function header(host) {
    const controls = Array.from(host.children);
    const lockup = node('div', undefined, 'official-lockup');
    lockup.lang = 'ar'; lockup.dir = 'rtl';
    lockup.append(logo('government-logo.png', 'شعار حكومة الوحدة الوطنية — دولة ليبيا', 1200, 1200, 'official-government-logo'));
    const titleBlock = node('div', undefined, 'official-titles');
    titles.forEach((text, index) => titleBlock.append(node(index === 3 ? 'h1' : 'p', text, 'official-title-' + index)));
    lockup.append(titleBlock, logo('ministry-logo.png', 'شعار وزارة السياحة والصناعات التقليدية', 1536, 1024, 'official-ministry-logo'));
    host.classList.add('official-header'); host.replaceChildren(lockup);
    if (controls.length) {
      const actions = node('div', undefined, 'official-header-actions branding-no-print');
      actions.append(...controls); host.append(actions);
    }
    host.dataset.brandingReady = 'true';
  }
  function footer(host) {
    const controls = Array.from(host.children);
    host.classList.add('official-footer'); host.lang = 'ar'; host.dir = 'rtl';
    const plaque = node('div', undefined, 'official-tidc-plaque');
    plaque.append(logo('tidc-logo.png', 'شعار مركز المعلومات والتوثيق السياحي', 248, 170, 'official-tidc-logo'));
    host.replaceChildren(plaque, node('p', credit, 'official-credit'));
    if (controls.length) {
      const actions = node('div', undefined, 'official-footer-actions branding-no-print');
      actions.append(...controls); host.append(actions);
    }
    host.dataset.brandingReady = 'true';
  }
  function clearPrint() {
    document.body.classList.remove('printing-document');
    document.getElementById('brandingPrintContent')?.remove();
  }
  function preparePrint(panel, title) {
    if (!panel || panel.hidden || panel.closest('[hidden]')) return null;
    clearPrint();
    const documentPanel = node('section', undefined, 'branding-print-document');
    documentPanel.id = 'brandingPrintContent';
    if (title) documentPanel.append(node('h2', title));
    const clone = panel.cloneNode(true);
    // Input values are properties; mirror them as text, including multiline fields.
    const originals = panel.querySelectorAll('input,select,textarea');
    clone.querySelectorAll('input,select,textarea').forEach((field, index) => {
      const original = originals[index];
      const value = original.type === 'checkbox' ? (original.checked ? 'نعم / Yes' : 'لا / No') :
        original.tagName === 'SELECT' ? Array.from(original.selectedOptions, option => option.textContent).join('، ') : original.value;
      field.replaceWith(node('p', value || '—', 'branding-print-value'));
    });
    clone.querySelectorAll('button,script,video,audio,.no-print,.branding-no-print,[hidden]').forEach(element => element.remove());
    clone.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'));
    clone.removeAttribute('id'); clone.removeAttribute('tabindex');
    documentPanel.append(clone);
    document.querySelector('main').append(documentPanel);
    document.body.classList.add('printing-document');
    return documentPanel;
  }
  async function print(panel, title) {
    if (!preparePrint(panel, title)) return;
    await document.fonts.ready;
    await Promise.all(Array.from(document.querySelectorAll('.official-header img,.official-footer img,#brandingPrintContent img'), image => image.decode().catch(() => {})));
    window.print();
  }
  document.querySelectorAll('[data-branding-header]').forEach(header);
  document.querySelectorAll('[data-branding-footer]').forEach(footer);
  window.addEventListener('afterprint', clearPrint);
  window.RegistryBranding = Object.freeze({print, preparePrint, clearPrint});
})();
