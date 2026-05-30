export async function getCloudinaryUploadPreset(): Promise<string> {
  // In production, fetch this from your API.
  // For now return the preset name from env or a default.
  return process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET || 'chada-unsigned';
}

export function buildCloudinaryUploadUrl(cloudName: string): string {
  return `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
}
