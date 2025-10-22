<script setup lang="ts">
import LogoName from "@/components/LogoName.vue";
import UserAvatar from "@/components/UserAvatar.vue";
import { supabase } from "@/db/supabaseClient";
import { useUserStore } from "@/store/useUserStore";
import Button from "primevue/button";
import { computed, ref } from "vue";
import { useRouter } from "vue-router";

defineProps<{
  /** Determine if logo name should be shown */
  showLogoName?: boolean;
}>();

const router = useRouter();

const user = computed(() => useUserStore().user);
const isLoggingOut = ref(false);
const logout = async () => {
  isLoggingOut.value = true;
  const { error } = await supabase.auth.signOut();
  if (error) {
    console.error(error);
  }
  router.push("/");
  isLoggingOut.value = false;
};

const showDropdown = ref(false);
</script>

<template>
  <div :class="$style.headerMenu">
    <div :class="$style.wrap">
      <LogoName v-if="showLogoName" />
      <div v-else>
        <p :class="$style.userName">
          <span :class="$style.atSign">@</span>
          <span :class="$style.username">{{ user?.username || "" }}</span>
        </p>
      </div>
      <UserAvatar @click="() => (showDropdown = !showDropdown)" />
      <div v-show="showDropdown" :class="$style.dropdownMenu">
        <span :class="$style.userEmail" :title="user?.email">{{
          user?.email || ""
        }}</span>
        <Button
          :class="$style.logoutBtn"
          :loading="isLoggingOut"
          @click="logout"
          >Logout</Button
        >
      </div>
    </div>
  </div>
</template>

<style module lang="scss">
.wrap {
  position: relative;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.headerMenu {
  padding: var(--spacing-lg); // var(--spacing-lg);
  background: var(--foreground);
  width: 100%;

  position: sticky;
  top: 0;
  z-index: 1;
  // box-shadow: 0 2px 4px rgba(0, 0, 0, 0.03);
}

.userName {
  font-weight: 700;
  font-size: 1.125rem;
}
.atSign {
  color: var(--text-dark);
}
.username {
  color: var(--text-light);
}

.dropdownMenu {
  font-size: 0.875rem;
  font-weight: 400;
  color: var(--text-light);
  position: absolute;
  top: 70px;
  right: 0;
  background: var(--foreground);
  box-shadow: 0 35px 50px 10px rgba(0, 0, 0, 0.2);
  border: 0.4px solid var(--border-light);
  border-radius: 8px;
  padding: var(--spacing-md);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--spacing-sm);
  // visibility: hidden;
  transform: translateY(-10px);
  transition: opacity 0.3s ease, transform 0.3s ease, visibility 0.3s;
  width: 250px;
}
.userEmail {
  overflow: hidden;
  text-wrap: nowrap;
  text-overflow: ellipsis;
  width: 100%;
}

.logoutBtn {
  background: none;
  border: 1px solid transparent;
  color: white;
  background: var(--primary);
  font-weight: 600;
  cursor: pointer;
  padding: var(--spacing-sm) var(--spacing-md);
  font-size: 0.875rem;
  border-radius: 4px;
  width: 100%;
  transition: 300ms ease;

  &:hover,
  &:focus {
    // outline: none;
    border-color: var(--primary);
    background-color: var(--bg);
    color: var(--primary);
  }
}
</style>
