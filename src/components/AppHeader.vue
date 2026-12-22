<script setup lang="ts">
defineProps<{ showNavigation: boolean }>();
</script>

<template>
  <header class="application-header">
    <div class="application-header__inner">
      <div class="brand" aria-label="ДемоСнаб, B2B-поставки">
        <svg
          class="brand-mark"
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
        >
          <path d="M5 7h14v14H5z" fill="currentColor" />
          <path d="M21 7h14v14H21z" fill="currentColor" opacity=".45" />
          <path d="M5 23h14v10H5z" fill="currentColor" opacity=".45" />
          <path d="m21 33 7-10 7 10z" fill="#0f8b8f" />
        </svg>
        <div>
          <strong class="brand-name">ДемоСнаб</strong>
          <span class="brand-subtitle">B2B-поставки</span>
        </div>
      </div>

      <nav v-if="showNavigation" aria-label="Разделы заявки">
        <ul class="header-nav">
          <li><a href="#overview">Обзор</a></li>
          <li><a href="#positions">Позиции</a></li>
          <li><a href="#payer">Реквизиты</a></li>
        </ul>
      </nav>
    </div>
  </header>
</template>
