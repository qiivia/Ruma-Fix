class OrderProgress extends HTMLElement {
  connectedCallback() {
    if (this.hasChildNodes()) return;

    const reviewPath = this.dataset.review;
    let index = Math.max(0, Math.min(5, (Number(this.dataset.stage) || 3) - 1));
    this.innerHTML = `
      <section class="order-progress" aria-label="Progres pesanan">
        <div class="order-progress__scene"></div>
        <div class="order-progress__caption" aria-live="polite" aria-atomic="true">
          <span class="order-progress__count"></span>
          <strong></strong>
        </div>
        ${reviewPath ? `
          <ol class="order-progress__steps" aria-label="Enam tahap pesanan">
            ${orderProgressStages.map((stage, i) => `<li><button type="button"><span>${i + 1}</span>${stage.label}</button></li>`).join('')}
          </ol>
          <div class="order-progress__actions">
            <button type="button" class="order-progress__pause">Jeda animasi</button>
            <button type="button" class="order-progress__next"></button>
          </div>
        ` : ''}
      </section>`;

    const scene = this.querySelector('.order-progress__scene');
    const caption = this.querySelector('.order-progress__caption');
    const buttons = [...this.querySelectorAll('.order-progress__steps button')];
    const next = this.querySelector('.order-progress__next');

    const showStage = (i) => {
      const previous = index;
      index = i;
      const stage = orderProgressStages[i];
      scene.innerHTML = stage.svg;
      caption.querySelector('span').textContent = `Tahap ${i + 1} dari 6 · ${stage.label}`;
      caption.querySelector('strong').textContent = stage.status;
      if (!reviewPath) return;
      buttons.forEach((button, position) => {
        const step = button.parentElement;
        const advances = position > previous && position <= i;
        const delay = advances ? (position - previous - 1) * 360 : 0;
        step.style.setProperty('--link-delay', `${delay}ms`);
        step.style.setProperty('--circle-delay', `${advances ? delay + 360 : 0}ms`);
        step.classList.toggle('has-progress', position > 0 && position <= i);
        button.classList.toggle('is-complete', position < i);
        if (position === i) button.setAttribute('aria-current', 'step');
        else button.removeAttribute('aria-current');
      });
      next.textContent = i === 5 ? 'Beri ulasan' : 'Lihat tahap berikutnya';
    };

    if (reviewPath) {
      buttons.forEach((button, i) => button.addEventListener('click', () => showStage(i)));
      next.addEventListener('click', () => {
        if (index === 5) openScreen(reviewPath);
        else showStage(index + 1);
      });
      const pause = this.querySelector('.order-progress__pause');
      pause.addEventListener('click', () => {
        const paused = scene.classList.toggle('is-paused');
        pause.textContent = paused ? 'Lanjutkan animasi' : 'Jeda animasi';
      });
    }
    showStage(index);
  }
}

customElements.define('order-progress', OrderProgress);
