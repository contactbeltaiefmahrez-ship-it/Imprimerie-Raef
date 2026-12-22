<?php /* Icône de contact : le logo dans une bulle de message, qui flotte en apesanteur. Mouvement : assets/css/site.css ; comportement : assets/js/ui/bubble.js */ ?>
<aside aria-label="<?= t('ui.whatsapp') ?>">
<a class="bubble" href="<?= whatsapp(t('contact.hello')) ?>" target="_blank" rel="noopener" aria-label="<?= t('bubble.label') ?>" data-bubble>
  <i class="b-shade" aria-hidden="true"></i>
  <i class="b-ring" aria-hidden="true"></i>
  <span class="b-rise" aria-hidden="true"><span class="b-sway"><span class="b-body" data-body>
    <svg viewBox="0 0 70 70"><defs><linearGradient id="b-paper" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#f3f8dc"/></linearGradient></defs><path d="M35 2.5c18.5 0 32.5 13.2 32.5 30s-14 30-32.5 30c-3.3 0-6.5-.4-9.5-1.2-3.3 3.1-8.3 5.7-15 6.2 2.7-3 4.3-6.5 4.5-10.2C7.3 51.8 2.5 42.9 2.5 32.5c0-16.8 14-30 32.5-30Z" fill="url(#b-paper)" stroke="#161616" stroke-opacity=".1"/></svg>
    <img src="<?= asset('assets/img/embleme.webp') ?>" alt="" width="33" height="41">
  </span></span></span>
  <span class="b-peek" data-peek aria-hidden="true"></span>
</a>
</aside>
