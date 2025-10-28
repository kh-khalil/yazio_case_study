<script setup lang="ts">
import { defineEmits, defineProps } from 'vue'

type Option = { label: string; value: string }

const props = defineProps<{
  title?: string // check optional
  question?: string
  options?: Option[]
  modelValue?: string | undefined
  name?: string // check optional
}>()

const emit = defineEmits<{ (e: 'update:modelValue', v: string): void }>()

function onSelect(v: string) {
  emit('update:modelValue', v)
}
</script>

<template>
  <div class="step-component">
    <h3 v-if="props.title">{{ props.title }}</h3>
    <p v-if="props.question">{{ props.question }}</p>

    <div v-if="props.options?.length" class="step-options">
      <label v-for="opt in props.options" :key="opt.value">
        <input
          type="radio"
          :name="props.name"
          :value="opt.value"
          :checked="props.modelValue === opt.value"
          @change="onSelect(opt.value)"
        />
        {{ opt.label }}
      </label>
    </div>
  </div>
</template>

<style scoped>
.step-component {
  min-height: 8rem;
}
.step-options {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-top: 0.5rem;
}
</style>
