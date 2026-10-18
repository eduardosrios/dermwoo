/* Stage 04H — raster-symbol Dermwoo lockup in the header. */
(() => {
  const lockup = '<img class="dermwoo-brand__symbol" src="assets/images/dewy-skin-portrait.jpg" alt=""><span class="dermwoo-brand__text">Dermwoo</span>';
  document.querySelectorAll('.brand-mark,.sticky-header__brand').forEach((brand) => {
    brand.classList.add('dermwoo-brand');
    brand.innerHTML = lockup;
  });
})();
