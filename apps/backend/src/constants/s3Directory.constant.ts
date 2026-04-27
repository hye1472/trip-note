export const S3DIRECTORIES = {
    PROFILE_IMAGES: 'profile-images',
    PLACE_IMAGES: 'place-images',
    REVIEW_IMAGES: 'review-images',
} as const;
export type S3Directory = typeof S3DIRECTORIES[keyof typeof S3DIRECTORIES];