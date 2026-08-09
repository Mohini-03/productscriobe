# PROMPTS.md

## Prompt Variations Tested (Food Processing — HimShakti)

### Variation 1 — Minimal

**Example Input:**
- Product: Turmeric Powder
- Category: Spices
- Price: ₹120
- Key ingredients: 100% raw turmeric, stone-ground
- Weight: 200g
- Features: no additives, high curcumin, sun-dried
- Tone: Health-focused

**Sample Output (Gemini):**
"Here's a product description: Pure stone-ground turmeric powder, 200g, with no additives and high curcumin content."

**Issues Observed:**
- Inconsistent length (sometimes one line, sometimes long).
- Adds preamble ("Here's a product description").
- Invented details like "organic certified" when not provided.

---

### Variation 2 — Structured, No Constraints

**Example Input:**
- Product: Cold-Pressed Mustard Oil
- Category: Cooking Oils
- Price: ₹249
- Key ingredients: 100% mustard seeds, no additives
- Weight: 1L bottle
- Features: cold-pressed, unrefined, rich aroma
- Tone: Traditional

**Sample Output (Gemini):**
"Made from 100% mustard seeds, this cold-pressed oil keeps its unrefined character and rich aroma. Priced at ₹249 for a 1L bottle, it brings back the taste of traditional home cooking."

**Issues Observed:**
- Better structure, but sometimes outputs bullet points or bold text.
- Still invents details like "wooden ghani-pressed" without notes confirming it.

---

### Variation 3 — Final (Implemented)

---

## Tone Guide Expansion

- **Premium** → "Upscale and polished — emphasizes purity, quality, and craftsmanship for a customer willing to pay for the best."
- **Traditional** → "Warm and heritage-driven — evokes home-style preparation and a recipe trusted across generations."
- **Health-focused** → "Clear and wellness-driven — leads with nutrition and clean ingredients for a health-conscious buyer."

---

## HimShakti Product Examples

**Premium Tone Input:**
- Product: A2 Desi Cow Ghee
- Category: Dairy
- Price: ₹899
- Key ingredients: A2 cow milk, bilona method
- Weight: 500ml jar
- Features: hand-churned, rich aroma, golden grain texture

**Sample Output (Gemini):**
"Hand-churned using the traditional bilona method from pure A2 cow milk, this ghee carries a rich, golden-grain texture and deep aroma. A 500ml jar of everyday indulgence, made the way it should be."

---

**Traditional Tone Input:**
- Product: Stone-Ground Wheat Flour (Atta)
- Category: Flours
- Price: ₹180
- Key ingredients: whole wheat, chakki-ground
- Weight: 5kg bag
- Features: no maida mixed, coarse texture, high fiber

**Sample Output (Gemini):**
"Ground the way your grandmother's kitchen did it — whole wheat, stone-milled into a coarse, fiber-rich atta with no maida mixed in. A 5kg bag for soft, wholesome rotis every day."

---

**Health-Focused Tone Input:**
- Product: Roasted Makhana (Fox Nuts)
- Category: Snacks
- Price: ₹150
- Key ingredients: fox nuts, rock salt, light oil roast
- Weight: 100g pack
- Features: low-calorie, gluten-free, roasted not fried

**Sample Output (Gemini):**
"Light on oil and roasted, not fried, this 100g pack of makhana is a low-calorie, gluten-free snack seasoned simply with rock salt. A guilt-free bite that still satisfies the crunch."

---

## Why Variation 3 Won
- Clear word-count band avoids too short/too long outputs.
- Explicit ban on invented facts (certifications, origin, health claims) prevents liability issues.
- "Output ONLY description" rule removes need for backend cleanup.
- Tone expansion (`toneGuide`) yields more consistent style across premium/traditional/health-focused.
- Ingredients/weight/features are named explicitly in the prompt rather than folded into one free-text notes field, so the model reliably works all three into the output.

---

## System Prompt / Role Used
- Role framing: *"You write short, keyword-rich product descriptions for HimShakti, a food processing business that sells packaged food products on e-commerce marketplaces."*
- Tone expansion: single-word tone mapped to fuller guidance (premium, traditional, health-focused).
- Guardrails: no markdown, no invented facts, no preamble, SEO-relevant language without keyword-stuffing.