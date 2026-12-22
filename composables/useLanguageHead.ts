/**
 * The page's language on <html>. With seo, also what search engines and link
 * previews need: the canonical address, the same page in the other languages
 * (hreflang), og:url and og:locale. The error page takes the language alone.
 */
export function useLanguageHead({ seo }: { seo: boolean }): void {
  const localeHead = useLocaleHead({ seo })
  useHead(() => ({
    htmlAttrs: { lang: localeHead.value.htmlAttrs.lang },
    link: seo ? localeHead.value.link : [],
    meta: seo ? localeHead.value.meta : [],
  }))
}
