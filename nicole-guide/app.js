(() => {
  'use strict';

  const PREVIEW_URL = 'https://lqmccoy.github.io/wgc-promotion-review/nicole-guide/';
  const TICKET_URL = 'https://www.blumenthalarts.org/events/detail/nicole-henry';
  const toast = document.getElementById('toast');
  let toastTimer;

  function announce(message) {
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 3500);
  }

  // Native dialogs provide focus trapping. Every close path returns to the opener.
  const openers = new WeakMap();
  function openDialog(dialog, opener) {
    openers.set(dialog, opener);
    dialog.showModal();
  }
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.querySelectorAll('[data-close]').forEach(button => {
      button.addEventListener('click', () => dialog.close());
    });
    dialog.addEventListener('close', () => openers.get(dialog)?.focus());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
  });

  const shareDialog = document.getElementById('share-dialog');
  const shareInput = document.getElementById('share-url');
  document.querySelectorAll('[data-share]').forEach(button => {
    button.addEventListener('click', () => {
      shareInput.value = PREVIEW_URL;
      openDialog(shareDialog, button);
      shareInput.focus();
      shareInput.select();
    });
  });
  document.getElementById('share-copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(shareInput.value);
      announce('Guide link copied.');
    } catch {
      shareInput.focus();
      shareInput.select();
      announce('Link selected. Use Copy to share it.');
    }
  });

  // RFC 5545 TEXT values escape commas, semicolons, backslashes and newlines.
  function calendarText(value) {
    return value.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n')
      .replace(/;/g, '\\;').replace(/,/g, '\\,');
  }
  document.querySelectorAll('[data-calendar]').forEach(button => {
    button.addEventListener('click', () => {
      const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//WGC//Guide Preview//EN',
        'CALSCALE:GREGORIAN',
        'BEGIN:VEVENT',
        'UID:nicole-henry-20261226@whatsgoodcharlotte.com',
        `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`,
        'DTSTART:20261227T010000Z',
        'SUMMARY:Nicole Henry at Booth Playhouse',
        `LOCATION:${calendarText('Booth Playhouse, 130 N. Tryon Street, Charlotte NC')}`,
        'DESCRIPTION:8 PM Eastern. Confirm details on the official ticket page.',
        `URL:${TICKET_URL}`,
        'END:VEVENT',
        'END:VCALENDAR',
        ''
      ];
      const url = URL.createObjectURL(new Blob([lines.join('\r\n')], {
        type: 'text/calendar;charset=utf-8'
      }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Nicole-Henry-December-26.ics';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      announce('Calendar file downloaded. Show starts at 8 PM Eastern.');
    });
  });

  const placementDialog = document.getElementById('placement-dialog');
  const placements = {
    sponsor: {
      title: 'A sponsor for the whole guide.',
      paragraphs: [
        'A clearly labeled brand placement after the reader has seen the event, date and ticket destination.',
        'An approved logo, one short message and a brand destination can replace this placeholder under an agreed sponsorship scope.',
        'Sample only. No brand, fee, publication period, reach promise or advertising booking is implied. This review does not submit an inquiry.'
      ]
    },
    spotlight: {
      title: 'A useful business feature.',
      paragraphs: [
        'A dedicated photo, short feature and menu or reservation link beside the relevant part of the reader’s plan.',
        'The editorial dinner recommendation is retained separately. Sea Grill appears because it was already in Natalie’s guide, not because a sponsor agreement exists.',
        'Sample paid-feature layout. No paid partnership, fee, audience promise or booking is represented.'
      ]
    }
  };
  document.querySelectorAll('[data-note]').forEach(button => {
    button.addEventListener('click', () => {
      const placement = placements[button.dataset.note];
      document.getElementById('dialog-title').textContent = placement.title;
      const body = document.getElementById('dialog-body');
      body.replaceChildren(...placement.paragraphs.map((text, index) => {
        const paragraph = document.createElement('p');
        paragraph.textContent = text;
        if (index === placement.paragraphs.length - 1) paragraph.className = 'dialogsample';
        return paragraph;
      }));
      openDialog(placementDialog, button);
    });
  });

  // No fixed bar obscures the first-screen call to action.
  const bar = document.querySelector('.mobilebar');
  const intro = document.querySelector('.eventintro');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      const entry = entries[0];
      bar.hidden = entry.isIntersecting || entry.boundingClientRect.top > 0;
    }).observe(intro);
  }
})();
