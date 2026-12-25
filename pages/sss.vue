<script setup lang="ts">
usePageSeo({
  title: 'Sıkça Sorulan Sorular',
  description: 'Alışveriş, güvenli ödeme, kargo, iade ve hesap kullanımı hakkında sıkça sorulan sorular.',
})

const links = [{ label: 'Ana sayfa', to: '/' }]

const groups = [
  {
    title: 'Alışveriş ve sepet',
    items: [
      {
        question: 'Her ilanı sepete ekleyebilir miyim?',
        answer:
          'Güvenli ödeme veya elden teslimde kartla ödeme destekleyen ilanlar sepete eklenebilir. Araç gibi yüksek tutarlı ilanlarda ödeme siteden alınmaz; satıcı bilgisi üzerinden doğrudan görüşülür.',
      },
      {
        question: 'İkinci el ürünlerde neden tek stok görünüyor?',
        answer:
          'Kullanılmış ürünler tek parça olduğundan stok 1 adettir. Kutusu açılmamış sıfır ilanlarda satıcı birden fazla adet sunabilir.',
      },
      {
        question: 'Sepetim tarayıcıyı kapatınca silinir mi?',
        answer:
          'Hayır. Sepetindeki ve favorilerindeki ilanlar tarayıcında saklanır, sayfayı yeniden açtığında güncel fiyat ve stok bilgisiyle tazelenir.',
      },
    ],
  },
  {
    title: 'Ödeme ve kargo',
    items: [
      {
        question: 'Güvenli ödeme nasıl işler?',
        answer:
          'Ödeme tutarı sen ürünü teslim alıp ilan açıklamasına uygunluğunu onaylayana kadar korumada bekler. Onay verdikten sonra tutar satıcıya aktarılır.',
      },
      {
        question: 'Kart bilgilerim kaydediliyor mu?',
        answer:
          'Hayır. Ödeme adımı eğitim amaçlı bir simülasyondur; kart numarası ve güvenlik kodu hiçbir sunucuya gönderilmez, siparişe yalnız kartın son 4 hanesi yazılır.',
      },
      {
        question: 'Kargo ücreti ne zaman ücretsiz olur?',
        answer:
          'Sepetindeki tüm ilanlarda "Ücretsiz kargo" etiketi varsa standart kargo ücretsizdir. Ayrıca teslimat adımında ücretsiz elden teslim seçeneğini de tercih edebilirsin.',
      },
    ],
  },
  {
    title: 'İade ve destek',
    items: [
      {
        question: 'Ürün anlatıldığı gibi çıkmazsa ne yapmalıyım?',
        answer:
          'Teslimatı onaylamadan önce 3 iş günü içinde iade talebi açabilirsin. Ayrıntılı süreç için İade ve Değişim Koşulları sayfasına göz atabilirsin.',
      },
      {
        question: 'Destek ekibine nasıl ulaşabilirim?',
        answer:
          'İletişim sayfasındaki form üzerinden konunu seçip mesajını iletebilirsin.',
      },
    ],
  },
]
</script>

<template>
  <div class="faq-page">
    <BreadcrumbNav :links="links" current="Sıkça Sorulan Sorular" />

    <header class="head">
      <SectionTitle :level="1">Sıkça Sorulan Sorular</SectionTitle>
      <p>Alışveriş, ödeme, kargo ve iade süreçleriyle ilgili merak ettiklerin.</p>
    </header>

    <section v-for="(group, gIndex) in groups" :key="group.title" class="group">
      <SectionTitle :level="2">{{ group.title }}</SectionTitle>
      <div class="list">
        <FaqItem
          v-for="(item, iIndex) in group.items"
          :key="item.question"
          :question="item.question"
          :answer="item.answer"
          :open="gIndex === 0 && iIndex === 0"
        />
      </div>
    </section>

    <div class="help-box">
      <div>
        <SectionTitle :level="3">Aradığın cevabı bulamadın mı?</SectionTitle>
        <p>İletişim formundan bize yazabilir veya iade koşullarını inceleyebilirsin.</p>
      </div>
      <div class="actions">
        <BaseButton to="/iletisim">İletişime geç</BaseButton>
        <BaseButton to="/iade" variant="outline">İade koşulları</BaseButton>
      </div>
    </div>
  </div>
</template>

<style scoped>
.faq-page {
  display: grid;
  gap: 24px;
}

.head {
  display: grid;
  gap: 6px;
}

.head p {
  color: var(--muted);
}

.group {
  display: grid;
  gap: 12px;
}

.list {
  display: grid;
  gap: 10px;
}

.help-box {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 22px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--primary-soft);
}

.help-box p {
  margin-top: 4px;
  color: var(--muted);
  font-size: 14px;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
</style>
