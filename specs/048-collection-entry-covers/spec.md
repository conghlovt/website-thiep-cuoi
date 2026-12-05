# Twelve collection covers: one action to invitation content

## Requirements and clarification
Use the existing CL12 V6 artwork for CL01, CL02, CL09, CL16, CL20, CL23, CL28, CL30, CL34, CL39, CL52, CL55. User confirms the actual content lives in this repository and requests varied opening effects that reveal it directly. No intermediate demo, replay page or second opening gate. Pikbest is visual reference only; no downloaded Pikbest asset is included.

## Acceptance
- One accessible button opens each template's existing content.
- Distinct motion appropriate to artwork: cinema, journey, stars, doors, pull-letter, forest, gatefold, horizon, album, love-letter, signature, envelope.
- Preserve source content and its existing scroll effects.
- Hide previous opening surfaces, unlock scrolling, keep names/date synchronized through the existing editor data.
- Respect reduced motion; text from URLs/editor is inserted as text only.
- Works with shared opening state, standalone serialized preview, immediate thumbnail dismissal and open=true.

## Design reference
Read textura-agency/ai-design-vault README and frontend motion/design-system notes. DOM-serialized preview uses one self-contained damped spring driver and no extra library. Existing source animation system is retained. New artwork and layouts come from CL12_Covers_V6; colour/field coordinates are artwork data. No app restructuring.
