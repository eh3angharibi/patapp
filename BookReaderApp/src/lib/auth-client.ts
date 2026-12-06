"use client";

import { adminClient, inferAdditionalFields, phoneNumberClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { Auth } from "@/server/auth/config";

export const authClient = createAuthClient({
  plugins: [phoneNumberClient(), adminClient(), inferAdditionalFields<Auth>()],
});
