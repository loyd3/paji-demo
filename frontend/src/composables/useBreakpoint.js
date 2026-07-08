import { onBeforeUnmount, onMounted, ref } from 'vue';

const MOBILE_MQ = '(max-width: 900px)';
const NARROW_MQ = '(max-width: 480px)';

export function useBreakpoint() {
  const isMobile = ref(false);
  const isNarrow = ref(false);

  let mobileMq;
  let narrowMq;

  function sync() {
    isMobile.value = mobileMq?.matches ?? false;
    isNarrow.value = narrowMq?.matches ?? false;
  }

  onMounted(() => {
    mobileMq = window.matchMedia(MOBILE_MQ);
    narrowMq = window.matchMedia(NARROW_MQ);
    sync();
    mobileMq.addEventListener('change', sync);
    narrowMq.addEventListener('change', sync);
  });

  onBeforeUnmount(() => {
    mobileMq?.removeEventListener('change', sync);
    narrowMq?.removeEventListener('change', sync);
  });

  return { isMobile, isNarrow };
}
