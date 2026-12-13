import { createContainer } from "./container";

export default {
  scheduled: (_controller, env) => createContainer(env).collectPosts.execute(),
} satisfies ExportedHandler<Env>;
