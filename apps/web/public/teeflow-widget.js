(function () {
  function init(config) {
    const host = document.getElementById('teeflow-widget-container') || document.body;
    const iframe = document.createElement('iframe');
    const venueId = config.venueId;
    const params = new URLSearchParams({
      locale: config.locale || 'en-GB',
      apiKey: config.apiKey || ''
    });

    iframe.src = `/embed/${venueId}?${params.toString()}`;
    iframe.style.width = '100%';
    iframe.style.height = '420px';
    iframe.style.border = '0';
    iframe.style.borderRadius = (config.theme && config.theme.radius) || '12px';

    host.innerHTML = '';
    host.appendChild(iframe);

    if (typeof config.onBooked === 'function') {
      window.addEventListener('message', function (event) {
        if (event.data && event.data.type === 'teeflow.booked') {
          config.onBooked(event.data.bookingId);
        }
      });
    }
  }

  window.TeeFlowWidget = { init: init };
})();
