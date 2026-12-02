import { defineConfig } from "orval";
import "dotenv/config";

export default defineConfig({
  rc: {
    output: {
      target: "./app/_lib/api/rc-generated/index.ts",
      client: "react-query",
      override: {
        mutator: {
          path: "./app/_lib/axios-instance.ts",
          name: "customInstance",
        },
      },
    },
    input: {
      target: `${process.env.NEXT_PUBLIC_API_URL}/swagger.json`,
      filters: {
        mode: "include",
        tags: ["Workout Plan", "Home", "Stats", "User"],
      },
    },
  },
  fetch: {
    input: {
      target: `${process.env.NEXT_PUBLIC_API_URL}/swagger.json`,
      filters: {
        mode: "include",
        tags: ["Workout Plan", "Home", "Stats", "User"],
      },
    },
    output: {
      target: "./app/_lib/api/fetch-generated/index.ts",
      client: "fetch",
      override: {
        mutator: {
          path: "./app/_lib/fetch.ts",
          name: "customFetch",
        },
      },
    },
  },
});
