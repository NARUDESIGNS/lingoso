<script setup lang="ts">
import GoogleLogo from "@/assets/images/google-icon.svg";
import LogoName from "@/components/LogoName.vue";
import { supabase } from "@/db/supabaseClient";
import { useUserStore } from "@/store/useUserStore";
import Button from "primevue/button";
import { ref } from "vue";
import { useRouter } from "vue-router";

declare global {
  interface Window {
    google: any;
  }
}

const isAuthLoading = ref(false);
const router = useRouter();
const { updateUser } = useUserStore();

// generate nonce to use for google id token sign-in
const generateNonce = async (): Promise<string[]> => {
  const nonce = btoa(
    String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))
  );
  const encoder = new TextEncoder();
  const encodedNonce = encoder.encode(nonce);
  const hashBuffer = await crypto.subtle.digest("SHA-256", encodedNonce);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashedNonce = hashArray
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return [nonce, hashedNonce];
};

const signInWithGoogle = async () => {
  if (window.google && window.google.accounts && window.google.accounts.id) {
    isAuthLoading.value = true;
    console.log("Initializing Google One Tap");
    const [nonce, hashedNonce] = await generateNonce();
    console.log("Nonce: ", nonce, hashedNonce); // use later...

    window.google.accounts.id.initialize({
      client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
      callback: async (response: any) => {
        console.log(`Credential Response: ${response.credential}`);
        const { data, error } = await supabase.auth.signInWithIdToken({
          provider: "google",
          token: response.credential,
          // nonce,
        });
        console.log(`Error: ${error}`);
        isAuthLoading.value = false;
        if (data && !error) {
          const { user_metadata: user } = data.user;
          updateUser({
            id: data.user.id,
            email: user.email,
            username: user.name.split(" ")[0],
            avatarUrl: user.picture,
          });
          router.push("/location-details");
        } else {
          alert(error?.message || "Google sign-in failed");
        }
        isAuthLoading.value = false;
      },
      auto_select: true,
      // nonce: hashedNonce,
    });
    window.google.accounts.id.prompt();
  }
};
</script>

<template>
  <div :class="$style.loginWrap">
    <LogoName :class="$style.logo" />
    <p :class="$style.description">AI that speaks for you, where you travel.</p>
    <h3 :class="$style.loginDescription">Sign into your account</h3>
    <Button
      label="Continue with Google"
      :class="$style.btn"
      :loading="isAuthLoading"
      @click="signInWithGoogle"
    >
      <template v-if="!isAuthLoading" #icon>
        <img
          :src="GoogleLogo"
          alt="Google"
          style="width: 1.5em; height: 1.5em"
        />
      </template>
    </Button>
  </div>
</template>

<style module lang="scss">
.loginWrap {
  background: var(--bg);
  color: var(--text-light);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.logo {
  margin-bottom: var(--spacing-md);
}

.description {
  margin-bottom: var(--spacing-4xl);
}

.loginDescription {
  margin-bottom: var(--spacing-md);
  font-size: 1.125rem;
}

.btn {
  background: var(--bg);
  color: var(--text-light);
  font-weight: 400;
  border: 1px solid var(--border-light);
  box-shadow: 0 8px 12px -5px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: var(--spacing-md);

  border-radius: var(--radius-md);
  height: 50px;
  width: 250px;
}
</style>
