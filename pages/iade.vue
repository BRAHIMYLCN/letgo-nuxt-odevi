<script setup lang="ts">
usePageSeo({
  title: 'İade ve Değişim Koşulları',
  description: 'Güvenli ödemeli siparişlerde iade süresi, kontrol adımları ve istisnalar.',
})

const links = [{ label: 'Ana sayfa', to: '/' }]

const steps = [
  {
    step: '1',
    title: 'Ürünü teslim al ve kontrol et',
    text: 'Kargo eline ulaştığında ürünü ilan fotoğrafı ve açıklamasıyla karşılaştır.',
  },
  {
    step: '2',
    title: '3 iş günü içinde bildirim yap',
    text: 'Ürün anlatıldığı gibi değilse teslimatı onaylamadan önce destek formundan iade başlat.',
  },
  {
    step: '3',
    title: 'Ürünü satıcıya geri gönder',
    text: 'Ürün aynı paketleme özeniyle satıcıya ulaştığında ödeme iadesi tamamlanır.',
  },
]
</script>

<template>
  <article class="doc-page">
    <BreadcrumbNav :links="links" current="İade ve Değişim Koşulları" />

    <header class="head">
      <SectionTitle :level="1">İade ve Değişim Koşulları</SectionTitle>
      <p>Güvenli ödeme kapsamındaki alışverişlerde alıcıyı ve satıcıyı koruyan kurallar.</p>
    </header>

    <section class="steps">
      <div v-for="item in steps" :key="item.step" class="step-card">
        <span class="num">{{ item.step }}</span>
        <SectionTitle :level="3">{{ item.title }}</SectionTitle>
        <p>{{ item.text }}</p>
      </div>
    </section>

    <section class="block">
      <SectionTitle :level="2">Hangi durumlarda iade geçerlidir?</SectionTitle>
      <ul class="rules">
        <li>Ürünün ilanda belirtilmeyen bir arıza, kırık veya eksik parçayla gelmesi.</li>
        <li>İlandaki marka, model veya varyant bilgisinden farklı bir ürün gönderilmesi.</li>
        <li>Kargo sırasında hasar görerek teslim edilmesi (tutanak tutulması önerilir).</li>
      </ul>
    </section>

    <section class="block">
      <SectionTitle :level="2">Elden teslim ve araç ilanları</SectionTitle>
      <p>
        Araç gibi siteden ödeme alınmayan veya elden teslimle tamamlanan alışverişlerde ürün
        yerinde kontrol edilerek teslim alınır; bu işlemler platformun güvenli ödeme iade kapsamı
        dışındadır. İkinci el ürünlerde stok tek parça olduğundan birebir değişim yerine ücret iadesi
        uygulanır.
      </p>
    </section>

    <div class="foot">
      <BaseButton to="/sss" variant="outline">SSS sayfasına git</BaseButton>
      <BaseButton to="/iletisim">Destek talebi aç</BaseButton>
    </div>
  </article>
</template>

<style scoped>
.doc-page {
  display: grid;
  gap: 20px;
  max-width: 900px;
}

.head {
  display: grid;
  gap: 6px;
}

.head p {
  color: var(--muted);
}

.steps {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.step-card {
  display: grid;
  align-content: start;
  gap: 8px;
  padding: 18px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.step-card p {
  color: var(--muted);
  font-size: 14px;
}

.num {
  display: inline-grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--primary);
  color: #fff;
  font-size: 14px;
  font-weight: 700;
}

.block {
  display: grid;
  gap: 10px;
  padding: 20px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--muted);
  line-height: 1.65;
}

.rules {
  display: grid;
  gap: 8px;
  padding-left: 18px;
  list-style: disc;
}

.foot {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

@media (max-width: 900px) {
  .steps {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
