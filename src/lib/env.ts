import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    MONGODB_URI: z.string().url(),
  },
  client: {},
  // You must manually destructure client variables (and server vars in Next < 13.4.4)
  runtimeEnv: {
    MONGODB_URI: process.env.MONGODB_URI,
  },
});
