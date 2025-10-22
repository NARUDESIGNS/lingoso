import { avatars } from "@/data/avatars";
import { SimliClient } from "simli-client";
import { computed, ref, watch, type Ref } from "vue";

const simliClient = new SimliClient();

const avatar = computed(() =>
  avatars.find((avatar) => avatar.name === "Angie")
);

let isConnected = ref(false);

simliClient.on("connected", () => {
  isConnected.value = true;
  console.log("SimliClient is now connected!");
});

simliClient.on("disconnected", () => {
  isConnected.value = false;
  console.log("SimliClient has disconnected!");
});

simliClient.on("failed", () => {
  console.log("SimliClient has failed to connect!");
});

simliClient.on("speaking", () => {
  console.log("Agent is now speaking!");
});

simliClient.on("silent", () => {
  console.log("Agent is now silent!");
});

export const useSimliClient = (
  videoRef: Ref<HTMLVideoElement | null>,
  audioRef: Ref<HTMLAudioElement | null>
) => {
  let initialized = false;

  const initSimli = () => {
    if (initialized) return;

    // audioRef is required per SIMLI
    if (!audioRef.value || !(audioRef.value instanceof HTMLAudioElement)) {
      console.warn(
        "SIMLI: audioRef is required and must be an HTMLAudioElement. Initialization deferred."
      );
      return;
    }

    const simliConfig = {
      apiKey: import.meta.env.VITE_SIMLI_API_KEY,
      faceID: avatar.value?.faceId || "",
      handleSilence: true, // keep the face moving while in idle
      maxSessionLength: 3600, // in seconds
      maxIdleTime: 600, // in seconds
      videoRef: videoRef.value,
      audioRef: audioRef.value, // guaranteed HTMLAudioElement here
      enableConsoleLogs: true, // enables Simli console logs
      maxRetryAttempts: 5,
      retryDelay_ms: 200,
    };

    // @ts-ignore - third-party client init
    simliClient.Initialize(simliConfig);
    initialized = true;
    console.log(
      "Simli initialized with audioRef and videoRef:",
      !!audioRef.value,
      !!videoRef.value
    );
  };

  // re-init Simli client if audioRef or videoRef change
  watch(
    [() => audioRef.value, () => videoRef.value],
    () => {
      initSimli();
    },
    { immediate: true }
  );

  // send audio data to the Simli client
  function sendAudioData(audioData: Uint8Array<ArrayBufferLike>) {
    if (!initialized) {
      console.warn("SIMLI: client not initialized yet. Dropping audio data.");
      return;
    }
    simliClient.sendAudioData(audioData);
  }

  // clear audio buffer (best to use to stop the avatar from speaking)
  function clearBuffer() {
    simliClient.ClearBuffer();
  }

  return {
    start: () => simliClient.start(),
    stop: () => simliClient.close(),
    listen: (stream: MediaStreamTrack) =>
      simliClient.listenToMediastreamTrack(stream),
    sendAudioData,
    clearBuffer,
    isConnected,
    audioRef,
    videoRef,
    avatar,
    simliClient,
    isAvatarInitialized: initialized,
  };
};
