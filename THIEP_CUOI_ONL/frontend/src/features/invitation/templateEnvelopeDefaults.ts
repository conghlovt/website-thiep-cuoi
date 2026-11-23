interface EnvelopeDefaults {
  imageUrl: string;
  sourceImageUrl: string;
}

// Decoded from the archived C42 templateData, PluginAnimatedEnvelope rP4afTQMIg.
// Its static HTML contains placeholder paper instead of this saved source photo.
export const TEMPLATE_ENVELOPE_DEFAULTS: Record<string, Record<string, EnvelopeDefaults>> = {
  'thiep-cuoi-42': {
    rP4afTQMIg: {
      imageUrl: '/legacy/cinelove/images/c4d45265-947c-414c-b53f-f291586faeea-envelope.jpg',
      sourceImageUrl: 'https://cdn.cinelove.me/templates/assets/5731de59-c0f3-4fa7-9860-e5e47b829ce3/c4d45265-947c-414c-b53f-f291586faeea.jpg?crop=0,135,1280,853&resize=800x',
    },
  },
};
