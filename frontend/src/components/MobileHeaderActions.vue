<script setup>
import { ref } from 'vue';

const open = ref(false);

function close() {
  open.value = false;
}

defineExpose({ close });
</script>

<template>
  <div class="mobile-header-actions">
    <slot />
    <button
      type="button"
      class="btn btn-ghost btn-icon"
      aria-label="更多操作"
      @click="open = !open"
    >
      ⋯
    </button>

    <Teleport to="body">
      <Transition name="sheet">
        <div v-if="open" class="mobile-menu-backdrop" @click="close">
          <div class="mobile-menu-sheet" @click.stop>
            <div class="mobile-menu-handle" aria-hidden="true" />
            <slot name="menu" :close="close" />
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
