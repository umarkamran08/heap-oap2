<script setup lang="ts">
import { CopilotChat, CopilotKitProvider } from "@copilotkit/vue/v2";
// HARNESS: the WebMCP page shows OrderSearch.vue only ("must run inside your existing CopilotKitProvider"); provider + chat from the quickstart.
import OrderSearch from "../components/interact/webmcp/OrderSearch.vue";
</script>

<template>
  <!-- HARNESS: runtime-url -> harness runtime 8130, quickstart agent on 8131; :defaultWebMCPTools="true" from the page's App.vue ("Expose every tool") -->
  <CopilotKitProvider runtime-url="http://localhost:8130/api/copilotkit" :defaultWebMCPTools="true">
    <OrderSearch />
    <CopilotChat />
  </CopilotKitProvider>
</template>
