(() => {
  const body = document.body;
  const embedded = window.frameElement?.hasAttribute('data-radio-pane');
  if (embedded) {
    body.setAttribute('data-radio-embedded', '');
    return;
  }
  const owner = body.dataset.radioPage;
  if (!owner || window.parent !== window) return;
  const radio = location.origin;
  const club = 'https://bashgah.ibboabdoli.com';
  const footer = document.querySelector('.radio-footer');
  const main = document.querySelector('main');
  const header = document.querySelector('.radio-account-header');
  const ownerAudio = document.getElementById('audio');
  const ownerMini = footer.querySelector('.mini,.mini-player');

  function route(url) {
    if (url.origin === radio) {
      if (/^\/v2(?:\/index\.html|\/)?$/u.test(url.pathname)) {
        if (!['','#home','#archive','#episodes','#install'].includes(url.hash)) return null;
        return { url, kind:'home', tab:['#archive','#episodes'].includes(url.hash)?'programs':'home' };
      }
      if (/^\/v2\/music-library(?:\/index\.html|\/)?$/u.test(url.pathname) && !url.hash) {
        const params=url.searchParams;
        const search=params.get('view')==='search' && !['all','genre','mood'].some(key=>params.has(key));
        return { url, kind:'library', tab:search?'search':'library' };
      }
    }
    if (url.origin === club && /^\/v2\/(?:club-profile|club-login|radio-club)(?:\.html|\/)?$/u.test(url.pathname)) {
      return { url, kind:'account' };
    }
    return null;
  }

  const remote = document.createElement('div');
  remote.className = 'radio-linked-player';
  remote.hidden = true;
  const remoteInfo = document.createElement('button');
  remoteInfo.type = 'button';
  remoteInfo.className = 'radio-linked-info';
  remoteInfo.setAttribute('aria-label','باز کردن پلیر کامل');
  const remoteTitle = document.createElement('strong');
  const remoteStatus = document.createElement('small');
  remoteInfo.append(remoteTitle,remoteStatus);
  const remoteToggle = document.createElement('button');
  remoteToggle.type = 'button';
  remoteToggle.className = 'radio-linked-toggle';
  remote.append(remoteInfo,remoteToggle);
  footer.prepend(remote);

  let pane, frame, frameDocument, desiredPane, playing = ownerAudio, accountDialog, accountFrame;
  let visiblePane = false;

  function syncRemote() {
    const mirrored = playing !== ownerAudio && Boolean(frameDocument);
    ownerMini.classList.toggle('radio-hide-owner-mini',mirrored);
    remote.hidden = !mirrored;
    if (!mirrored) return;
    remoteTitle.textContent = frameDocument.querySelector('#now,#mini-title')?.textContent || 'رادیو آوا و نوا';
    remoteStatus.textContent = frameDocument.querySelector('#state,#mini-artist')?.textContent || '';
    remoteToggle.textContent = playing.paused?'▶':'Ⅱ';
    remoteToggle.setAttribute('aria-label',playing.paused?'پخش':'مکث');
  }

  function followAudio(audio) {
    audio.addEventListener('play',()=>{
      if (playing!==audio) playing.pause();
      playing=audio;
      syncRemote();
    });
    for (const event of ['playing','pause','ended','error']) audio.addEventListener(event,syncRemote);
  }
  followAudio(ownerAudio);

  function applyNativeRoute(destination,targetWindow) {
    if (targetWindow.location.href!==destination.url.href) {
      targetWindow.history.replaceState(null,'',destination.url.href);
    }
    targetWindow.dispatchEvent(new targetWindow.Event('ava-radio-route'));
  }

  function updateHeight() {
    const rect = footer.getBoundingClientRect();
    body.style.setProperty('--radio-route-footer',Math.ceil(window.innerHeight - rect.top)+'px');
  }
  if ('ResizeObserver' in window) new ResizeObserver(updateHeight).observe(footer);
  window.addEventListener('resize',updateHeight);
  window.visualViewport?.addEventListener('resize',updateHeight);

  function createPane(destination) {
    pane = document.createElement('section');
    pane.className = 'radio-route-pane';
    frame = document.createElement('iframe');
    frame.setAttribute('data-radio-pane','');
    frame.title = 'صفحهٔ رادیو';
    frame.src = destination.url.href;
    frame.addEventListener('load',()=>{
      frameDocument = frame.contentDocument;
      if (!frameDocument || !desiredPane) return;
      frameDocument.body.setAttribute('data-radio-embedded','');
      frameDocument.addEventListener('click',followLink,true);
      const audio=frameDocument.getElementById('audio');
      if (audio) followAudio(audio);
      applyNativeRoute(desiredPane,frame.contentWindow);
      syncRemote();
    });
    pane.append(frame);
    body.append(pane);
  }

  function syncNavigation(destination) {
    for (const link of footer.querySelectorAll('.radio-nav a[href]')) {
      if (route(new URL(link.href))?.tab===destination.tab) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
  }

  function showPage(destination,push=false) {
    if (push && destination.url.href!==location.href) history.pushState(null,'',destination.url.href);
    visiblePane=destination.kind!==owner;
    body.toggleAttribute('data-radio-route',visiblePane);
    main.inert=header.inert=visiblePane;
    if (visiblePane) {
      desiredPane=destination;
      if (!pane) createPane(destination);
      if (frameDocument) {
        applyNativeRoute(destination,frame.contentWindow);
        frame.contentWindow.scrollTo(0,0);
      }
      updateHeight();
    } else {
      applyNativeRoute(destination,window);
      window.scrollTo(0,0);
    }
    if (pane) {
      pane.toggleAttribute('data-visible',visiblePane);
      pane.inert=!visiblePane;
    }
    syncNavigation(destination);
  }

  function showAccount(destination,push=false) {
    if (push) history.pushState({avaRadioAccount:destination.url.href},'',location.href);
    if (!accountDialog) {
      accountDialog=document.createElement('dialog');
      accountDialog.className='radio-account-dialog';
      accountDialog.setAttribute('aria-labelledby','radio-account-dialog-title');
      const tools=document.createElement('div');
      tools.className='radio-account-dialog-tools';
      const title=document.createElement('strong');
      title.id='radio-account-dialog-title';
      title.textContent='حساب من';
      const close=document.createElement('button');
      close.type='button';
      close.textContent='بستن';
      close.autofocus=true;
      close.addEventListener('click',()=>accountDialog.close());
      accountDialog.addEventListener('close',()=>{
        if (history.state?.avaRadioAccount) history.back();
      });
      tools.append(title,close);
      accountFrame=document.createElement('iframe');
      accountFrame.title='حساب باشگاه شنوندگان';
      accountDialog.append(tools,accountFrame);
      body.append(accountDialog);
    }
    if (accountFrame.src!==destination.url.href) accountFrame.src=destination.url.href;
    if (!accountDialog.open) accountDialog.showModal();
  }

  function followLink(event) {
    if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link=event.target.closest?.('a[href]');
    if (!link || link.hasAttribute('download') || link.target && link.target!=='_self') return;
    const url=new URL(link.href);
    const destination=route(url);
    if (!destination && event.currentTarget!==document && url.protocol==='https:' &&
        (url.origin!==radio || url.pathname!==frameDocument.location.pathname)) {
      link.target='_blank';
      link.relList.add('noopener');
      return;
    }
    if (!destination || (!ownerAudio.getAttribute('src') && playing===ownerAudio && !visiblePane)) return;
    if (destination.kind===owner && !visiblePane && playing===ownerAudio) return;
    event.preventDefault();
    const menu=link.closest('.radio-user-menu');
    if (menu) menu.open=false;
    if (destination.kind==='account') showAccount(destination,true);
    else showPage(destination,true);
  }

  document.addEventListener('click',followLink,true);
  window.addEventListener('popstate',()=>{
    const account=history.state?.avaRadioAccount;
    if (account) {
      const destination=route(new URL(account));
      if (destination?.kind==='account') showAccount(destination);
      return;
    }
    if (accountDialog?.open) accountDialog.close();
    const destination=route(new URL(location.href));
    if (destination && destination.kind!=='account' && (pane || destination.kind!==owner)) showPage(destination);
  });
  remoteToggle.addEventListener('click',()=>{
    if (playing.paused) void playing.play().catch(()=>{});
    else playing.pause();
  });
  remoteInfo.addEventListener('click',()=>{
    const destination=route(new URL(frame.contentWindow.location.href));
    if (destination && !accountDialog?.open) showPage(destination,true);
    frameDocument.querySelector('#open-player,.open-player')?.click();
  });
})();
