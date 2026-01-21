<template>
  <div class="gift-animation-container" v-if="visible">
    <canvas ref="canvasRef" class="gift-canvas"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  gift: {
    type: Object,
    default: null
  }
});

const canvasRef = ref(null);
let ctx = null;
let animationId = null;
let particles = [];

const initCanvas = () => {
  const canvas = canvasRef.value;
  if (!canvas) return;

  ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
};

const createParticles = (gift) => {
  particles = [];
  const colors = ['#FFD700', '#FF69B4', '#00CED1', '#98FB98', '#DDA0DD'];
  
  for (let i = 0; i < 50; i++) {
    particles.push({
      x: canvasRef.value.width / 2,
      y: canvasRef.value.height / 2,
      vx: (Math.random() - 0.5) * 10,
      vy: (Math.random() - 0.5) * 10 - 5,
      size: Math.random() * 10 + 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
      decay: Math.random() * 0.02 + 0.01
    });
  }
};

const drawGift = (gift) => {
  if (!ctx || !gift) return;

  const centerX = canvasRef.value.width / 2;
  const centerY = canvasRef.value.height / 2;

  ctx.save();
  ctx.translate(centerX, centerY);
  
  ctx.font = '60px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = 5;
  ctx.shadowOffsetY = 5;
  
  ctx.fillText(gift.icon || '🎁', 0, 0);
  
  ctx.font = '24px Arial';
  ctx.fillStyle = '#FFD700';
  ctx.fillText(gift.name || '礼物', 0, 50);
  
  ctx.restore();
};

const updateParticles = () => {
  particles = particles.filter(p => p.alpha > 0);
  
  particles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.3;
    p.alpha -= p.decay;
  });
};

const drawParticles = () => {
  particles.forEach(p => {
    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
};

const animate = () => {
  if (!ctx || !canvasRef.value) return;

  ctx.clearRect(0, 0, canvasRef.value.width, canvasRef.value.height);

  if (props.gift) {
    drawGift(props.gift);
  }

  updateParticles();
  drawParticles();

  animationId = requestAnimationFrame(animate);
};

const startAnimation = () => {
  if (props.gift) {
    createParticles(props.gift);
  }
  animate();
};

const stopAnimation = () => {
  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }
  particles = [];
  
  if (ctx && canvasRef.value) {
    ctx.clearRect(0, 0, canvasRef.value.width, canvasRef.value.height);
  }
};

watch(() => props.visible, (newVal) => {
  if (newVal) {
    startAnimation();
  } else {
    stopAnimation();
  }
});

watch(() => props.gift, (newVal) => {
  if (newVal && props.visible) {
    createParticles(newVal);
  }
});

onMounted(() => {
  initCanvas();
  window.addEventListener('resize', initCanvas);
});

onUnmounted(() => {
  stopAnimation();
  window.removeEventListener('resize', initCanvas);
});
</script>

<style scoped>
.gift-animation-container {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 9999;
}

.gift-canvas {
  width: 100%;
  height: 100%;
}
</style>
