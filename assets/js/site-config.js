/* ==========================================================================
   KIA — contact details, defined once.
   --------------------------------------------------------------------------
   The values below are the studio's demo details. Replace them with the real
   ones here and nothing else has to change: every page (FA and EN, header,
   footer, contact page, project form, social links and the map button) reads
   from this object through the [data-site] hooks in assets/js/main.js.
   ========================================================================== */
window.KIA_SITE = {
  email: "studio@kia.studio",
  phoneDisplay: "۰۲۱-۸۸۰۰۰۰۰۰",
  phoneDisplayEn: "021-88000000",
  phoneHref: "tel:+982188000000",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Valiasr+Street+Saei+Park+Tehran",

  /* The three accounts shown in the footer and on the contact page. */
  social: [
    {
      key: "instagram",
      label: "instagram.com/kia.studio",
      url: "https://instagram.com/kia.studio",
    },
    {
      key: "linkedin",
      label: "linkedin.com/company/kia-studio",
      url: "https://linkedin.com/company/kia-studio",
    },
    {
      key: "behance",
      label: "behance.net/kiastudio",
      url: "https://behance.net/kiastudio",
    },
  ],

  fa: {
    address: "تهران، خیابان ولیعصر، بالاتر از پارک ساعی، طبقه چهارم",
    addressShort: "تهران، ولیعصر، بالاتر از پارک ساعی، طبقه چهارم",
    hours: "شنبه تا چهارشنبه، ۹ تا ۱۸",
  },
  en: {
    address: "4th floor, Valiasr St., above Saei Park, Tehran",
    addressShort: "4th floor, Valiasr St., above Saei Park, Tehran",
    hours: "Saturday to Wednesday, 9:00–18:00",
  },
};
