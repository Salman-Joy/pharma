// utils/pagination.ts
export const buildPaginationParams = (page: number = 1, pageSize: number = 10) => {
  return {
    page,
    page_size: pageSize,
  };
};