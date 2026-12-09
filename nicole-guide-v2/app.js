(() => {
  'use strict';
  const guideURL = 'https://lqmccoy.github.io/wgc-promotion-review/nicole-guide-v2/';
  const ticketURL = 'https://www.blumenthalarts.org/events/detail/nicole-henry';
  const shareMessage = `Nicole Henry at Booth Playhouse — Saturday, December 26 at 8 PM. Dinner in Uptown is optional. Hear Nicole and see the ticket details and evening plan:\n${guideURL}`;
  const toast = document.getElementById('toast');
  let timer;
  function announce(text) {
    toast.textContent = text;
    toast.classList.add('visible');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('visible'), 4000);
  }
  const openers = new WeakMap();
  function openDialog(dialog, opener) {
    openers.set(dialog, opener);
    dialog.showModal();
  }
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('close', () => openers.get(dialog)?.focus());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
    });
  });
  const shareDialog = document.getElementById('share-dialog');
  const shareText = document.getElementById('share-text');
  function copyFallback(opener) {
    shareText.value = shareMessage;
    openDialog(shareDialog, opener);
    shareText.focus();
    shareText.select();
  }
  document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click', () => copyFallback(button)));
  document.querySelectorAll('[data-share]').forEach(button => {
    button.addEventListener('click', async () => {
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share({ title: 'Nicole Henry · The WGC evening guide', text: 'Live music, dinner in Uptown, and your December 26 plan.', url: guideURL });
          return;
        } catch (error) {
          if (error.name === 'AbortError') return;
        }
      }
      copyFallback(button);
    });
  });
  document.getElementById('copy-text').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(shareText.value);
      announce('Message and guide link copied.');
    } catch {
      shareText.focus(); shareText.select();
      announce('Message selected. Use Copy to share it.');
    }
  });
  const video = document.getElementById('performance');
  document.getElementById('listen').addEventListener('click', async event => {
    const button = event.currentTarget;
    video.hidden = false;
    button.hidden = true;
    video.closest('.heroart').classList.add('playing');
    try { await video.play(); } catch { announce('Use the video’s play control to hear Nicole.'); }
    video.focus();
  });
  video.addEventListener('ended', () => {
    video.hidden = true;
    document.getElementById('listen').hidden = false;
    video.closest('.heroart').classList.remove('playing');
  });
  document.querySelectorAll('video').forEach(media => {
    media.addEventListener('play', () => document.querySelectorAll('video').forEach(other => {
      if (other !== media) other.pause();
    }));
  });
  function revealAdvertising() {
    if (location.hash === '#advertising-details') document.getElementById('advertising-details').open = true;
  }
  revealAdvertising();
  window.addEventListener('hashchange', revealAdvertising);
  const descriptions = {
    sponsor: {
      title: 'A sponsor for the whole guide.',
      copy: ['An approved brand logo, short message and destination can appear after the reader’s introduction to the event.', 'Guide-level sponsorship includes an approved logo, short message and link. It does not include creating a new custom guide, a newsletter or social posts unless those are agreed separately.', 'Sample only. No sponsor agreement, rate, reach or sales promise is represented.']
    },
    spotlight: {
      title: 'A business feature in context.',
      copy: ['An in-guide business spotlight includes a dedicated image,100–150 words and a useful menu or booking link beside the relevant part of the plan. It is a different unit from a standalone sponsored event article.', 'Sea Grill was already in Natalie’s original guide. This sample illustrates a paid-feature layout; it does not establish a paid relationship.', 'Menu and Tock links are real destinations. No table, reservation, advertising inquiry or payment is submitted by this preview.']
    }
  };
  const placementDialog = document.getElementById('placement-dialog');
  document.querySelectorAll('[data-placement]').forEach(button => {
    button.addEventListener('click', () => {
      const note = descriptions[button.dataset.placement];
      document.getElementById('placement-title').textContent = note.title;
      document.getElementById('placement-body').replaceChildren(...note.copy.map(text => {
        const p = document.createElement('p'); p.textContent = text; return p;
      }));
      const links = document.createElement('div');
      links.className = 'placement-links';
      const examples = document.createElement('button');
      examples.className = 'button linebutton';
      examples.textContent = 'Compare options & distribution examples';
      examples.addEventListener('click', () => {
        openers.delete(placementDialog);
        placementDialog.close();
        const section = document.getElementById('advertising-details');
        section.open = true;
        section.scrollIntoView({ behavior: 'auto', block: 'start' });
        section.querySelector('summary').focus();
      });
      const rates = document.createElement('a');
      rates.className = 'button inkbutton';
      rates.href = '../draft-rate-card/';
      rates.textContent = 'View draft rates & bundles';
      links.append(examples, rates);
      document.getElementById('placement-body').append(links);
      openDialog(placementDialog, button);
    });
  });
  function escapeICS(text) {
    return text.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
  }
  document.getElementById('calendar').addEventListener('click', () => {
    const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//WGC//Evening Guide V2//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:nicole-henry-20261226@whatsgoodcharlotte.com',`DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`,'DTSTART:20261227T010000Z','SUMMARY:Nicole Henry at Booth Playhouse',`LOCATION:${escapeICS('Booth Playhouse, 130 N. Tryon Street, Charlotte NC')}`,'DESCRIPTION:8 PM Eastern. Confirm event details with the ticket provider.',`URL:${ticketURL}`,'END:VEVENT','END:VCALENDAR',''];
    const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = 'Nicole-Henry-December-26-V2.ics';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    announce('Calendar file downloaded. Show starts at 8 PM Eastern.');
  });
  const bar = document.querySelector('.mobilebar');
  const opening = document.getElementById('opening-action');
  const closing = document.getElementById('book');
  if ('IntersectionObserver' in window) {
    let pastOpening = false;
    let closingVisible = false;
    function paintBar() { bar.hidden = !pastOpening || closingVisible; }
    new IntersectionObserver(entries => {
      const entry = entries[0]; pastOpening = !entry.isIntersecting && entry.boundingClientRect.bottom < 0; paintBar();
    }).observe(opening);
    new IntersectionObserver(entries => { closingVisible = entries[0].isIntersecting; paintBar(); }).observe(closing);
  }
})();
