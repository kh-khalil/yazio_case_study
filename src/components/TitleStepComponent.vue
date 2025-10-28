<script setup lang="ts">
import { defineProps } from 'vue'

const props = defineProps<{ title?: string }>()
</script>

<template>
  <div v-if="title" class="title-step">
    <h3>{{ title }}</h3>
  </div>
</template>

<style scoped>
.title-step {
  min-height: 6rem;
  display: flex;
  align-items: center;
}
.title-step h3 {
  margin: 0;
}
</style>
