export const queryKeys = {
  home: {
    feed: ['home', 'feed'] as const,
  },
  orders: {
    all: ['orders'] as const,
    overview: ['orders', 'overview'] as const,
    detail: (orderId: string) => ['orders', 'detail', orderId] as const,
  },
  profile: {
    me: ['profile', 'me'] as const,
  },
  search: {
    dishes: (query: string) => ['search', 'dishes', query.trim().toLowerCase()] as const,
    byCategory: (categoryId: string, query: string) =>
      [
        'search',
        'category',
        categoryId,
        query.trim().toLowerCase(),
      ] as const,
  },
  menu: {
    dish: (dishId: string) => ['menu', 'dish', dishId] as const,
    reviews: (dishId: string) => ['menu', 'reviews', dishId] as const,
  },
  offers: {
    list: ['offers', 'list'] as const,
  },
  favourites: {
    list: ['favourites', 'list'] as const,
  },
} as const;
