<script setup lang="ts">
const SITE_URL = "https://ionutnechita.ro";
const title = "Politica de confidențialitate";
const description =
  "Ce date prelucrează site-ul ionutnechita.ro: autentificare prin Clerk, Cloudflare, preferința de temă și contactul prin e-mail.";

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogType: "website",
  ogUrl: `${SITE_URL}/confidentialitate`,
  ogLocale: "ro_RO",
});

useHead({ link: [{ rel: "canonical", href: `${SITE_URL}/confidentialitate` }] });
</script>

<template>
  <div class="bg-site text-site-fg">
    <article class="mx-auto max-w-3xl px-6 py-16">
      <h1 class="mb-6 text-3xl font-bold tracking-tight text-site-strong">
        Politica de confidențialitate
      </h1>
      <p class="mb-8">
        Pagina descrie pe scurt ce se întâmplă cu datele tale când folosești
        ionutnechita.ro. Site-ul nu conține reclame și nu include instrumente
        de analiză a vizitatorilor.
      </p>

      <section class="mb-8">
        <h2 class="mb-2 text-xl font-semibold text-site-strong">Autentificarea</h2>
        <p>
          Paginile publice se pot vedea fără cont și nu încarcă nimic de la
          serviciul de autentificare. Când deschizi pagina de autentificare sau
          pe cea a contului, ori dacă ești deja autentificat, se încarcă
          serviciul Clerk. Clerk
          prelucrează datele contului (de exemplu adresa de e-mail) și
          folosește cookie-uri de sesiune pentru a te ține autentificat. Browserul
          poate păstra și starea barei laterale (deschisă sau închisă).
        </p>
      </section>

      <section class="mb-8">
        <h2 class="mb-2 text-xl font-semibold text-site-strong">Cloudflare</h2>
        <p>
          Site-ul este servit prin Cloudflare, care primește cererile
          browserului tău înaintea serverului nostru. Cloudflare poate procesa
          date tehnice ale conexiunii, cum ar fi adresa IP, pentru livrare și
          protecție.
        </p>
      </section>

      <section class="mb-8">
        <h2 class="mb-2 text-xl font-semibold text-site-strong">Tema site-ului</h2>
        <p>
          Alegerea temei (întunecată sau luminoasă) este salvată doar în
          browserul tău, în localStorage, sub cheia „darkMode”. Nu este trimisă
          către niciun server și o poți șterge oricând din setările
          browserului.
        </p>
      </section>

      <section class="mb-8">
        <h2 class="mb-2 text-xl font-semibold text-site-strong">Contactul</h2>
        <p>
          Formularul din secțiunea de contact nu trimite datele către site:
          deschide aplicația ta de e-mail cu mesajul completat, iar tu decizi
          dacă îl trimiți. Mesajul ajunge la mine prin furnizorul tău de
          e-mail.
        </p>
      </section>

      <section class="mb-8">
        <h2 class="mb-2 text-xl font-semibold text-site-strong">Drepturile tale</h2>
        <p>
          Poți cere accesul la datele tale, corectarea sau ștergerea lor,
          scriindu-mi la adresa din secțiunea de contact.
        </p>
      </section>

      <NuxtLink to="/" class="font-medium text-site-accent underline-offset-4 hover:underline">
        Înapoi la pagina principală
      </NuxtLink>
    </article>
  </div>
</template>
