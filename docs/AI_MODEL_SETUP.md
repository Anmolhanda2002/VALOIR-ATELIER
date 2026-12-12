# AI setup

The backend uses two hosted AI services. Each is optional; whatever is missing falls back to preview mode (development) or a clear "not configured" error (production).

| Feature | Service | Setting |
| :--- | :--- | :--- |
| Design images (text, inspiration, fabric, customize) | Replicate | `REPLICATE_API_TOKEN`, `REPLICATE_IMAGE_MODEL` |
| Virtual try-on | Replicate | `REPLICATE_API_TOKEN`, `REPLICATE_TRYON_MODEL` |
| Design concepts, inspiration/fabric analysis, stylist chat, wardrobe outfits | Claude (Anthropic) | `ANTHROPIC_API_KEY`, `CLAUDE_MODEL` |

Restart the server after changing keys. The admin console's Overview shows the live status.

## Replicate (images and try-on)

1. Create an account at https://replicate.com and add billing.
2. Create a token at https://replicate.com/account/api-tokens and set `REPLICATE_API_TOKEN`.
3. Defaults:
   - `REPLICATE_IMAGE_MODEL=black-forest-labs/flux-schnell`: fast and low cost. For higher quality try `black-forest-labs/flux-1.1-pro` (any official model that accepts `prompt` and `aspect_ratio` works).
   - `REPLICATE_TRYON_MODEL=cuuupid/idm-vton`: the latest published version is used automatically.

> **Licence warning:** `cuuupid/idm-vton` (IDM-VTON) is licensed **CC BY-NC-SA 4.0, non-commercial use only**. Before charging customers, replace it with a try-on model licensed for commercial use, or a commercial try-on API. The model must accept `human_img`, `garm_img`, `garment_des` and `category` inputs, or `services/ai/replicate.ts` must be adapted.

Generated images are downloaded into `uploads/` straight away, because Replicate deletes outputs after about an hour.

## Claude (language and vision)

1. Sign in at https://console.anthropic.com and create an API key.
2. Set `ANTHROPIC_API_KEY`. The default model is `claude-opus-5-5`; change it with `CLAUDE_MODEL`.

Claude returns structured JSON validated against schemas in `services/ai/claude.ts`. Design options are restricted to the values in `services/ai/options.ts`. Requests use low effort for speed, and server-side refusal fallback is enabled (`fallbacks: "default"`), so if the model declines a request the API retries on a fallback model.

## Costs

Each text-to-design job is one Claude call plus 4 image renders. A try-on is one try-on run. Credits limit usage per client (design 2, customize 1, try-on 3; 20 on sign-up) and AI generation is rate-limited per IP. Set spending limits in both provider dashboards.
