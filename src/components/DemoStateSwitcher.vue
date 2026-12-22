<script setup lang="ts">
import {
  demoStates,
  processingStatusMetadata,
} from '../lib/orderScenarios';
import type { DemoState } from '../types/order';

defineProps<{ selectedState: DemoState }>();
const emit = defineEmits<{ change: [state: DemoState] }>();

function handleChange(event: Event): void {
  const value = (event.target as HTMLSelectElement).value;
  const state = demoStates.find((demoState) => demoState === value);

  if (state) {
    emit('change', state);
  }
}
</script>

<template>
  <section class="demo-switcher" aria-labelledby="demo-title">
    <h2 id="demo-title">Проверка состояний</h2>
    <div class="demo-control">
      <label for="demo-state">Демо-состояние</label>
      <select
        id="demo-state"
        :value="selectedState"
        @change="handleChange"
      >
        <option
          v-for="state in demoStates"
          :key="state"
          :value="state"
        >
          {{ processingStatusMetadata[state].label }}
        </option>
      </select>
    </div>
    <p class="secondary-note">
      Переключатель только меняет учебное представление заявки в браузере.
    </p>
  </section>
</template>
