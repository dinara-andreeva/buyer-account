<script setup lang="ts">
import { computed } from 'vue';
import {
  getProcessingTimeline,
  type ProcessingStepState,
} from '../lib/orderScenarios';
import type { ProcessingStatus } from '../types/order';

const props = defineProps<{ currentStatus: ProcessingStatus }>();
const steps = computed(() => getProcessingTimeline(props.currentStatus));

const stepStateLabels: Record<ProcessingStepState, string> = {
  complete: 'Завершено',
  current: 'Текущий этап',
  upcoming: 'Предстоящий этап',
};
</script>

<template>
  <section aria-labelledby="timeline-title">
    <h2 id="timeline-title">Этапы обработки</h2>
    <ol class="processing-timeline">
      <li
        v-for="step in steps"
        :key="step.status"
        class="timeline-step"
        :class="step.state"
        :aria-current="step.state === 'current' ? 'step' : undefined"
      >
        <span>{{ step.label }}</span>
        <span class="timeline-state">{{ stepStateLabels[step.state] }}</span>
      </li>
    </ol>
  </section>
</template>
