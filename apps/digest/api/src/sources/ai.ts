import type { Source } from "../domain/source";

const feed = (id: string, name: string, url: string): Source => ({ id, name, topic: "ai", kind: "feed", url });

export const ai: Source[] = [
  {
    id: "anthropic",
    name: "Anthropic",
    topic: "ai",
    kind: "links",
    url: "https://www.anthropic.com/engineering",
    // Its engineering articles live under /research.
    match: /^https:\/\/www\.anthropic\.com\/(engineering|research)\/[^/]+$/,
  },
  feed("claude", "Claude", "https://claude.com/resources/articles/rss.xml"),
  feed("openai", "OpenAI", "https://openai.com/news/rss.xml"),
  feed("deepmind", "Google DeepMind", "https://deepmind.google/blog/rss.xml"),
  feed("google-research", "Google Research", "https://research.google/blog/rss/"),
  feed("microsoft-research", "Microsoft Research", "https://www.microsoft.com/en-us/research/feed/"),
  feed("apple-ml", "Apple Machine Learning", "https://machinelearning.apple.com/rss.xml"),
  feed("mistral", "Mistral", "https://mistral.ai/rss.xml"),
  feed("hugging-face", "Hugging Face", "https://huggingface.co/blog/feed.xml"),
  feed("pytorch", "PyTorch", "https://pytorch.org/blog/feed/"),
  feed("nvidia", "NVIDIA Developer", "https://developer.nvidia.com/blog/feed/"),
  feed("bair", "Berkeley AI Research", "https://bair.berkeley.edu/blog/feed.xml"),
  feed("lilian-weng", "Lilian Weng", "https://lilianweng.github.io/index.xml"),
  feed("eugene-yan", "Eugene Yan", "https://eugeneyan.com/rss/"),
  feed("sebastian-raschka", "Sebastian Raschka", "https://magazine.sebastianraschka.com/feed"),
  feed("latent-space", "Latent Space", "https://www.latent.space/feed"),
  feed("import-ai", "Import AI", "https://importai.substack.com/feed"),
  feed("simon-willison", "Simon Willison", "https://simonwillison.net/atom/everything/"),
];
