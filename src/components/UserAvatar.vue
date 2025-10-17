<script setup lang="ts">
import UserImg from "@/assets/images/user-img.jpeg";
import { useUserStore } from "@/store/useUserStore";
import { computed } from "vue";

const userAvatarUrl = computed(() => useUserStore()?.user?.avatarUrl);
</script>

<template>
  <div :class="$style.wrap">
    <img
      v-if="userAvatarUrl"
      :class="$style.userAvatar"
      :src="userAvatarUrl || UserImg"
      alt="User Avatar Image"
    />
    <div v-else :class="$style.avatarPlaceholder"></div>
  </div>
</template>

<style module lang="scss">
.userAvatar,
.avatarPlaceholder {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  object-fit: cover;
  cursor: pointer;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.avatarPlaceholder {
  background: var(--foreground);
}
</style>
