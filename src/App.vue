<script setup lang="ts">
import { ref, watch } from 'vue'
import WelcomeBackFlow from './components/WelcomeBackFlow.vue'
import variants from './config/variants.json'

const selectedVariant = ref(localStorage.getItem('forced_variant') || 'A')

watch(selectedVariant, (v) => {
  localStorage.setItem('forced_variant', v)
  window.location.reload()
})
</script>

<template>
  <header>
    <div class="banner" role="banner">
      <label for="variant-select">Select Variant</label>
      <select id="variant-select" v-model="selectedVariant" aria-label="Select Variant">
        <option v-for="v in variants" :key="v" :value="v">
          <span v-if="v === 'A'"> Generic approach </span>
          <span v-else> Personalized approach </span>
        </option>
      </select>
    </div>
  </header>
  <main>
    <WelcomeBackFlow />
  </main>
</template>

<style scoped>
.banner {
  display: flex;
  justify-content: end;
  gap: 0.5rem;
  align-items: center;
  > select {
    padding: 0.25rem;
  }
}
main {
  font-family: system-ui, sans-serif;
  padding: 2rem;
}
</style>
