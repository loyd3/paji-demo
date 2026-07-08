<script setup>
defineProps({
  tip: { type: String, required: true },
  compact: { type: Boolean, default: false },
});
</script>

<template>
  <div class="mascot-guide" :class="{ compact }">
    <div class="mascot-avatar" aria-hidden="true">
      <svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
        <circle cx="40" cy="40" r="38" fill="#2d1f4e" stroke="#a78bfa" stroke-width="2" />
        <ellipse cx="40" cy="48" rx="22" ry="18" fill="#fde68a" />
        <circle cx="30" cy="38" r="5" fill="#1e1b4b" />
        <circle cx="50" cy="38" r="5" fill="#1e1b4b" />
        <circle cx="31" cy="37" r="2" fill="#fff" />
        <circle cx="51" cy="37" r="2" fill="#fff" />
        <path d="M32 52 Q40 58 48 52" stroke="#e11d48" stroke-width="2" fill="none" stroke-linecap="round" />
        <path d="M18 28 Q24 12 34 22" stroke="#a78bfa" stroke-width="4" fill="none" stroke-linecap="round" />
        <path d="M62 28 Q56 12 46 22" stroke="#a78bfa" stroke-width="4" fill="none" stroke-linecap="round" />
      </svg>
    </div>
    <div class="mascot-bubble">
      <span class="mascot-tag">看板娘</span>
      {{ tip }}
    </div>
  </div>
</template>
