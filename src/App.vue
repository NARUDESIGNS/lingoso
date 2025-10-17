<script setup lang="ts">
import HeaderMenu from "@/components/HeaderMenu.vue";
import { supabase } from "@/db/supabaseClient";
import { useUserStore } from "@/store/useUserStore";
import { onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";

const route = useRoute();
const router = useRouter();
const { updateUser } = useUserStore();

const signInIfSessionExists = async () => {
  // check if there's already an existing session before initializing the one-tap UI
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    console.error("Error getting session", error);
  }
  if (!data.session) {
    router.push("/");
    return;
  } else {
    const { data } = await supabase.auth.getUser();
    const user = data.user.user_metadata;
    updateUser({
      id: data.user.id,
      email: user.email,
      username: user.name.split(" ")[0],
      avatarUrl: user.picture,
    });
  }
  return;
};

onMounted(async () => {
  await signInIfSessionExists();
});
</script>

<template>
  <div :class="$style.app">
    <HeaderMenu
      v-if="route.path !== '/'"
      :class="$style.headerMenu"
      :show-logo-name="route.path !== '/location-details'"
    />
    <RouterView />
  </div>
</template>

<style module lang="scss">
.app {
  height: 100vh;
  width: 100dvw;
  max-width: 450px;
  overflow-y: scroll;
  background: var(--bg);

  @media screen and (min-width: 450px) {
    box-shadow: 0px 0 80px rgba(0, 0, 0, 0.1);
  }
}

.headerMenu {
  margin-bottom: var(--spacing-sm);
}
</style>
