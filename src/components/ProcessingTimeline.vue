<script setup lang="ts">
import { computed } from 'vue';
import {
  getProcessingTimeline,
  processingStatusMetadata,
  type ProcessingStepState,
} from '../lib/orderScenarios';
import type { ProcessingStatus } from '../types/order';

const props = defineProps<{
  currentStatus: ProcessingStatus;
  hasPendingItems: boolean;
  invoiceAvailable: boolean;
  processingNote: string;
}>();
const steps = computed(() =>
  getProcessingTimeline(props.currentStatus, props.hasPendingItems),
);
const statusMetadata = computed(
  () => processingStatusMetadata[props.currentStatus],
);

const stepStateLabels: Record<ProcessingStepState, string> = {
  complete: 'Завершено',
  current: 'Текущий этап',
  upcoming: 'Предстоящий этап',
};
</script>

<template>
  <section class="processing-section" aria-labelledby="processing-title">
    <div class="status-badges">
      <span class="status-badge status-badge--current">Текущий статус</span>
      <span v-if="invoiceAvailable" class="status-badge status-badge--ready">
        Счёт доступен
      </span>
    </div>
    <h2 id="processing-title">{{ statusMetadata.label }}</h2>
    <p class="processing-note">{{ processingNote }}</p>

    <div class="next-step">
      <h3>Что дальше</h3>
      <p>{{ statusMetadata.buyerAction }}</p>
    </div>

    <div class="timeline-block">
      <h3 id="timeline-title">Этапы обработки</h3>
      <ol class="processing-timeline" aria-labelledby="timeline-title">
        <li
          v-for="step in steps"
          :key="step.status"
          class="timeline-step"
          :class="step.state"
          :aria-current="step.state === 'current' ? 'step' : undefined"
        >
          <span>{{ step.label }}</span>
          <span class="timeline-state">
            {{
              step.status === 'invoice_ready' && step.state === 'complete'
                ? 'Счёт доступен'
                : stepStateLabels[step.state]
            }}
          </span>
        </li>
      </ol>
    </div>
  </section>
</template>
