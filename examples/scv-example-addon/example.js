/*
 * Elke weergave stuurt na het laden een "scv:mounted"-event (bubbelt naar document).
 * detail = { appType, config }
 */
document.addEventListener('scv:mounted', function (event) {
  if (event.detail.appType === 'team-page') {
    event.target.classList.add('scv-example-team-page');
  }
});

/*
 * Inhoud die later in de pagina komt (bijv. via AJAX)? Mount de nieuwe
 * weergaven met:
 *
 *   window.SportlinkClubViewer.mount(containerElement);
 */
