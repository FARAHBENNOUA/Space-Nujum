// Service partagé pour les images Unsplash

const cosmosImages = [
  "https://images.unsplash.com/photo-1462331940025-496dfbfc7564",
  "https://images.unsplash.com/photo-1444703686981-a3abbc4d4fe3",
  "https://images.unsplash.com/photo-1465101162946-4377e57745c3",
  "https://images.unsplash.com/photo-1451187580459-43490279c0fa"
];

export const getRandomCosmosImage = () => {
  return cosmosImages[Math.floor(Math.random() * cosmosImages.length)];
};

export const getAllCosmosImages = () => {
  return cosmosImages;
};
