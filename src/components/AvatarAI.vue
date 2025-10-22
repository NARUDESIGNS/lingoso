<script setup lang="ts">
import { useSimliClient } from "@/ai/simliClient";
import MicIcon from "@/assets/icons/MicIcon.vue";
import StopIcon from "@/assets/icons/StopIcon.vue";
// import AvatarAIImage from "@/assets/images/avatar-img.png";
import GlassButton from "@/components/GlassButton.vue";
import { onMounted, onUnmounted, ref, useTemplateRef } from "vue";

const videoRef = useTemplateRef<HTMLVideoElement>("videoRef");
const audioRef = useTemplateRef<HTMLAudioElement>("audioRef");

const { avatar, sendAudioData, start, stop, isConnected } = useSimliClient(
  videoRef,
  audioRef
);

onMounted(async () => {
  console.log("AvatarAI mounted with avatar:", avatar.value);
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    sendAudioData(stream);
    // listen(stream.getAudioTracks()[0]);
    // const audioData = new Uint8Array(6000).fill(0);
    // sendAudioData(audioData);
  } catch (error) {
    console.error("Error sending audio data:", error);
  }
});

const conversationHasStarted = ref(false);
const handleConversation = () => {
  // if (!isConnected.value) {
  //   start();
  // }
  stop();
  conversationHasStarted.value = !conversationHasStarted.value;
  console.log(
    `Conversation has ${conversationHasStarted.value ? "started" : "stopped"}`
  );
};

onMounted(() => {
  start();
});

onUnmounted(() => {
  stop();
});
</script>

<template>
  <div :class="$style.avatarAI">
    <!-- <img
      v-if="!isConnected"
      :class="$style.avatarImg"
      :src="AvatarAIImage"
      alt="Avatar AI Image"
    /> -->
    <div :class="$style.avatarImg">
      <video ref="videoRef" autoPlay playsInline :class="$style.video"></video>
      <audio ref="audioRef" autoPlay></audio>
    </div>
    <div :class="$style.buttons">
      <GlassButton :class="$style.voiceBtn" @click="handleConversation">
        <MicIcon v-if="!conversationHasStarted" />
        <StopIcon v-else />
      </GlassButton>
      <GlassButton :class="$style.btn">
        Chat with {{ avatar?.name }}
      </GlassButton>
    </div>
  </div>
</template>

<style module lang="scss">
.avatarAI {
  position: relative;
  height: 450px;
}

.video {
  width: 100%;
  height: 100%;
  border-radius: 8px;
  object-fit: cover;
  object-position: top;
}

.avatarImg {
  object-fit: cover;
  object-position: top;
  width: 100%;
  height: 100%;
  align-self: center;
  border-radius: 8px;
  background-color: black;
}

.buttons {
  display: flex;
  align-items: center;
  width: 80%;
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  bottom: var(--spacing-lg);
  gap: var(--spacing-lg);
}

.voiceBtn {
  border-radius: 50%;
  width: 64px;
  height: 64px;
  flex: none;
}
.btn {
  bottom: var(--spacing-xl);
  border-radius: 100px;
  width: 100%;
  height: 64px;
  font-weight: 600;
}
</style>
